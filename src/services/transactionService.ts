import { supabase } from '../lib/supabase'
import type { TransactionDraft, TransactionRow } from '../types'

function requireSupabase() {
  if (!supabase) throw new Error('Supabase chưa được cấu hình.')
  return supabase
}

export async function listTransactions(): Promise<TransactionRow[]> {
  const { data, error } = await requireSupabase()
    .from('transactions')
    .select('*')
    .order('date', { ascending: false })
    .returns<TransactionRow[]>()
  if (error) throw error
  return data ?? []
}

export async function createTransaction(userId: string, transaction: TransactionDraft) {
  const { error } = await requireSupabase()
    .from('transactions')
    .insert({ ...transaction, user_id: userId })
  if (error) throw error
}

export async function updateTransaction(id: string, transaction: Partial<TransactionDraft>) {
  const { error } = await requireSupabase().from('transactions').update(transaction).eq('id', id)
  if (error) throw error
}

export async function removeTransaction(id: string) {
  const { error } = await requireSupabase().from('transactions').delete().eq('id', id)
  if (error) throw error
}
