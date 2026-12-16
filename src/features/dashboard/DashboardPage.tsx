import { format, parseISO } from 'date-fns'
import { vi } from 'date-fns/locale'
import {
  ArrowDownLeft,
  ArrowDownRight,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Coins,
  Plus,
} from 'lucide-react'
import { categoryColors, initialDate } from '../../constants'
import { EmptyState } from '../../components/EmptyState'
import { StatCard } from '../../components/StatCard'
import type { EventRow, TransactionRow } from '../../types'
import { money } from '../../utils/format'
import { EventListItem } from '../calendar/EventListItem'
import { TransactionTable } from '../finance/TransactionTable'

type Props = {
  greetingName: string
  month: string
  todayEvents: EventRow[]
  upcomingEvents: EventRow[]
  transactions: TransactionRow[]
  income: number
  expense: number
  savings: number
  savingsRate: number
  onAddEvent: () => void
  onToggleEvent: (event: EventRow) => void
  onEditEvent: (event: EventRow) => void
  onDeleteEvent: (event: EventRow) => void
  onOpenCalendar: (date?: Date) => void
  onOpenFinance: () => void
  onAddTransaction: (type: 'income' | 'expense') => void
  onEditTransaction: (transaction: TransactionRow) => void
  onDeleteTransaction: (transaction: TransactionRow) => void
}

export function DashboardPage({
  greetingName,
  month,
  todayEvents,
  upcomingEvents,
  transactions,
  income,
  expense,
  savings,
  savingsRate,
  onAddEvent,
  onToggleEvent,
  onEditEvent,
  onDeleteEvent,
  onOpenCalendar,
  onOpenFinance,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}: Props) {
  const completedToday = todayEvents.filter((event) => event.is_completed).length
  const currentDate = initialDate
  const monthDate = parseISO(`${month}-01`)

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <div className="eyebrow">HÔM NAY, {format(currentDate, 'dd MMMM yyyy', { locale: vi }).toLocaleUpperCase('vi-VN')}</div>
          <h2>Chào {greetingName}, <span>mình bắt đầu nhé.</span></h2>
        </div>
        <button className="button button-primary" onClick={onAddEvent}><Plus size={17} /> Thêm lịch trình</button>
      </section>

      <section className="stat-grid" aria-label="Tổng quan tài chính tháng này">
        <StatCard label="TỔNG THU THÁNG NÀY" value={money(income)} icon={<ArrowDownLeft size={18} />} tone="green" footnote={`${transactions.filter((item) => item.type === 'income').length} khoản thu`} />
        <StatCard label="TỔNG CHI THÁNG NÀY" value={money(expense)} icon={<ArrowDownRight size={18} />} tone="rose" footnote={`${transactions.filter((item) => item.type === 'expense').length} khoản chi`} />
        <StatCard label="TIỀN TIẾT KIỆM" value={money(savings)} icon={<Coins size={18} />} tone={savings < 0 ? 'rose' : 'blue'} footnote={expense > income ? 'Chi tiêu vượt thu nhập' : `Tỷ lệ tiết kiệm ${Math.max(0, savingsRate).toFixed(0)}%`} />
        <StatCard label="CÔNG VIỆC HÔM NAY" value={`${completedToday}/${todayEvents.length}`} icon={<CheckCircle2 size={18} />} tone="violet" footnote={todayEvents.length ? `${Math.round(completedToday / todayEvents.length * 100)}% đã hoàn thành` : 'Lịch hôm nay đang trống'} />
      </section>

      <section className="overview-grid">
        <div className="panel today-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">NHỊP ĐIỆU HÔM NAY</span><h3>Lịch trình của bạn</h3></div>
            <button className="text-button" onClick={() => onOpenCalendar()}>Xem lịch <ArrowRight size={15} /></button>
          </div>
          {todayEvents.length ? (
            <div className="today-list">
              {todayEvents.map((event) => (
                <EventListItem
                  key={event.id}
                  event={event}
                  onToggle={() => onToggleEvent(event)}
                  onEdit={() => onEditEvent(event)}
                  onDelete={() => onDeleteEvent(event)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<CalendarDays size={21} />}
              title="Hôm nay chưa có lịch"
              action={<button className="text-button" onClick={onAddEvent}>+ Thêm lịch trình</button>}
            />
          )}
          <div className="today-footer">
            <span><Check size={15} /> {completedToday} / {todayEvents.length} việc đã xong</span>
            <button className="icon-button" aria-label="Thêm lịch trình" onClick={onAddEvent}><Plus size={18} /></button>
          </div>
        </div>

        <div className="panel reminder-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">ĐỪNG BỎ LỠ</span><h3>Sắp diễn ra <span className="subtle-count">{upcomingEvents.length}</span></h3></div>
            <Bell size={18} className="muted-icon" />
          </div>
          {upcomingEvents.length ? (
            <div className="reminder-list">
              {upcomingEvents.map((event) => (
                <button className="reminder-item" key={event.id} onClick={() => onOpenCalendar(parseISO(event.date))}>
                  <span className={`reminder-dot ${categoryColors[event.category]}`} />
                  <span className="reminder-copy">
                    <strong>{event.title}</strong>
                    <small>{format(parseISO(event.date), 'EEE, dd MMM', { locale: vi })} · {event.start_time.slice(0, 5)}</small>
                  </span>
                  <ArrowRight size={15} />
                </button>
              ))}
            </div>
          ) : (
            <EmptyState icon={<Bell size={20} />} title="Chưa có sự kiện sắp tới" />
          )}
          <div className="reminder-footer"><Clock3 size={14} /> Nhắc lịch trong 7 ngày tới</div>
        </div>
      </section>

      <section className="panel transactions-panel">
        <div className="panel-heading">
          <div><span className="eyebrow">DÒNG TIỀN GẦN ĐÂY</span><h3>Giao dịch tháng {format(monthDate, 'MM/yyyy')}</h3></div>
          <div className="panel-heading-actions">
            <button className="button button-income" onClick={() => onAddTransaction('income')}><Plus size={15} /> Khoản thu</button>
            <button className="button button-expense" onClick={() => onAddTransaction('expense')}><Plus size={15} /> Khoản chi</button>
            <button className="text-button" onClick={onOpenFinance}>Xem tất cả <ArrowRight size={15} /></button>
          </div>
        </div>
        <TransactionTable
          transactions={transactions.slice(0, 5)}
          summaryTransactions={transactions}
          onEdit={onEditTransaction}
          onDelete={onDeleteTransaction}
        />
      </section>
    </div>
  )
}
