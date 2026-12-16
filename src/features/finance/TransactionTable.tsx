import { Fragment } from 'react'
import { ArrowDownLeft, ArrowDownRight, CalendarDays, Pencil, Search, Trash2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { vi } from 'date-fns/locale'
import type { TransactionRow } from '../../types'
import { money } from '../../utils/format'
import { EmptyState } from '../../components/EmptyState'

type Props = {
  transactions: TransactionRow[]
  summaryTransactions?: TransactionRow[]
  emptyMessage?: string
  showDaySummary?: boolean
  showDateColumn?: boolean
  onEdit: (transaction: TransactionRow) => void
  onDelete: (transaction: TransactionRow) => void
}

export function TransactionTable({
  transactions,
  summaryTransactions = transactions,
  emptyMessage = 'Chưa có giao dịch trong tháng này',
  showDaySummary = true,
  showDateColumn = true,
  onEdit,
  onDelete,
}: Props) {
  if (!transactions.length) {
    return (
      <EmptyState
        icon={<Search size={20} />}
        title={emptyMessage}
      />
    )
  }

  const groupedTransactions = new Map<string, TransactionRow[]>()
  for (const transaction of [...transactions].sort((a, b) => b.date.localeCompare(a.date))) {
    const dayTransactions = groupedTransactions.get(transaction.date) ?? []
    dayTransactions.push(transaction)
    groupedTransactions.set(transaction.date, dayTransactions)
  }
  const columnCount = showDateColumn ? 5 : 4

  return (
    <div className="transaction-table-wrap">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>GIAO DỊCH</th>
            {showDateColumn && <th>NGÀY</th>}
            <th>GHI CHÚ</th>
            <th className="amount-heading">SỐ TIỀN</th>
            <th aria-label="Hành động" />
          </tr>
        </thead>
        <tbody>
          {[...groupedTransactions].map(([date, dayTransactions]) => {
            const daySummary = showDaySummary
              ? summaryTransactions.filter((transaction) => transaction.date === date)
              : []
            const income = daySummary
              .filter((transaction) => transaction.type === 'income')
              .reduce((sum, transaction) => sum + Number(transaction.amount), 0)
            const expense = daySummary
              .filter((transaction) => transaction.type === 'expense')
              .reduce((sum, transaction) => sum + Number(transaction.amount), 0)

            return (
              <Fragment key={date}>
                {showDaySummary && (
                  <tr className="transaction-day-row">
                    <td colSpan={columnCount}>
                      <div className="transaction-day-header">
                        <div className="transaction-day-date">
                          <CalendarDays size={15} />
                          <strong>{format(parseISO(date), 'EEEE, dd MMMM yyyy', { locale: vi })}</strong>
                          <span>{daySummary.length} giao dịch</span>
                        </div>
                        <div className="transaction-day-totals">
                          {income > 0 && <span className="day-income">Thu <strong>+{money(income)}</strong></span>}
                          {expense > 0 && <span className="day-expense">Chi <strong>−{money(expense)}</strong></span>}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
                {dayTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>
                      <span className={`transaction-type-icon ${transaction.type}`}>
                        <span>{transaction.type === 'income' ? <ArrowDownLeft size={16} /> : <ArrowDownRight size={16} />}</span>
                      </span>
                      <span className="transaction-name">
                        <strong>{transaction.category}</strong>
                        <small>{transaction.type === 'income' ? 'Thu nhập' : 'Chi tiêu'}</small>
                      </span>
                    </td>
                    {showDateColumn && <td>{format(parseISO(transaction.date), 'dd MMM yyyy', { locale: vi })}</td>}
                    <td className="transaction-note">{transaction.note || '—'}</td>
                    <td className={`amount ${transaction.type}`}>
                      {transaction.type === 'income' ? '+' : '−'}{money(Number(transaction.amount))}
                    </td>
                    <td>
                      <span className="transaction-actions">
                        <button className="icon-button" title="Chỉnh sửa" onClick={() => onEdit(transaction)}><Pencil size={14} /></button>
                        <button className="icon-button delete-action" title="Xóa" onClick={() => onDelete(transaction)}><Trash2 size={14} /></button>
                      </span>
                    </td>
                  </tr>
                ))}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
