import { format } from 'date-fns'
import type { EventCategory, EventForm, Priority } from './types'

export const initialDate = new Date()
export const today = format(initialDate, 'yyyy-MM-dd')

export const eventCategories: EventCategory[] = ['Công việc', 'Cá nhân', 'Học tập', 'Sức khỏe']
export const priorities: Priority[] = ['Thấp', 'Trung bình', 'Cao']
export const expenseCategories = ['Ăn uống', 'Di chuyển', 'Hóa đơn', 'Mua sắm', 'Sức khỏe', 'Giải trí', 'Khác']
export const incomeCategories = ['Lương', 'Thưởng', 'Đầu tư', 'Quà tặng', 'Khác']
export const chartColors = ['#6478f5', '#37bda3', '#ffad62', '#ed7e92', '#a786e8', '#66a7d8', '#c4cbd8']
export const categoryColors: Record<EventCategory, string> = {
  'Công việc': 'blue',
  'Cá nhân': 'violet',
  'Học tập': 'amber',
  'Sức khỏe': 'green',
}

export function createEmptyEventForm(): EventForm {
  return {
    title: '',
    date: today,
    start_time: '09:00',
    end_time: '10:00',
    category: 'Công việc',
    priority: 'Trung bình',
    note: '',
  }
}
