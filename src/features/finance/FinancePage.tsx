import { useMemo } from 'react'
import { format, parseISO } from 'date-fns'
import {
  ArrowDownLeft,
  ArrowDownRight,
  CalendarDays,
  Coins,
  Plus,
  Settings2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { chartColors } from '../../constants'
import { EmptyState } from '../../components/EmptyState'
import { StatCard } from '../../components/StatCard'
import type { TransactionRow } from '../../types'
import { money, monthLabel } from '../../utils/format'
import { TransactionTable } from './TransactionTable'

type Props = {
  month: string
  transactions: TransactionRow[]
  onMonthChange: (month: string) => void
  onAddTransaction: (type: 'income' | 'expense') => void
  onEditTransaction: (transaction: TransactionRow) => void
  onDeleteTransaction: (transaction: TransactionRow) => void
}

export function FinancePage({
  month,
  transactions,
  onMonthChange,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}: Props) {
  const totals = useMemo(() => transactions.reduce(
    (result, transaction) => {
      if (transaction.type === 'income') result.income += Number(transaction.amount)
      else result.expense += Number(transaction.amount)
      return result
    },
    { income: 0, expense: 0 },
  ), [transactions])
  const savings = totals.income - totals.expense
  const savingsRate = totals.income > 0 ? (savings / totals.income) * 100 : 0
  const expenseBreakdown = useMemo(() => {
    const grouped = transactions
      .filter((transaction) => transaction.type === 'expense')
      .reduce<Record<string, number>>((result, transaction) => {
        result[transaction.category] = (result[transaction.category] ?? 0) + Number(transaction.amount)
        return result
      }, {})
    return Object.entries(grouped).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
  }, [transactions])
  const monthDate = parseISO(`${month}-01`)

  return (
    <div className="page-content">
      <section className="finance-heading-row">
        <div>
          <div className="eyebrow">BỨC TRANH TÀI CHÍNH</div>
          <h2>Tiền của bạn, <span>trong tầm tay.</span></h2>
          <p>Hiểu dòng tiền để dành chỗ cho những điều quan trọng.</p>
        </div>
        <label className="month-picker">
          <CalendarDays size={16} />
          <input type="month" value={month} onChange={(event) => onMonthChange(event.target.value)} />
        </label>
      </section>

      <section className="stat-grid finance-stats">
        <StatCard label="TỔNG THU" value={money(totals.income)} icon={<TrendingUp size={18} />} tone="green" footnote={`${transactions.filter((item) => item.type === 'income').length} giao dịch`} />
        <StatCard label="TỔNG CHI" value={money(totals.expense)} icon={<TrendingDown size={18} />} tone="rose" footnote={`${transactions.filter((item) => item.type === 'expense').length} giao dịch`} />
        <StatCard label="TIẾT KIỆM CÒN LẠI" value={money(savings)} icon={<Wallet size={18} />} tone={savings < 0 ? 'rose' : 'blue'} footnote={savings < 0 ? 'Chi tiêu vượt quá thu nhập' : 'Tổng thu trừ tổng chi'} />
        <StatCard label="TỶ LỆ TIẾT KIỆM" value={`${savingsRate.toFixed(1)}%`} icon={<Coins size={18} />} tone="violet" footnote={totals.income ? 'So với tổng thu tháng này' : 'Chưa có khoản thu'} />
      </section>

      {savings < 0 && (
        <div className="budget-alert">
          <TrendingDown size={17} />
          <span>Tháng này bạn đã chi nhiều hơn thu <strong>{money(Math.abs(savings))}</strong>. Cùng xem lại một vài khoản nhé.</span>
        </div>
      )}

      <section className="finance-analysis">
        <div className="panel chart-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">CHI TIÊU THEO DANH MỤC</span><h3>Tiền đi đâu nhỉ?</h3></div>
            <span className="chart-caption">{monthLabel(monthDate)}</span>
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
            <EmptyState icon={<Coins size={21} />} title="Chưa có khoản chi nào" text="Biểu đồ sẽ hiện ra sau giao dịch đầu tiên." />
          )}
        </div>

        <div className="panel quick-add-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">THÊM NHANH</span><h3>Ghi lại một khoản</h3></div>
            <Settings2 size={18} className="muted-icon" />
          </div>
          <p className="quick-add-copy">Chỉ mất vài giây để giữ dòng tiền luôn rõ ràng.</p>
          <button className="quick-add-option income-option" onClick={() => onAddTransaction('income')}>
            <span><ArrowDownLeft size={18} /></span>
            <div><strong>Thêm khoản thu</strong><small>Lương, thưởng, thu nhập khác</small></div>
            <Plus size={17} />
          </button>
          <button className="quick-add-option expense-option" onClick={() => onAddTransaction('expense')}>
            <span><ArrowDownRight size={18} /></span>
            <div><strong>Thêm khoản chi</strong><small>Ăn uống, mua sắm, hóa đơn...</small></div>
            <Plus size={17} />
          </button>
          <div className="savings-note"><Coins size={17} /><span><strong>Tiết kiệm = Thu nhập − Chi tiêu</strong><small>Con số luôn tự cập nhật theo tháng.</small></span></div>
        </div>
      </section>

      <section className="panel transactions-panel all-transactions">
        <div className="panel-heading">
          <div><span className="eyebrow">SỔ THU CHI</span><h3>Giao dịch tháng {format(monthDate, 'MM/yyyy')}</h3></div>
          <div className="panel-heading-actions">
            <button className="button button-soft" onClick={() => onAddTransaction('income')}><Plus size={15} /> Khoản thu</button>
            <button className="button button-primary" onClick={() => onAddTransaction('expense')}><Plus size={15} /> Khoản chi</button>
          </div>
        </div>
        <TransactionTable transactions={transactions} onEdit={onEditTransaction} onDelete={onDeleteTransaction} />
      </section>
    </div>
  )
}
