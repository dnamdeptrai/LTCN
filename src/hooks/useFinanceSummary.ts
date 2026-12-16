import { useMemo } from 'react'
import type { TransactionRow } from '../types'

export function useFinanceSummary(transactions: TransactionRow[]) {
  const totals = useMemo(() => transactions.reduce(
    (result, transaction) => {
      if (transaction.type === 'income') result.income += Number(transaction.amount)
      else result.expense += Number(transaction.amount)
      return result
    },
    { income: 0, expense: 0 },
  ), [transactions])

  const savings = totals.income - totals.expense
  const savingsRate = totals.income > 0 ? (savings / totals.income) * 100 : 0

  return { totals, savings, savingsRate }
}
