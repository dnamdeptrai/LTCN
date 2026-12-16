import { format } from 'date-fns'
import { vi } from 'date-fns/locale'

export function money(amount: number) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function monthLabel(date: Date) {
  return format(date, 'MMMM yyyy', { locale: vi })
}
