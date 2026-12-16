import { useMemo, useState } from 'react'
import {
  addDays,
  addMonths,
  addWeeks,
  format,
  parseISO,
} from 'date-fns'
import { supabase } from './lib/supabase'
import { ConfigurationScreen } from './components/ConfigurationScreen'
import { AppShell } from './components/AppShell'
import { LoadingScreen } from './components/LoadingScreen'
import { useAuth } from './hooks/useAuth'
import { usePersonalData } from './hooks/usePersonalData'
import { useFinanceSummary } from './hooks/useFinanceSummary'
import { CalendarPage } from './features/calendar/CalendarPage'
import { EventFormModal } from './features/calendar/EventFormModal'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { FinancePage } from './features/finance/FinancePage'
import { TransactionFormModal } from './features/finance/TransactionFormModal'
import { LoginPage } from './features/auth/LoginPage'
import { createEvent, removeEvent, setEventCompleted, updateEvent } from './services/eventService'
import { createTransaction, removeTransaction, updateTransaction } from './services/transactionService'
import { signOutUser } from './services/authService'
import type {
  CalendarView,
  EventDraft,
  EventRow,
  Section,
  TransactionDialogState,
  TransactionDraft,
  TransactionRow,
} from './types'
import { initialDate, today } from './constants'
import './App.css'

