import { ArrowDownLeft, ArrowDownRight, Pencil, Search, Trash2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { vi } from 'date-fns/locale'
import type { TransactionRow } from '../../types'
import { money } from '../../utils/format'
import { EmptyState } from '../../components/EmptyState'

type Props = {
  transactions: TransactionRow[]
  onEdit: (transaction: TransactionRow) => void
  onDelete: (transaction: TransactionRow) => void
}

export function TransactionTable({ transactions, onEdit, onDelete }: Props) {
  if (!transactions.length) {
    return (
      <EmptyState
        icon={<Search size={20} />}
        title="Chưa có giao dịch trong tháng này"
        text="Khi bạn thêm khoản thu hoặc chi, chúng sẽ xuất hiện tại đây."
      />
    )
  }

  return (
    <div className="transaction-table-wrap">
      <table className="transaction-table">
        <thead>
          <tr><th>GIAO DỊCH</th><th>NGÀY</th><th>GHI CHÚ</th><th className="amount-heading">SỐ TIỀN</th><th aria-label="Hành động" /></tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => (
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
              <td>{format(parseISO(transaction.date), 'dd MMM yyyy', { locale: vi })}</td>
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
        </tbody>
      </table>
    </div>
  )
}
