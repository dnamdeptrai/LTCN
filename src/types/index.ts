export type EventCategory = 'Công việc' | 'Cá nhân' | 'Học tập' | 'Sức khỏe'
export type Priority = 'Thấp' | 'Trung bình' | 'Cao'
export type TransactionType = 'income' | 'expense'
export type Section = 'overview' | 'calendar' | 'finance'
export type CalendarView = 'day' | 'week' | 'month'

export type AuthUser = {
  id: string
  email?: string
}

export type EventRow = {
  id: string
  user_id: string
  title: string
  date: string
  start_time: string
  end_time: string
  category: EventCategory
  priority: Priority
  is_completed: boolean
  note: string
}

export type TransactionRow = {
  id: string
  user_id: string
  type: TransactionType
  amount: number
  category: string
  date: string
  note: string
}

export type EventDraft = Omit<EventRow, 'id' | 'user_id'>
export type TransactionDraft = Omit<TransactionRow, 'id' | 'user_id'>

export type EventForm = {
  title: string
  date: string
  start_time: string
  end_time: string
  category: EventCategory
  priority: Priority
  note: string
}

export type TransactionDialogState = {
  transaction?: TransactionRow
  type?: TransactionType
}
