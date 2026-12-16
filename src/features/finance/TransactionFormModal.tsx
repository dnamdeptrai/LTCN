import type { FormEvent } from 'react'
import { Trash2 } from 'lucide-react'
import { expenseCategories, incomeCategories, today } from '../../constants'
import { Modal } from '../../components/Modal'
import type { TransactionDraft, TransactionRow, TransactionType } from '../../types'

type Props = {
  transaction?: TransactionRow
  type?: TransactionType
  busy: boolean
  onClose: () => void
  onSave: (draft: TransactionDraft) => void
  onDelete: (transaction: TransactionRow) => void
}

export function TransactionFormModal({ transaction, type, busy, onClose, onSave, onDelete }: Props) {
  const transactionType = transaction?.type ?? type ?? 'expense'
  const categories = transactionType === 'income' ? incomeCategories : expenseCategories
  const title = transaction ? 'Chỉnh sửa giao dịch' : transactionType === 'income' ? 'Thêm khoản thu' : 'Thêm khoản chi'

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    onSave({
      type: transactionType,
      amount: Number(formData.get('amount')),
      category: String(formData.get('category')),
      date: String(formData.get('date')),
      note: String(formData.get('note') ?? '').trim(),
    })
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form className="form-grid" onSubmit={submit}>
        <label className="field full-field">
          Số tiền (VND)
          <input autoFocus required type="number" min="1" step="1" name="amount" placeholder="Ví dụ: 250000" defaultValue={transaction?.amount ?? ''} />
        </label>
        <label className="field">Danh mục<select name="category" defaultValue={transaction?.category ?? (transactionType === 'income' ? 'Lương' : 'Ăn uống')}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="field">Ngày giao dịch<input required type="date" name="date" defaultValue={transaction?.date ?? today} /></label>
        <label className="field full-field">Ghi chú<input name="note" maxLength={250} placeholder="Ghi chú thêm (không bắt buộc)" defaultValue={transaction?.note ?? ''} /></label>
        <div className="form-actions">
          <button type="button" className="button button-quiet" onClick={onClose}>Hủy</button>
          {transaction && <button type="button" className="button button-danger" onClick={() => onDelete(transaction)}><Trash2 size={15} /> Xóa</button>}
          <button className="button button-primary" disabled={busy} type="submit">{busy ? 'Đang lưu...' : 'Lưu giao dịch'}</button>
        </div>
      </form>
    </Modal>
  )
}
