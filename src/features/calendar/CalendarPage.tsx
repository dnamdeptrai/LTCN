import { useMemo } from 'react'
import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { vi } from 'date-fns/locale'
import { ArrowLeft, ArrowRight, CalendarDays, Plus } from 'lucide-react'
import { categoryColors } from '../../constants'
import { EmptyState } from '../../components/EmptyState'
import type { CalendarView, EventRow } from '../../types'
import { monthLabel } from '../../utils/format'
import { EventListItem } from './EventListItem'

type Props = {
  events: EventRow[]
  activeDate: Date
  view: CalendarView
  onDateChange: (date: Date) => void
  onViewChange: (view: CalendarView) => void
  onMove: (direction: number) => void
  onOpenEvent: (event?: EventRow, date?: Date) => void
  onToggleEvent: (event: EventRow) => void
  onEditEvent: (event: EventRow) => void
  onDeleteEvent: (event: EventRow) => void
}

export function CalendarPage({
  events,
  activeDate,
  view,
  onDateChange,
  onViewChange,
  onMove,
  onOpenEvent,
  onToggleEvent,
  onEditEvent,
  onDeleteEvent,
}: Props) {
  const calendarDays = useMemo(() => {
    const start = view === 'month'
      ? startOfWeek(startOfMonth(activeDate), { weekStartsOn: 1 })
      : view === 'week'
        ? startOfWeek(activeDate, { weekStartsOn: 1 })
        : activeDate
    const end = view === 'month'
      ? endOfWeek(endOfMonth(activeDate), { weekStartsOn: 1 })
      : view === 'week'
        ? endOfWeek(activeDate, { weekStartsOn: 1 })
        : activeDate
    return eachDayOfInterval({ start, end })
  }, [activeDate, view])

  const selectedDayEvents = useMemo(() => events
    .filter((event) => isSameDay(parseISO(event.date), activeDate))
    .sort((a, b) => a.start_time.localeCompare(b.start_time)), [events, activeDate])

  return (
    <div className="page-content">
      <section className="calendar-toolbar panel">
        <div className="calendar-title">
          <div className="calendar-nav">
            <button className="icon-button" aria-label="Thời gian trước" onClick={() => onMove(-1)}><ArrowLeft size={17} /></button>
            <button className="icon-button" aria-label="Thời gian sau" onClick={() => onMove(1)}><ArrowRight size={17} /></button>
          </div>
          <h2>{view === 'day' ? format(activeDate, 'EEEE, dd MMMM yyyy', { locale: vi }) : monthLabel(activeDate)}</h2>
          <button className="button button-soft today-button" onClick={() => onDateChange(new Date())}>Hôm nay</button>
        </div>
        <div className="calendar-toolbar-actions">
          <div className="segmented-control">
            {(['day', 'week', 'month'] as const).map((calendarView) => (
              <button key={calendarView} className={view === calendarView ? 'selected' : ''} onClick={() => onViewChange(calendarView)}>
                {calendarView === 'day' ? 'Ngày' : calendarView === 'week' ? 'Tuần' : 'Tháng'}
              </button>
            ))}
          </div>
          <button className="button button-primary" onClick={() => onOpenEvent(undefined, activeDate)}><Plus size={16} /> Tạo lịch</button>
        </div>
      </section>

      <section className={`calendar-layout ${view === 'month' ? 'month-layout' : ''}`}>
        <div className="panel calendar-panel">
          <div className="calendar-grid">
            {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((day) => <div className="weekday" key={day}>{day}</div>)}
            {calendarDays.map((date) => {
              const dayEvents = events.filter((event) => isSameDay(parseISO(event.date), date))
              return (
                <button
                  key={date.toISOString()}
                  className={`calendar-cell ${!isSameMonth(date, activeDate) && view === 'month' ? 'outside-month' : ''} ${isToday(date) ? 'is-today' : ''} ${isSameDay(date, activeDate) ? 'is-selected' : ''}`}
                  onClick={() => {
                    onDateChange(date)
                    if (view === 'month' && window.innerWidth > 900) onViewChange('day')
                  }}
                >
                  <span className="calendar-date">{format(date, 'd')}</span>
                  <span className="calendar-event-dots">
                    {dayEvents.slice(0, 3).map((event) => (
                      <span className={`event-chip ${categoryColors[event.category]} ${event.is_completed ? 'event-done' : ''}`} key={event.id}>
                        <span>{event.start_time.slice(0, 5)}</span> {event.title}
                      </span>
                    ))}
                  </span>
                  {dayEvents.length > 3 && <span className="more-events">+{dayEvents.length - 3} lịch trình</span>}
                </button>
              )
            })}
          </div>
        </div>

        <aside className="panel selected-day-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">{isToday(activeDate) ? 'HÔM NAY' : format(activeDate, 'EEEE', { locale: vi }).toLocaleUpperCase('vi-VN')}</span>
              <h3>{format(activeDate, 'dd MMMM', { locale: vi })}</h3>
            </div>
            <button className="icon-button" aria-label="Thêm lịch trình cho ngày đã chọn" onClick={() => onOpenEvent(undefined, activeDate)}><Plus size={17} /></button>
          </div>
          {selectedDayEvents.length ? (
            <div className="selected-events">
              {selectedDayEvents.map((event) => (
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
              icon={<CalendarDays size={20} />}
              title="Chưa có lịch trình"
              text="Ngày này vẫn còn nhiều khoảng trống."
              action={<button className="text-button" onClick={() => onOpenEvent(undefined, activeDate)}>+ Thêm sự kiện</button>}
            />
          )}
        </aside>
      </section>
    </div>
  )
}