export default function App() {
  const { user, isReady: authReady, error: authError } = useAuth()
  const {
    events,
    setEvents,
    transactions,
    setTransactions,
    error: dataError,
    setError: setDataError,
    refresh,
  } = usePersonalData(user?.id)

  const [section, setSection] = useState<Section>('overview')
  const [activeDate, setActiveDate] = useState(initialDate)
  const [calendarView, setCalendarView] = useState<CalendarView>('month')
  const [financeMonth, setFinanceMonth] = useState(format(initialDate, 'yyyy-MM'))
  const [eventDialog, setEventDialog] = useState<{ event?: EventRow; date?: Date } | null>(null)
  const [transactionDialog, setTransactionDialog] = useState<TransactionDialogState | null>(null)
  const [busy, setBusy] = useState(false)
  const [operationError, setOperationError] = useState('')

  const selectedTransactions = useMemo(
    () => transactions.filter((transaction) => transaction.date.startsWith(financeMonth)),
    [transactions, financeMonth],
  )
  const { totals, savings, savingsRate } = useFinanceSummary(selectedTransactions)
  const todayEvents = useMemo(() => events
    .filter((event) => event.date === today)
    .sort((a, b) => a.start_time.localeCompare(b.start_time)), [events])
  const upcomingEvents = useMemo(() => {
    const now = initialDate
    return events
      .filter((event) => !event.is_completed)
      .filter((event) => {
        const eventDate = parseISO(`${event.date}T${event.start_time || '00:00'}`)
        return eventDate >= now && eventDate <= addDays(now, 7)
      })
      .slice(0, 5)
  }, [events])
  const error = operationError || dataError || authError

  function openCalendar(date?: Date) {
    if (date) setActiveDate(date)
    setSection('calendar')
  }

  function openEvent(event?: EventRow, date?: Date) {
    setEventDialog({ event, date })
  }

  function openTransaction(type: 'income' | 'expense') {
    setTransactionDialog({ type })
  }

  async function saveEvent(draft: EventDraft) {
    if (!user) return
    setBusy(true)
    setOperationError('')
    try {
      if (eventDialog?.event) await updateEvent(eventDialog.event.id, draft)
      else await createEvent(user.id, draft)
      await refresh()
      setEventDialog(null)
    } catch (saveError: unknown) {
      setOperationError(saveError instanceof Error ? saveError.message : 'Không thể lưu lịch trình.')
    } finally {
      setBusy(false)
    }
  }

  async function toggleEvent(event: EventRow) {
    setEvents((current) => current.map((item) => item.id === event.id
      ? { ...item, is_completed: !item.is_completed }
      : item))
    try {
      await setEventCompleted(event.id, !event.is_completed)
    } catch (toggleError: unknown) {
      setOperationError(toggleError instanceof Error ? toggleError.message : 'Không thể cập nhật lịch trình.')
      await refresh()
    }
  }

  async function deleteEvent(event: EventRow) {
    if (!window.confirm(`Xóa sự kiện “${event.title}”?`)) return
    try {
      await removeEvent(event.id)
      setEvents((current) => current.filter((item) => item.id !== event.id))
      setEventDialog(null)
    } catch (deleteError: unknown) {
      setOperationError(deleteError instanceof Error ? deleteError.message : 'Không thể xóa lịch trình.')
    }
  }

  async function saveTransaction(draft: TransactionDraft) {
    if (!user) return
    if (!Number.isFinite(draft.amount) || draft.amount <= 0) {
      setOperationError('Số tiền phải lớn hơn 0.')
      return
    }
    setBusy(true)
    setOperationError('')
    try {
      if (transactionDialog?.transaction) await updateTransaction(transactionDialog.transaction.id, draft)
      else await createTransaction(user.id, draft)
      await refresh()
      setTransactionDialog(null)
    } catch (saveError: unknown) {
      setOperationError(saveError instanceof Error ? saveError.message : 'Không thể lưu giao dịch.')
    } finally {
      setBusy(false)
    }
  }

  async function deleteTransaction(transaction: TransactionRow) {
    if (!window.confirm('Xóa giao dịch này?')) return
    try {
      await removeTransaction(transaction.id)
      setTransactions((current) => current.filter((item) => item.id !== transaction.id))
      setTransactionDialog(null)
    } catch (deleteError: unknown) {
      setOperationError(deleteError instanceof Error ? deleteError.message : 'Không thể xóa giao dịch.')
    }
  }

  async function signOut() {
    try {
      await signOutUser()
    } catch (signOutError: unknown) {
      setOperationError(signOutError instanceof Error ? signOutError.message : 'Không thể đăng xuất.')
    }
  }

  function moveCalendar(direction: number) {
    setActiveDate(calendarView === 'day'
      ? addDays(activeDate, direction)
      : calendarView === 'week'
        ? addWeeks(activeDate, direction)
        : addMonths(activeDate, direction))
  }

  if (!supabase) return <ConfigurationScreen />
  if (!authReady) return <LoadingScreen label="Đang kiểm tra phiên đăng nhập..." />
  if (!user) return <LoginPage />

  const userName = user.email?.split('@')[0] ?? 'bạn'

  return (
    <>
      <AppShell
        section={section}
        onSectionChange={setSection}
        userName={userName}
        email={user.email}
        todayEventCount={todayEvents.length}
        error={error}
        onClearError={() => {
          setOperationError('')
          setDataError('')
        }}
        onSignOut={() => void signOut()}
      >
        {section === 'overview' && (
          <DashboardPage
            greetingName={userName}
            month={financeMonth}
            todayEvents={todayEvents}
            upcomingEvents={upcomingEvents}
            transactions={selectedTransactions}
            income={totals.income}
            expense={totals.expense}
            savings={savings}
            savingsRate={savingsRate}
            onAddEvent={() => openEvent()}
            onToggleEvent={(event) => void toggleEvent(event)}
            onEditEvent={(event) => openEvent(event)}
            onDeleteEvent={(event) => void deleteEvent(event)}
            onOpenCalendar={openCalendar}
            onOpenFinance={() => setSection('finance')}
            onAddTransaction={openTransaction}
            onEditTransaction={(transaction) => setTransactionDialog({ transaction })}
            onDeleteTransaction={(transaction) => void deleteTransaction(transaction)}
          />
        )}
        {section === 'calendar' && (
          <CalendarPage
            events={events}
            activeDate={activeDate}
            view={calendarView}
            onDateChange={setActiveDate}
            onViewChange={setCalendarView}
            onMove={moveCalendar}
            onOpenEvent={openEvent}
            onToggleEvent={(event) => void toggleEvent(event)}
            onEditEvent={(event) => openEvent(event)}
            onDeleteEvent={(event) => void deleteEvent(event)}
          />
        )}
        {section === 'finance' && (
          <FinancePage
            month={financeMonth}
            transactions={selectedTransactions}
            onMonthChange={setFinanceMonth}
            onAddTransaction={openTransaction}
            onEditTransaction={(transaction) => setTransactionDialog({ transaction })}
            onDeleteTransaction={(transaction) => void deleteTransaction(transaction)}
          />
        )}
      </AppShell>

      {eventDialog && (
        <EventFormModal
          key={eventDialog.event?.id ?? eventDialog.date?.toISOString() ?? 'new-event'}
          event={eventDialog.event}
          initialDate={eventDialog.date}
          busy={busy}
          onClose={() => setEventDialog(null)}
          onSave={(draft) => void saveEvent(draft)}
          onDelete={(event) => void deleteEvent(event)}
        />
      )}
      {transactionDialog && (
        <TransactionFormModal
          key={transactionDialog.transaction?.id ?? transactionDialog.type ?? 'new-transaction'}
          transaction={transactionDialog.transaction}
          type={transactionDialog.type}
          busy={busy}
          onClose={() => setTransactionDialog(null)}
          onSave={(draft) => void saveTransaction(draft)}
          onDelete={(transaction) => void deleteTransaction(transaction)}
        />
      )}
    </>
  )
}
