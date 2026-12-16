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
import { categoryColors, initialDate, today } from '../../constants'
import { EmptyState } from '../../components/EmptyState'
import { StatCard } from '../../components/StatCard'
import type { EventRow, TransactionRow } from '../../types'
import { money } from '../../utils/format'
import { EventListItem } from '../calendar/EventListItem'
import { TransactionTable } from '../finance/TransactionTable'

type Props = {
  todayEvents: EventRow[]
  upcomingEvents: EventRow[]
  transactions: TransactionRow[]
  onAddEvent: () => void
  onToggleEvent: (event: EventRow) => void
  onEditEvent: (event: EventRow) => void
  onDeleteEvent: (event: EventRow) => void
  onOpenCalendar: (date?: Date) => void
  onAddTransaction: (type: 'income' | 'expense') => void
  onEditTransaction: (transaction: TransactionRow) => void
  onDeleteTransaction: (transaction: TransactionRow) => void
}

export function DashboardPage({
  todayEvents,
  upcomingEvents,
  transactions,
  onAddEvent,
  onToggleEvent,
  onEditEvent,
  onDeleteEvent,
  onOpenCalendar,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}: Props) {
  const completedToday = todayEvents.filter((event) => event.is_completed).length
  const currentDate = initialDate
  const todayTransactions = transactions.filter((transaction) => transaction.date === today)
  const todayIncome = todayTransactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0)
  const todayExpense = todayTransactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0)
  const todaySavings = todayIncome - todayExpense

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <div className="eyebrow">HÔM NAY · {format(currentDate, 'yyyy')}</div>
          <h2>{format(currentDate, 'EEEE, dd MMMM', { locale: vi })}</h2>
        </div>
        <button className="button button-primary" onClick={onAddEvent}><Plus size={17} /> Thêm lịch trình</button>
      </section>

      <section className="dashboard-main-grid">
        <div className="dashboard-left-column">
          <section className="stat-grid" aria-label="Tổng quan hôm nay">
            <StatCard label="TỔNG THU HÔM NAY" value={money(todayIncome)} icon={<ArrowDownLeft size={18} />} tone="green" footnote={`${todayTransactions.filter((item) => item.type === 'income').length} khoản thu`} />
            <StatCard label="TỔNG CHI HÔM NAY" value={money(todayExpense)} icon={<ArrowDownRight size={18} />} tone="rose" footnote={`${todayTransactions.filter((item) => item.type === 'expense').length} khoản chi`} />
            <StatCard label="CÒN LẠI HÔM NAY" value={money(todaySavings)} icon={<Coins size={18} />} tone={todaySavings < 0 ? 'rose' : 'blue'} footnote="Tổng thu trừ tổng chi" />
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
        </div>

        <section className="panel transactions-panel dashboard-day-transactions">
          <div className="panel-heading">
            <div><span className="eyebrow">DÒNG TIỀN HÔM NAY</span><h3>Giao dịch trong ngày</h3></div>
            <div className="panel-heading-actions">
              <button className="button button-income" onClick={() => onAddTransaction('income')}><Plus size={14} /> Thêm thu</button>
              <button className="button button-expense" onClick={() => onAddTransaction('expense')}><Plus size={14} /> Thêm chi</button>
            </div>
          </div>
          <TransactionTable
            transactions={todayTransactions}
            summaryTransactions={todayTransactions}
            emptyMessage="Hôm nay chưa có giao dịch"
            onEdit={onEditTransaction}
            onDelete={onDeleteTransaction}
          />
        </section>
      </section>
    </div>
  )
}
