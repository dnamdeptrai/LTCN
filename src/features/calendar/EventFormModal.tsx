import { useState, type FormEvent } from 'react'
import { format } from 'date-fns'
import { Trash2 } from 'lucide-react'
import { eventCategories, priorities, createEmptyEventForm } from '../../constants'
import { Modal } from '../../components/Modal'
import type { EventDraft, EventForm, EventRow } from '../../types'

type Props = {
  event?: EventRow
  initialDate?: Date
  busy: boolean
  onClose: () => void
  onSave: (draft: EventDraft) => void
  onDelete: (event: EventRow) => void
}

function getInitialForm(event?: EventRow, date?: Date): EventForm {
  if (!event) return { ...createEmptyEventForm(), date: date ? format(date, 'yyyy-MM-dd') : createEmptyEventForm().date }
  return {
    title: event.title,
    date: event.date,
    start_time: event.start_time.slice(0, 5),
    end_time: event.end_time.slice(0, 5),
    category: event.category,
    priority: event.priority,
    note: event.note,
  }
}

export function EventFormModal({ event, initialDate, busy, onClose, onSave, onDelete }: Props) {
  const [form, setForm] = useState<EventForm>(() => getInitialForm(event, initialDate))

  function submit(eventObject: FormEvent<HTMLFormElement>) {
    eventObject.preventDefault()
    if (form.end_time <= form.start_time) return
    onSave({ ...form, is_completed: event?.is_completed ?? false })
  }

  return (
    <Modal title={event ? 'Chỉnh sửa lịch trình' : 'Thêm lịch trình'} onClose={onClose}>
      <form className="form-grid" onSubmit={submit}>
        <label className="field full-field">
          Tên lịch trình
          <input autoFocus required maxLength={120} placeholder="Ví dụ: Họp nhóm dự án" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </label>
        <label className="field">Ngày<input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
        <label className="field">Danh mục<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as EventForm['category'] })}>{eventCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="field">Bắt đầu<input required type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} /></label>
        <label className="field">Kết thúc<input required type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} /></label>
        <label className="field">Mức độ ưu tiên<select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as EventForm['priority'] })}>{priorities.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="field full-field">Ghi chú<textarea rows={3} maxLength={500} placeholder="Điều gì bạn muốn ghi nhớ?" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></label>
        {form.end_time <= form.start_time && <p className="inline-error full-field">Giờ kết thúc phải sau giờ bắt đầu.</p>}
        <div className="form-actions">
          <button type="button" className="button button-quiet" onClick={onClose}>Hủy</button>
          {event && <button type="button" className="button button-danger" onClick={() => onDelete(event)}><Trash2 size={15} /> Xóa</button>}
          <button className="button button-primary" disabled={busy || form.end_time <= form.start_time} type="submit">{busy ? 'Đang lưu...' : event ? 'Lưu thay đổi' : 'Tạo lịch trình'}</button>
        </div>
      </form>
    </Modal>
  )
}
