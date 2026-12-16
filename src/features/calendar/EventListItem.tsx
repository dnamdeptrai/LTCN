import { Check, Pencil, Trash2 } from 'lucide-react'
import { categoryColors } from '../../constants'
import type { EventRow } from '../../types'

type Props = {
  event: EventRow
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}

export function EventListItem({ event, onToggle, onEdit, onDelete }: Props) {
  const priorityClass = event.priority === 'Cao' ? 'high' : event.priority === 'Thấp' ? 'low' : 'medium'

  return (
    <article className={`event-row ${event.is_completed ? 'completed' : ''}`}>
      <button
        className={`task-check ${event.is_completed ? 'checked' : ''}`}
        aria-label={event.is_completed ? 'Đánh dấu chưa hoàn thành' : 'Đánh dấu hoàn thành'}
        onClick={onToggle}
      >
        {event.is_completed && <Check size={13} />}
      </button>
      <div className="event-time">{event.start_time.slice(0, 5)}<span>{event.end_time.slice(0, 5)}</span></div>
      <span className={`event-category-marker ${categoryColors[event.category]}`} />
      <div className="event-description">
        <strong>{event.title}</strong>
        <div>
          <span className={`category-label ${categoryColors[event.category]}`}>{event.category}</span>
          <span className={`priority-label priority-${priorityClass}`}>{event.priority}</span>
        </div>
        {event.note && <small>{event.note}</small>}
      </div>
      <div className="event-actions">
        <button className="icon-button" title="Chỉnh sửa" onClick={onEdit}><Pencil size={14} /></button>
        <button className="icon-button delete-action" title="Xóa" onClick={onDelete}><Trash2 size={14} /></button>
      </div>
    </article>
  )
}
