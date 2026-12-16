import { useCallback, useEffect, useState } from 'react'
import { listEvents } from '../services/eventService'
import { listTransactions } from '../services/transactionService'
import type { EventRow, TransactionRow } from '../types'

async function fetchPersonalData() {
  const [events, transactions] = await Promise.all([listEvents(), listTransactions()])
  return { events, transactions }
}

export function usePersonalData(userId?: string) {
  const [events, setEvents] = useState<EventRow[]>([])
  const [transactions, setTransactions] = useState<TransactionRow[]>([])
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    if (!userId) return
    try {
      const data = await fetchPersonalData()
      setEvents(data.events)
      setTransactions(data.transactions)
      setError('')
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : 'Không thể tải dữ liệu.')
    }
  }, [userId])

  useEffect(() => {
    if (!userId) return
    let active = true
    void fetchPersonalData()
      .then((data) => {
        if (!active) return
        setEvents(data.events)
        setTransactions(data.transactions)
        setError('')
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Không thể tải dữ liệu.')
      })
    return () => { active = false }
  }, [userId])

  return { events, setEvents, transactions, setTransactions, error, setError, refresh }
}
