import { useMemo, useState } from 'react'
import { addDays, format, getDay, getDaysInMonth, parseISO } from 'date-fns'
import { vi } from 'date-fns/locale'
import {
  ArrowDownLeft,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Coins,
  Plus,
  Settings2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { chartColors, today } from '../../constants'
import { EmptyState } from '../../components/EmptyState'
import { StatCard } from '../../components/StatCard'
import type { TransactionRow } from '../../types'
import { money } from '../../utils/format'
import { TransactionTable } from './TransactionTable'

type Props = {
  month: string
  transactions: TransactionRow[]
  onMonthChange: (month: string) => void
  onAddTransaction: (type: 'income' | 'expense') => void
  onEditTransaction: (transaction: TransactionRow) => void
  onDeleteTransaction: (transaction: TransactionRow) => void
}

type PeriodSummary = {
  income: number
  expense: number
  count: number
}

const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

function addToSummary(summaries: Map<string, PeriodSummary>, key: string, transaction: TransactionRow) {
  const summary = summaries.get(key) ?? { income: 0, expense: 0, count: 0 }
  if (transaction.type === 'income') summary.income += Number(transaction.amount)
  else summary.expense += Number(transaction.amount)
  summary.count += 1
  summaries.set(key, summary)
}

function compactMoney(amount: number) {
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}tr`
  if (amount >= 1_000) return `${(amount / 1_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}k`
  return String(amount)
}

function summarize(transactions: TransactionRow[]): PeriodSummary {
  return transactions.reduce<PeriodSummary>((summary, transaction) => {
    if (transaction.type === 'income') summary.income += Number(transaction.amount)
    else summary.expense += Number(transaction.amount)
    summary.count += 1
    return summary
  }, { income: 0, expense: 0, count: 0 })
}

export function FinancePage({
  month,
  transactions,
  onMonthChange,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}: Props) {
  const [year, setYear] = useState(() => Number(month.slice(0, 4)))
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const summaries = useMemo(() => {
    const months = new Map<string, PeriodSummary>()
    const days = new Map<string, PeriodSummary>()
    const transactionsByDay = new Map<string, TransactionRow[]>()
    for (const transaction of transactions) {
      addToSummary(months, transaction.date.slice(0, 7), transaction)
      addToSummary(days, transaction.date, transaction)
      const dayTransactions = transactionsByDay.get(transaction.date) ?? []
      dayTransactions.push(transaction)
      transactionsByDay.set(transaction.date, dayTransactions)
    }
    return { months, days, transactionsByDay }
  }, [transactions])

  const yearTransactions = useMemo(
    () => transactions.filter((transaction) => transaction.date.startsWith(`${year}-`)),
    [transactions, year],
  )
  const monthTransactions = useMemo(
    () => selectedMonth
      ? transactions.filter((transaction) => transaction.date.startsWith(selectedMonth))
      : [],
    [selectedMonth, transactions],
  )
  const reportTransactions = selectedMonth ? monthTransactions : yearTransactions
  const totals = useMemo(() => summarize(reportTransactions), [reportTransactions])
  const savings = totals.income - totals.expense
  const savingsRate = totals.income > 0 ? (savings / totals.income) * 100 : 0
  const expenseBreakdown = useMemo(() => {
    const grouped = reportTransactions
      .filter((transaction) => transaction.type === 'expense')
      .reduce<Record<string, number>>((result, transaction) => {
        result[transaction.category] = (result[transaction.category] ?? 0) + Number(transaction.amount)
        return result
      }, {})
    return Object.entries(grouped).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
  }, [reportTransactions])
  const monthDate = selectedMonth ? parseISO(`${selectedMonth}-01`) : new Date(year, 0, 1)
  const reportLabel = selectedMonth ? format(monthDate, 'MMMM yyyy', { locale: vi }) : String(year)
  const selectedDayTransactions = selectedDate ? summaries.transactionsByDay.get(selectedDate) ?? [] : []
  const todayTransactions = transactions.filter((transaction) => transaction.date === today)
  const todayIncomeTransactions = todayTransactions.filter((transaction) => transaction.type === 'income')
  const todayExpenseTransactions = todayTransactions.filter((transaction) => transaction.type === 'expense')
  const monthDays = selectedMonth
    ? Array.from({ length: getDaysInMonth(monthDate) }, (_, index) => format(addDays(monthDate, index), 'yyyy-MM-dd'))
    : []
  const leadingDays = selectedMonth ? (getDay(monthDate) + 6) % 7 : 0
  const trailingDays = selectedMonth ? (7 - ((leadingDays + monthDays.length) % 7)) % 7 : 0

  function openMonth(monthNumber: number) {
    const nextMonth = `${year}-${String(monthNumber).padStart(2, '0')}`
    setSelectedMonth(nextMonth)
    setSelectedDate(null)
    onMonthChange(nextMonth)
  }

  function changeYear(direction: number) {
    const nextYear = year + direction
    setYear(nextYear)
    setSelectedMonth(null)
    setSelectedDate(null)
    const currentMonth = /^(0[1-9]|1[0-2])$/.test(month.slice(5, 7)) ? month.slice(5, 7) : '01'
    onMonthChange(`${nextYear}-${currentMonth}`)
  }

  function returnToYear() {
    setSelectedMonth(null)
    setSelectedDate(null)
  }

  return (
    <div className="page-content">
      <section className="finance-heading-row">
        <div>
          <div className="eyebrow">{selectedMonth ? 'CHI TIẾT THU CHI' : 'BỨC TRANH TÀI CHÍNH'}</div>
          <h2>{selectedMonth ? reportLabel : 'Ngày'}</h2>
          {selectedMonth && (
            <button className="finance-back-button" onClick={returnToYear}>
              <ArrowLeft size={14} /> Xem 12 tháng của năm {year}
            </button>
          )}
        </div>
        <div className="finance-period-switch" aria-label="Chọn năm">
          <button className="icon-button" aria-label="Năm trước" onClick={() => changeYear(-1)}><ChevronLeft size={18} /></button>
          <span>{year}</span>
          <button className="icon-button" aria-label="Năm tiếp theo" onClick={() => changeYear(1)}><ChevronRight size={18} /></button>
        </div>
      </section>

      <section className="finance-overview-top">
        <div className="finance-top-left">
          <div className="stat-grid finance-stats finance-top-stats">
            <StatCard label={`TỔNG THU ${selectedMonth ? 'THÁNG' : 'NĂM'}`} value={money(totals.income)} icon={<TrendingUp size={18} />} tone="green" footnote={`${reportTransactions.filter((item) => item.type === 'income').length} khoản thu`} />
            <StatCard label={`TỔNG CHI ${selectedMonth ? 'THÁNG' : 'NĂM'}`} value={money(totals.expense)} icon={<TrendingDown size={18} />} tone="rose" footnote={`${reportTransactions.filter((item) => item.type === 'expense').length} khoản chi`} />
            <StatCard label="TIẾT KIỆM CÒN LẠI" value={money(savings)} icon={<Wallet size={18} />} tone={savings < 0 ? 'rose' : 'blue'} footnote={savings < 0 ? 'Chi tiêu vượt quá thu nhập' : 'Tổng thu trừ tổng chi'} />
            <StatCard label="TỶ LỆ TIẾT KIỆM" value={`${savingsRate.toFixed(1)}%`} icon={<Coins size={18} />} tone="violet" footnote={totals.income ? `So với tổng thu ${selectedMonth ? 'tháng' : 'năm'}` : 'Chưa có khoản thu'} />
          </div>
          {savings < 0 && (
            <div className="budget-alert">
              <TrendingDown size={17} />
              <span>{selectedMonth ? 'Tháng này' : 'Năm nay'} bạn đã chi nhiều hơn thu <strong>{money(Math.abs(savings))}</strong>.</span>
            </div>
          )}
        </div>

        <section className="panel finance-today-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">GIAO DỊCH TRONG NGÀY</span>
              <h3>Thu chi hôm nay</h3>
              <span className="finance-today-date">{format(parseISO(today), 'EEEE, dd MMMM yyyy', { locale: vi })}</span>
            </div>
            <div className="panel-heading-actions">
              <button className="button button-income" onClick={() => onAddTransaction('income')}><Plus size={14} /> Thêm khoản thu</button>
              <button className="button button-expense" onClick={() => onAddTransaction('expense')}><Plus size={14} /> Thêm khoản chi</button>
            </div>
          </div>
          <div className="finance-today-columns">
            <div className="finance-today-column">
              <h4 className="income-heading">Các khoản thu</h4>
              {todayIncomeTransactions.length ? todayIncomeTransactions.map((transaction) => (
                <button className="finance-today-item income" key={transaction.id} onClick={() => onEditTransaction(transaction)}>
                  <span><strong>{transaction.category}</strong>{transaction.note && <small>{transaction.note}</small>}</span>
                  <strong>+{money(Number(transaction.amount))}</strong>
                </button>
              )) : <p className="finance-today-empty">Chưa có khoản thu hôm nay</p>}
            </div>
            <div className="finance-today-column">
              <h4 className="expense-heading">Các khoản chi</h4>
              {todayExpenseTransactions.length ? todayExpenseTransactions.map((transaction) => (
                <button className="finance-today-item expense" key={transaction.id} onClick={() => onEditTransaction(transaction)}>
                  <span><strong>{transaction.category}</strong>{transaction.note && <small>{transaction.note}</small>}</span>
                  <strong>−{money(Number(transaction.amount))}</strong>
                </button>
              )) : <p className="finance-today-empty">Chưa có khoản chi hôm nay</p>}
            </div>
          </div>
        </section>
      </section>

      {selectedMonth ? (
        <section className="panel finance-days-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">TỪNG NGÀY TRONG THÁNG</span><h3>{reportLabel}</h3></div>
            <div className="finance-day-legend"><span>+ Thu</span><span>− Chi</span></div>
          </div>
          {selectedDate && (
            <div className="finance-day-details">
              <button className="finance-back-button" onClick={() => setSelectedDate(null)}>
                <ArrowLeft size={14} /> Quay lại chọn ngày
              </button>
              <div className="panel-heading">
                <div><span className="eyebrow">GIAO DỊCH TRONG NGÀY</span><h3>{format(parseISO(selectedDate), 'EEEE, dd MMMM yyyy', { locale: vi })}</h3></div>
                <span className="chart-caption">{selectedDayTransactions.length} giao dịch</span>
              </div>
              {selectedDayTransactions.length ? (
                <TransactionTable
                  transactions={selectedDayTransactions}
                  onEdit={onEditTransaction}
                  onDelete={onDeleteTransaction}
                />
              ) : (
                <EmptyState icon={<CalendarDays size={20} />} title="Ngày này chưa có giao dịch" />
              )}
            </div>
          )}
          {!selectedDate && (
            <>
              <div className="finance-weekdays" aria-hidden="true">
                {weekdays.map((weekday) => <span key={weekday}>{weekday}</span>)}
              </div>
              <div className="finance-days-grid">
                {Array.from({ length: leadingDays }, (_, index) => <span className="finance-day-empty" key={`before-${index}`} />)}
                {monthDays.map((date) => {
                  const dateObject = parseISO(date)
                  const dayTotals = summaries.days.get(date) ?? { income: 0, expense: 0, count: 0 }
                  const accessibleDate = format(dateObject, 'EEEE, dd MMMM yyyy', { locale: vi })
                  return (
                    <button
                      className="finance-day-card"
                      key={date}
                      aria-label={`${accessibleDate}. Thu ${money(dayTotals.income)}. Chi ${money(dayTotals.expense)}.`}
                      title={`Thu ${money(dayTotals.income)} · Chi ${money(dayTotals.expense)}`}
                      onClick={() => setSelectedDate(date)}
                    >
                      <span className="finance-day-number">{format(dateObject, 'd')}</span>
                      <span className="finance-day-values">
                        <span className="finance-day-income">+{compactMoney(dayTotals.income)}</span>
                        <span className="finance-day-expense">−{compactMoney(dayTotals.expense)}</span>
                      </span>
                    </button>
                  )
                })}
                {Array.from({ length: trailingDays }, (_, index) => <span className="finance-day-empty" key={`after-${index}`} />)}
              </div>
            </>
          )}
        </section>
      ) : (
        <section className="panel finance-year-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">TỔNG QUAN 12 THÁNG</span><h3>Chọn tháng để xem từng ngày</h3></div>
            <CalendarDays size={18} className="muted-icon" />
          </div>
          <div className="finance-month-grid">
            {Array.from({ length: 12 }, (_, index) => {
              const monthNumber = index + 1
              const monthKey = `${year}-${String(monthNumber).padStart(2, '0')}`
              const monthSummary = summaries.months.get(monthKey) ?? { income: 0, expense: 0, count: 0 }
              return (
                <button className="finance-month-card" key={monthKey} onClick={() => openMonth(monthNumber)}>
                  <span className="finance-month-title">{format(parseISO(`${monthKey}-01`), 'MMMM', { locale: vi })}</span>
                  <span className="finance-month-total income"><span>Tổng thu</span><strong>{money(monthSummary.income)}</strong></span>
                  <span className="finance-month-total expense"><span>Tổng chi</span><strong>{money(monthSummary.expense)}</strong></span>
                  <span className="finance-month-count">{monthSummary.count} giao dịch <ArrowRight size={13} /></span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      <section className="finance-analysis">
        <div className="panel chart-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">CHI TIÊU THEO DANH MỤC</span><h3>Tiền đi đâu nhỉ?</h3></div>
            <span className="chart-caption">{reportLabel}</span>
          </div>
          {expenseBreakdown.length ? (
            <div className="chart-content">
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={expenseBreakdown} dataKey="value" nameKey="name" innerRadius="66%" outerRadius="91%" paddingAngle={3} stroke="none">
                      {expenseBreakdown.map((item, index) => <Cell key={item.name} fill={chartColors[index % chartColors.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value) => money(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-label"><strong>{money(totals.expense)}</strong><span>Tổng chi</span></div>
              </div>
              <div className="chart-legend">
                {expenseBreakdown.map((item, index) => (
                  <div className="legend-row" key={item.name}>
                    <span className="legend-dot" style={{ backgroundColor: chartColors[index % chartColors.length] }} />
                    <span className="legend-name">{item.name}</span>
                    <strong>{money(item.value)}</strong>
                    <small>{totals.expense ? `${Math.round(item.value / totals.expense * 100)}%` : '0%'}</small>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState icon={<Coins size={21} />} title="Chưa có khoản chi nào" />
          )}
        </div>

        <div className="panel quick-add-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">THÊM NHANH</span><h3>Ghi lại một khoản</h3></div>
            <Settings2 size={18} className="muted-icon" />
          </div>
          <button className="quick-add-option income-option" onClick={() => onAddTransaction('income')}>
            <span><ArrowDownLeft size={18} /></span>
            <div><strong>Thêm khoản thu</strong></div>
            <Plus size={17} />
          </button>
          <button className="quick-add-option expense-option" onClick={() => onAddTransaction('expense')}>
            <span><ArrowDownRight size={18} /></span>
            <div><strong>Thêm khoản chi</strong></div>
            <Plus size={17} />
          </button>
          <div className="savings-note"><Coins size={17} /><span><strong>Tiết kiệm = Thu nhập − Chi tiêu</strong></span></div>
        </div>
      </section>
    </div>
  )
}
