import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { vi } from 'date-fns/locale'
import {
  ArrowDownLeft,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleHelp,
  Clock3,
  Cloud,
  Coins,
  Download,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Search,
  Settings2,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react'
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { supabase } from './lib/supabase'
import './App.css'

type EventCategory = 'Công việc' | 'Cá nhân' | 'Học tập' | 'Sức khỏe'
type Priority = 'Thấp' | 'Trung bình' | 'Cao'
type EventRow = {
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
type TransactionRow = {
  id: string
  user_id: string
  type: 'income' | 'expense'
  amount: number
  category: string
  date: string
  note: string
}
type Section = 'overview' | 'calendar' | 'finance'
type EventDraft = Omit<EventRow, 'id' | 'user_id'>
type TransactionDraft = Omit<TransactionRow, 'id' | 'user_id'>
type EventForm = {
  title: string
  date: string
  start_time: string
  end_time: string
  category: EventCategory
  priority: Priority
  note: string
}

const eventCategories: EventCategory[] = ['Công việc', 'Cá nhân', 'Học tập', 'Sức khỏe']
const priorities: Priority[] = ['Thấp', 'Trung bình', 'Cao']
const expenseCategories = ['Ăn uống', 'Di chuyển', 'Hóa đơn', 'Mua sắm', 'Sức khỏe', 'Giải trí', 'Khác']
const incomeCategories = ['Lương', 'Thưởng', 'Đầu tư', 'Quà tặng', 'Khác']
const chartColors = ['#6478f5', '#37bda3', '#ffad62', '#ed7e92', '#a786e8', '#66a7d8', '#c4cbd8']
const categoryColors: Record<EventCategory, string> = {
  'Công việc': 'blue',
  'Cá nhân': 'violet',
  'Học tập': 'amber',
  'Sức khỏe': 'green',
}

const initialDate = new Date()
const today = format(initialDate, 'yyyy-MM-dd')
const emptyEventForm = (): EventForm => ({
  title: '',
  date: today,
  start_time: '09:00',
  end_time: '10:00',
  category: 'Công việc',
  priority: 'Trung bình',
  note: '',
})

function money(amount: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(amount)
}

function monthLabel(date: Date) {
  return format(date, 'MMMM yyyy', { locale: vi })
}

function App() {
  const [session, setSession] = useState<{ user: { id: string; email?: string } } | null>(null)
  const [authReady, setAuthReady] = useState(!supabase)
  const [email, setEmail] = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [authMessage, setAuthMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [events, setEvents] = useState<EventRow[]>([])
  const [transactions, setTransactions] = useState<TransactionRow[]>([])
  const [dataReady, setDataReady] = useState(false)
  const [error, setError] = useState('')
  const [section, setSection] = useState<Section>('overview')
  const [activeDate, setActiveDate] = useState(initialDate)
  const [calendarView, setCalendarView] = useState<'day' | 'week' | 'month'>('month')
  const [financeMonth, setFinanceMonth] = useState(format(initialDate, 'yyyy-MM'))
  const [eventModal, setEventModal] = useState<{ event?: EventRow } | null>(null)
  const [transactionModal, setTransactionModal] = useState<{ transaction?: TransactionRow; type?: 'income' | 'expense' } | null>(null)
  const [eventForm, setEventForm] = useState<EventForm>(emptyEventForm)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError) setAuthMessage(sessionError.message)
      setSession(data.session ? { user: { id: data.session.user.id, email: data.session.user.email } } : null)
      setAuthReady(true)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ? { user: { id: nextSession.user.id, email: nextSession.user.email } } : null)
      setDataReady(false)
    })
    return () => subscription.unsubscribe()
  }, [])

  const fetchData = useCallback(async () => {
    if (!supabase || !session) return null
    const [eventResult, transactionResult] = await Promise.all([
      supabase.from('events').select('*').order('date').order('start_time').returns<EventRow[]>(),
      supabase.from('transactions').select('*').order('date', { ascending: false }).returns<TransactionRow[]>(),
    ])
    return {
      events: eventResult.data ?? [],
      transactions: transactionResult.data ?? [],
      error: eventResult.error?.message ?? transactionResult.error?.message ?? null,
    }
  }, [session])

  const loadData = useCallback(async () => {
    const result = await fetchData()
    if (!result) return
    if (result.error) setError(result.error)
    else {
      setEvents(result.events)
      setTransactions(result.transactions)
      setError('')
    }
    setDataReady(true)
  }, [fetchData])

  useEffect(() => {
    let active = true
    void fetchData().then((result) => {
      if (!active || !result) return
      if (result.error) setError(result.error)
      else {
        setEvents(result.events)
        setTransactions(result.transactions)
        setError('')
      }
      setDataReady(true)
    }).catch((fetchError: unknown) => {
      if (!active) return
      setError(fetchError instanceof Error ? fetchError.message : 'Không thể tải dữ liệu.')
      setDataReady(true)
    })
    return () => { active = false }
  }, [fetchData])

  const selectedTransactions = useMemo(
    () => transactions.filter((item) => item.date.startsWith(financeMonth)),
    [transactions, financeMonth],
  )
  const totals = useMemo(() => selectedTransactions.reduce(
    (result, transaction) => {
      if (transaction.type === 'income') result.income += Number(transaction.amount)
      else result.expense += Number(transaction.amount)
      return result
    },
    { income: 0, expense: 0 },
  ), [selectedTransactions])
  const savings = totals.income - totals.expense
  const savingsRate = totals.income > 0 ? (savings / totals.income) * 100 : 0
  const expenseBreakdown = useMemo(() => {
    const grouped = selectedTransactions
      .filter((item) => item.type === 'expense')
      .reduce<Record<string, number>>((result, item) => {
        result[item.category] = (result[item.category] ?? 0) + Number(item.amount)
        return result
      }, {})
    return Object.entries(grouped).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
  }, [selectedTransactions])

  const upcomingEvents = useMemo(() => events
    .filter((event) => !event.is_completed)
    .filter((event) => {
      const startReminderWindow = initialDate
      const eventDate = parseISO(`${event.date}T${event.start_time || '00:00'}`)
      return eventDate >= startReminderWindow && eventDate <= addDays(startReminderWindow, 7)
    })
    .slice(0, 5), [events])

  const calendarDays = useMemo(() => {
    const start = calendarView === 'month'
      ? startOfWeek(startOfMonth(activeDate), { weekStartsOn: 1 })
      : calendarView === 'week'
        ? startOfWeek(activeDate, { weekStartsOn: 1 })
        : activeDate
    const end = calendarView === 'month'
      ? endOfWeek(endOfMonth(activeDate), { weekStartsOn: 1 })
      : calendarView === 'week'
        ? endOfWeek(activeDate, { weekStartsOn: 1 })
        : activeDate
    return eachDayOfInterval({ start, end })
  }, [activeDate, calendarView])
  const selectedDayEvents = useMemo(() => events
    .filter((event) => isSameDay(parseISO(event.date), activeDate))
    .sort((a, b) => a.start_time.localeCompare(b.start_time)), [events, activeDate])
  const todayEvents = useMemo(() => events
    .filter((event) => event.date === today)
    .sort((a, b) => a.start_time.localeCompare(b.start_time)), [events])
  const completedToday = todayEvents.filter((event) => event.is_completed).length

  async function sendMagicLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true)
    setAuthMessage('')
    const { error: signInError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin, shouldCreateUser: false },
    })
    setBusy(false)
    if (signInError) setAuthMessage(signInError.message)
    else setEmailSent(true)
  }

  async function signOut() {
    if (!supabase) return
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) setError(signOutError.message)
  }

  async function saveEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !session) return
    if (eventForm.end_time <= eventForm.start_time) {
      setError('Giờ kết thúc phải sau giờ bắt đầu.')
      return
    }
    setBusy(true)
    setError('')
    const payload: EventDraft = {
      ...eventForm,
      is_completed: eventModal?.event?.is_completed ?? false,
    }
    const result = eventModal?.event
      ? await supabase.from('events').update(payload).eq('id', eventModal.event.id).select().single()
      : await supabase.from('events').insert({ ...payload, user_id: session.user.id }).select().single()
    setBusy(false)
    if (result.error) {
      setError(result.error.message)
      return
    }
    await loadData()
    setEventModal(null)
  }

  async function toggleEvent(event: EventRow) {
    if (!supabase) return
    setEvents((current) => current.map((item) => item.id === event.id ? { ...item, is_completed: !item.is_completed } : item))
    const { error: updateError } = await supabase.from('events').update({ is_completed: !event.is_completed }).eq('id', event.id)
    if (updateError) {
      setError(updateError.message)
      await loadData()
    }
  }

  async function deleteEvent(event: EventRow) {
    if (!supabase || !window.confirm(`Xóa sự kiện “${event.title}”?`)) return
    const { error: deleteError } = await supabase.from('events').delete().eq('id', event.id)
    if (deleteError) setError(deleteError.message)
    else setEvents((current) => current.filter((item) => item.id !== event.id))
  }

  async function saveTransaction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !session || !transactionModal) return
    const formData = new FormData(event.currentTarget)
    const amount = Number(formData.get('amount'))
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Số tiền phải lớn hơn 0.')
      return
    }
    setBusy(true)
    setError('')
    const payload: TransactionDraft = {
      type: transactionModal.transaction?.type ?? transactionModal.type ?? 'expense',
      amount,
      category: String(formData.get('category')),
      date: String(formData.get('date')),
      note: String(formData.get('note') ?? '').trim(),
    }
    const result = transactionModal.transaction
      ? await supabase.from('transactions').update(payload).eq('id', transactionModal.transaction.id)
      : await supabase.from('transactions').insert({ ...payload, user_id: session.user.id })
    setBusy(false)
    if (result.error) {
      setError(result.error.message)
      return
    }
    await loadData()
    setTransactionModal(null)
  }

  async function deleteTransaction(transaction: TransactionRow) {
    if (!supabase || !window.confirm('Xóa giao dịch này?')) return
    const { error: deleteError } = await supabase.from('transactions').delete().eq('id', transaction.id)
    if (deleteError) setError(deleteError.message)
    else setTransactions((current) => current.filter((item) => item.id !== transaction.id))
  }

  function openEventForm(event?: EventRow, date?: Date) {
    setEventForm(event ? {
      title: event.title,
      date: event.date,
      start_time: event.start_time.slice(0, 5),
      end_time: event.end_time.slice(0, 5),
      category: event.category,
      priority: event.priority,
      note: event.note,
    } : { ...emptyEventForm(), date: date ? format(date, 'yyyy-MM-dd') : today })
    setEventModal({ event })
  }

  function moveCalendar(direction: number) {
    setActiveDate(calendarView === 'day'
      ? addDays(activeDate, direction)
      : calendarView === 'week'
        ? addWeeks(activeDate, direction)
        : addMonths(activeDate, direction))
  }

  function exportData() {
    const backup = { exportedAt: new Date().toISOString(), events, transactions }
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `so-tay-ca-nhan-${today}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  if (!supabase) return <ConfigurationScreen />
  if (!authReady) return <LoadingScreen label="Đang kiểm tra phiên đăng nhập..." />
  if (!session) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <div className="brand-mark"><CalendarDays size={23} /></div>
          <span className="eyebrow">PERSONAL SPACE</span>
          <h1>Không gian của riêng bạn.</h1>
          <p>Đăng nhập bằng email được cấp quyền. Liên kết đăng nhập sẽ được gửi đến hộp thư của bạn.</p>
          {emailSent ? (
            <div className="auth-success"><CheckCircle2 size={21} /><div><strong>Kiểm tra email nhé!</strong><span>Liên kết đăng nhập đã được gửi tới {email}.</span></div></div>
          ) : (
            <form onSubmit={sendMagicLink} className="auth-form">
              <label htmlFor="login-email">Địa chỉ email</label>
              <input id="login-email" type="email" autoComplete="email" required placeholder="ban@email.com" value={email} onChange={(event) => setEmail(event.target.value)} />
              <button className="button button-primary full-width" type="submit" disabled={busy}>
                {busy ? <LoaderCircle className="spin" size={17} /> : null} Gửi liên kết đăng nhập
              </button>
            </form>
          )}
          {authMessage && <p className="inline-error">{authMessage}</p>}
          <p className="auth-footnote"><Cloud size={14} /> Dữ liệu được lưu riêng tư trên Supabase.</p>
        </div>
      </main>
    )
  }

  if (!dataReady) return <LoadingScreen label="Đang đồng bộ dữ liệu của bạn..." />

  const greetingName = session.user.email?.split('@')[0] ?? 'bạn'
  const sectionTitle = section === 'finance' ? 'Thu chi' : section === 'calendar' ? 'Lịch trình' : 'Tổng quan'

  return (
    <div className="app-shell">
      {mobileMenuOpen && <button className="mobile-backdrop" aria-label="Đóng menu" onClick={() => setMobileMenuOpen(false)} />}
      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setSection('overview') }}>
          <span className="brand-mark"><CalendarDays size={21} /></span>
          <span><strong>Thảnh Thơi</strong><small>PERSONAL SPACE</small></span>
        </a>
        <div className="sidebar-label">KHÔNG GIAN</div>
        <nav className="main-nav" aria-label="Điều hướng chính">
          <button className={section === 'overview' ? 'nav-item active' : 'nav-item'} onClick={() => { setSection('overview'); setMobileMenuOpen(false) }}><LayoutDashboard size={18} /> Tổng quan</button>
          <button className={section === 'calendar' ? 'nav-item active' : 'nav-item'} onClick={() => { setSection('calendar'); setMobileMenuOpen(false) }}><CalendarDays size={18} /> Lịch trình <span className="nav-count">{todayEvents.length}</span></button>
          <button className={section === 'finance' ? 'nav-item active' : 'nav-item'} onClick={() => { setSection('finance'); setMobileMenuOpen(false) }}><Wallet size={18} /> Thu chi</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><span className="privacy-icon"><Cloud size={17} /></span><strong>Đã đồng bộ</strong><span>Dữ liệu riêng tư trên Supabase</span></div>
          <button className="nav-item export-button" onClick={exportData}><Download size={17} /> Sao lưu dữ liệu</button>
          <button className="profile-button" onClick={() => void signOut()}>
            <span className="avatar">{greetingName.slice(0, 1).toUpperCase()}</span>
            <span className="profile-copy"><strong>{greetingName}</strong><small>{session.user.email}</small></span>
            <LogOut size={16} className="logout-icon" />
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-heading">
            <button className="mobile-menu-button icon-button" aria-label="Mở menu" onClick={() => setMobileMenuOpen(true)}><Menu size={19} /></button>
            <div><span className="breadcrumb">Không gian của bạn <span>/</span> {sectionTitle}</span><h1>{sectionTitle}</h1></div>
          </div>
          <div className="topbar-actions"><span className="today-label"><span className="online-dot" /> {format(initialDate, 'EEEE, dd MMMM', { locale: vi })}</span><button className="icon-button" title="Sao lưu dữ liệu" onClick={exportData}><Download size={17} /></button></div>
        </header>
        {error && <div className="error-banner" role="alert"><CircleHelp size={17} /><span>{error}</span><button className="icon-button" aria-label="Đóng thông báo" onClick={() => setError('')}><X size={16} /></button></div>}

        {section === 'overview' && (
          <div className="page-content">
            <section className="welcome-row">
              <div><div className="eyebrow">HÔM NAY, {format(initialDate, 'dd MMMM yyyy', { locale: vi }).toLocaleUpperCase('vi-VN')}</div><h2>Chào {greetingName}, <span>mình bắt đầu nhé.</span></h2><p>Một chút tập trung hôm nay, một ngày thật trọn vẹn.</p></div>
              <button className="button button-primary" onClick={() => openEventForm()}><Plus size={17} /> Thêm lịch trình</button>
            </section>

            <section className="stat-grid" aria-label="Tổng quan tài chính tháng này">
              <StatCard label="TỔNG THU THÁNG NÀY" value={money(totals.income)} icon={<ArrowDownLeft size={18} />} tone="green" footnote={`${selectedTransactions.filter((item) => item.type === 'income').length} khoản thu`} />
              <StatCard label="TỔNG CHI THÁNG NÀY" value={money(totals.expense)} icon={<ArrowDownRight size={18} />} tone="rose" footnote={`${selectedTransactions.filter((item) => item.type === 'expense').length} khoản chi`} />
              <StatCard label="TIỀN TIẾT KIỆM" value={money(savings)} icon={<Coins size={18} />} tone={savings < 0 ? 'rose' : 'blue'} footnote={totals.expense > totals.income ? 'Chi tiêu vượt thu nhập' : `Tỷ lệ tiết kiệm ${Math.max(0, savingsRate).toFixed(0)}%`} />
              <StatCard label="CÔNG VIỆC HÔM NAY" value={`${completedToday}/${todayEvents.length}`} icon={<CheckCircle2 size={18} />} tone="violet" footnote={todayEvents.length ? `${Math.round(completedToday / todayEvents.length * 100)}% đã hoàn thành` : 'Lịch hôm nay đang trống'} />
            </section>

            <section className="overview-grid">
              <div className="panel today-panel">
                <div className="panel-heading"><div><span className="eyebrow">NHỊP ĐIỆU HÔM NAY</span><h3>Lịch trình của bạn</h3></div><button className="text-button" onClick={() => setSection('calendar')}>Xem lịch <ArrowRight size={15} /></button></div>
                {todayEvents.length ? <div className="today-list">{todayEvents.map((item) => <EventListItem key={item.id} event={item} onToggle={() => void toggleEvent(item)} onEdit={() => openEventForm(item)} onDelete={() => void deleteEvent(item)} />)}</div> : <EmptyState icon={<CalendarDays size={21} />} title="Hôm nay chưa có lịch" text="Thêm một việc nhỏ để bắt đầu ngày mới." action={<button className="text-button" onClick={() => openEventForm()}>+ Thêm lịch trình</button>} />}
                <div className="today-footer"><span><Check size={15} /> {completedToday} / {todayEvents.length} việc đã xong</span><button className="icon-button" aria-label="Thêm lịch trình" onClick={() => openEventForm()}><Plus size={18} /></button></div>
              </div>
              <div className="panel reminder-panel">
                <div className="panel-heading"><div><span className="eyebrow">ĐỪNG BỎ LỠ</span><h3>Sắp diễn ra <span className="subtle-count">{upcomingEvents.length}</span></h3></div><Bell size={18} className="muted-icon" /></div>
                {upcomingEvents.length ? <div className="reminder-list">{upcomingEvents.map((item) => <button className="reminder-item" key={item.id} onClick={() => { setActiveDate(parseISO(item.date)); setSection('calendar') }}><span className={`reminder-dot ${categoryColors[item.category]}`} /><span className="reminder-copy"><strong>{item.title}</strong><small>{format(parseISO(item.date), 'EEE, dd MMM', { locale: vi })} · {item.start_time.slice(0, 5)}</small></span><ArrowRight size={15} /></button>)}</div> : <EmptyState icon={<Bell size={20} />} title="Tuần này thật thong thả" text="Sự kiện sắp tới sẽ xuất hiện ở đây." />}
                <div className="reminder-footer"><Clock3 size={14} /> Nhắc lịch trong 7 ngày tới</div>
              </div>
            </section>

            <section className="panel transactions-panel">
              <div className="panel-heading"><div><span className="eyebrow">DÒNG TIỀN GẦN ĐÂY</span><h3>Giao dịch tháng {format(parseISO(`${financeMonth}-01`), 'MM/yyyy')}</h3></div><div className="panel-heading-actions"><button className="button button-soft" onClick={() => setTransactionModal({ type: 'expense' })}><Plus size={15} /> Giao dịch</button><button className="text-button" onClick={() => setSection('finance')}>Xem tất cả <ArrowRight size={15} /></button></div></div>
              <TransactionTable transactions={selectedTransactions.slice(0, 5)} onEdit={(transaction) => setTransactionModal({ transaction })} onDelete={(transaction) => void deleteTransaction(transaction)} />
            </section>
          </div>
        )}

        {section === 'calendar' && (
          <div className="page-content">
            <section className="calendar-toolbar panel">
              <div className="calendar-title"><div className="calendar-nav"><button className="icon-button" aria-label="Tháng trước" onClick={() => moveCalendar(-1)}><ArrowLeft size={17} /></button><button className="icon-button" aria-label="Tháng sau" onClick={() => moveCalendar(1)}><ArrowRight size={17} /></button></div><h2>{calendarView === 'day' ? format(activeDate, 'EEEE, dd MMMM yyyy', { locale: vi }) : monthLabel(activeDate)}</h2><button className="button button-soft today-button" onClick={() => setActiveDate(new Date())}>Hôm nay</button></div>
              <div className="calendar-toolbar-actions"><div className="segmented-control">{(['day', 'week', 'month'] as const).map((view) => <button key={view} className={calendarView === view ? 'selected' : ''} onClick={() => setCalendarView(view)}>{view === 'day' ? 'Ngày' : view === 'week' ? 'Tuần' : 'Tháng'}</button>)}</div><button className="button button-primary" onClick={() => openEventForm(undefined, activeDate)}><Plus size={16} /> Tạo lịch</button></div>
            </section>
            <section className={`calendar-layout ${calendarView === 'month' ? 'month-layout' : ''}`}>
              <div className="panel calendar-panel">
                <div className="calendar-grid">
                  {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((day) => <div className="weekday" key={day}>{day}</div>)}
                  {calendarDays.map((date) => {
                    const dayEvents = events.filter((item) => isSameDay(parseISO(item.date), date))
                    return <button key={date.toISOString()} className={`calendar-cell ${!isSameMonth(date, activeDate) && calendarView === 'month' ? 'outside-month' : ''} ${isToday(date) ? 'is-today' : ''} ${isSameDay(date, activeDate) ? 'is-selected' : ''}`} onClick={() => { setActiveDate(date); if (calendarView === 'month' && window.innerWidth > 900) setCalendarView('day') }}>
                      <span className="calendar-date">{format(date, 'd')}</span>
                      <span className="calendar-event-dots">{dayEvents.slice(0, 3).map((item) => <span className={`event-chip ${categoryColors[item.category]} ${item.is_completed ? 'event-done' : ''}`} key={item.id}><span>{item.start_time.slice(0, 5)}</span> {item.title}</span>)}</span>
                      {dayEvents.length > 3 && <span className="more-events">+{dayEvents.length - 3} lịch trình</span>}
                    </button>
                  })}
                </div>
              </div>
              <aside className="panel selected-day-panel">
                <div className="panel-heading"><div><span className="eyebrow">{isToday(activeDate) ? 'HÔM NAY' : format(activeDate, 'EEEE', { locale: vi }).toLocaleUpperCase('vi-VN')}</span><h3>{format(activeDate, 'dd MMMM', { locale: vi })}</h3></div><button className="icon-button" aria-label="Thêm lịch trình cho ngày đã chọn" onClick={() => openEventForm(undefined, activeDate)}><Plus size={17} /></button></div>
                {selectedDayEvents.length ? <div className="selected-events">{selectedDayEvents.map((item) => <EventListItem key={item.id} event={item} onToggle={() => void toggleEvent(item)} onEdit={() => openEventForm(item)} onDelete={() => void deleteEvent(item)} />)}</div> : <EmptyState icon={<CalendarDays size={20} />} title="Chưa có lịch trình" text="Ngày này vẫn còn nhiều khoảng trống." action={<button className="text-button" onClick={() => openEventForm(undefined, activeDate)}>+ Thêm sự kiện</button>} />}
              </aside>
            </section>
          </div>
        )}

        {section === 'finance' && (
          <div className="page-content">
            <section className="finance-heading-row"><div><div className="eyebrow">BỨC TRANH TÀI CHÍNH</div><h2>Tiền của bạn, <span>trong tầm tay.</span></h2><p>Hiểu dòng tiền để dành chỗ cho những điều quan trọng.</p></div><label className="month-picker"><CalendarDays size={16} /><input type="month" value={financeMonth} onChange={(event) => setFinanceMonth(event.target.value)} /></label></section>
            <section className="stat-grid finance-stats">
              <StatCard label="TỔNG THU" value={money(totals.income)} icon={<TrendingUp size={18} />} tone="green" footnote={`${selectedTransactions.filter((item) => item.type === 'income').length} giao dịch`} />
              <StatCard label="TỔNG CHI" value={money(totals.expense)} icon={<TrendingDown size={18} />} tone="rose" footnote={`${selectedTransactions.filter((item) => item.type === 'expense').length} giao dịch`} />
              <StatCard label="TIẾT KIỆM CÒN LẠI" value={money(savings)} icon={<Wallet size={18} />} tone={savings < 0 ? 'rose' : 'blue'} footnote={savings < 0 ? 'Chi tiêu vượt quá thu nhập' : 'Tổng thu trừ tổng chi'} />
              <StatCard label="TỶ LỆ TIẾT KIỆM" value={`${savingsRate.toFixed(1)}%`} icon={<Coins size={18} />} tone="violet" footnote={totals.income ? 'So với tổng thu tháng này' : 'Chưa có khoản thu'} />
            </section>
            {savings < 0 && <div className="budget-alert"><TrendingDown size={17} /><span>Tháng này bạn đã chi nhiều hơn thu <strong>{money(Math.abs(savings))}</strong>. Cùng xem lại một vài khoản nhé.</span></div>}
            <section className="finance-analysis">
              <div className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">CHI TIÊU THEO DANH MỤC</span><h3>Tiền đi đâu nhỉ?</h3></div><span className="chart-caption">{monthLabel(parseISO(`${financeMonth}-01`))}</span></div>
                {expenseBreakdown.length ? <div className="chart-content"><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={expenseBreakdown} dataKey="value" nameKey="name" innerRadius="66%" outerRadius="91%" paddingAngle={3} stroke="none">{expenseBreakdown.map((item, index) => <Cell key={item.name} fill={chartColors[index % chartColors.length]} />)}</Pie><Tooltip formatter={(value) => money(Number(value))} /></PieChart></ResponsiveContainer><div className="donut-label"><strong>{money(totals.expense)}</strong><span>Tổng chi</span></div></div><div className="chart-legend">{expenseBreakdown.map((item, index) => <div className="legend-row" key={item.name}><span className="legend-dot" style={{ backgroundColor: chartColors[index % chartColors.length] }} /><span className="legend-name">{item.name}</span><strong>{money(item.value)}</strong><small>{totals.expense ? `${Math.round(item.value / totals.expense * 100)}%` : '0%'}</small></div>)}</div></div> : <EmptyState icon={<Coins size={21} />} title="Chưa có khoản chi nào" text="Biểu đồ sẽ hiện ra sau giao dịch đầu tiên." />}
              </div>
              <div className="panel quick-add-panel"><div className="panel-heading"><div><span className="eyebrow">THÊM NHANH</span><h3>Ghi lại một khoản</h3></div><Settings2 size={18} className="muted-icon" /></div><p className="quick-add-copy">Chỉ mất vài giây để giữ dòng tiền luôn rõ ràng.</p><button className="quick-add-option income-option" onClick={() => setTransactionModal({ type: 'income' })}><span><ArrowDownLeft size={18} /></span><div><strong>Thêm khoản thu</strong><small>Lương, thưởng, thu nhập khác</small></div><Plus size={17} /></button><button className="quick-add-option expense-option" onClick={() => setTransactionModal({ type: 'expense' })}><span><ArrowDownRight size={18} /></span><div><strong>Thêm khoản chi</strong><small>Ăn uống, mua sắm, hóa đơn...</small></div><Plus size={17} /></button><div className="savings-note"><Coins size={17} /><span><strong>Tiết kiệm = Thu nhập − Chi tiêu</strong><small>Con số luôn tự cập nhật theo tháng.</small></span></div></div>
            </section>
            <section className="panel transactions-panel all-transactions"><div className="panel-heading"><div><span className="eyebrow">SỔ THU CHI</span><h3>Giao dịch tháng {format(parseISO(`${financeMonth}-01`), 'MM/yyyy')}</h3></div><div className="panel-heading-actions"><button className="button button-soft" onClick={() => setTransactionModal({ type: 'income' })}><Plus size={15} /> Khoản thu</button><button className="button button-primary" onClick={() => setTransactionModal({ type: 'expense' })}><Plus size={15} /> Khoản chi</button></div></div><TransactionTable transactions={selectedTransactions} onEdit={(transaction) => setTransactionModal({ transaction })} onDelete={(transaction) => void deleteTransaction(transaction)} /></section>
          </div>
        )}
      </main>

      {eventModal && <Modal title={eventModal.event ? 'Chỉnh sửa lịch trình' : 'Thêm lịch trình'} onClose={() => setEventModal(null)}>
        <form className="form-grid" onSubmit={(event) => void saveEvent(event)}>
          <label className="field full-field">Tên lịch trình<input autoFocus required maxLength={120} placeholder="Ví dụ: Họp nhóm dự án" value={eventForm.title} onChange={(event) => setEventForm({ ...eventForm, title: event.target.value })} /></label>
          <label className="field">Ngày<input required type="date" value={eventForm.date} onChange={(event) => setEventForm({ ...eventForm, date: event.target.value })} /></label>
          <label className="field">Danh mục<select value={eventForm.category} onChange={(event) => setEventForm({ ...eventForm, category: event.target.value as EventCategory })}>{eventCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="field">Bắt đầu<input required type="time" value={eventForm.start_time} onChange={(event) => setEventForm({ ...eventForm, start_time: event.target.value })} /></label>
          <label className="field">Kết thúc<input required type="time" value={eventForm.end_time} onChange={(event) => setEventForm({ ...eventForm, end_time: event.target.value })} /></label>
          <label className="field">Mức độ ưu tiên<select value={eventForm.priority} onChange={(event) => setEventForm({ ...eventForm, priority: event.target.value as Priority })}>{priorities.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="field full-field">Ghi chú<textarea rows={3} maxLength={500} placeholder="Điều gì bạn muốn ghi nhớ?" value={eventForm.note} onChange={(event) => setEventForm({ ...eventForm, note: event.target.value })} /></label>
          <div className="form-actions"><button type="button" className="button button-quiet" onClick={() => setEventModal(null)}>Hủy</button>{eventModal.event && <button type="button" className="button button-danger" onClick={() => { void deleteEvent(eventModal.event!); setEventModal(null) }}><Trash2 size={15} /> Xóa</button>}<button className="button button-primary" disabled={busy} type="submit">{busy ? 'Đang lưu...' : eventModal.event ? 'Lưu thay đổi' : 'Tạo lịch trình'}</button></div>
        </form>
      </Modal>}

      {transactionModal && <Modal title={transactionModal.transaction ? 'Chỉnh sửa giao dịch' : transactionModal.type === 'income' ? 'Thêm khoản thu' : 'Thêm khoản chi'} onClose={() => setTransactionModal(null)}>
        <form className="form-grid" onSubmit={(event) => void saveTransaction(event)}>
          <label className="field full-field">Số tiền (VND)<input autoFocus required type="number" min="1" step="1" name="amount" placeholder="Ví dụ: 250000" defaultValue={transactionModal.transaction?.amount ?? ''} /></label>
          <label className="field">Danh mục<select name="category" defaultValue={transactionModal.transaction?.category ?? ((transactionModal.type ?? 'expense') === 'income' ? 'Lương' : 'Ăn uống')}>{((transactionModal.transaction?.type ?? transactionModal.type) === 'income' ? incomeCategories : expenseCategories).map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="field">Ngày giao dịch<input required type="date" name="date" defaultValue={transactionModal.transaction?.date ?? today} /></label>
          <label className="field full-field">Ghi chú<input name="note" maxLength={250} placeholder="Ghi chú thêm (không bắt buộc)" defaultValue={transactionModal.transaction?.note ?? ''} /></label>
          <div className="form-actions"><button type="button" className="button button-quiet" onClick={() => setTransactionModal(null)}>Hủy</button>{transactionModal.transaction && <button type="button" className="button button-danger" onClick={() => { void deleteTransaction(transactionModal.transaction!); setTransactionModal(null) }}><Trash2 size={15} /> Xóa</button>}<button className="button button-primary" disabled={busy} type="submit">{busy ? 'Đang lưu...' : 'Lưu giao dịch'}</button></div>
        </form>
      </Modal>}
    </div>
  )
}

function StatCard({ label, value, icon, tone, footnote }: { label: string; value: string; icon: ReactNode; tone: string; footnote: string }) {
  return <article className="stat-card"><div className="stat-card-top"><span className="stat-label">{label}</span><span className={`stat-icon ${tone}`}>{icon}</span></div><strong className="stat-value">{value}</strong><span className="stat-footnote">{footnote}</span></article>
}

function EventListItem({ event, onToggle, onEdit, onDelete }: { event: EventRow; onToggle: () => void; onEdit: () => void; onDelete: () => void }) {
  return <article className={`event-row ${event.is_completed ? 'completed' : ''}`}><button className={`task-check ${event.is_completed ? 'checked' : ''}`} aria-label={event.is_completed ? 'Đánh dấu chưa hoàn thành' : 'Đánh dấu hoàn thành'} onClick={onToggle}>{event.is_completed && <Check size={13} />}</button><div className="event-time">{event.start_time.slice(0, 5)}<span>{event.end_time.slice(0, 5)}</span></div><span className={`event-category-marker ${categoryColors[event.category]}`} /><div className="event-description"><strong>{event.title}</strong><div><span className={`category-label ${categoryColors[event.category]}`}>{event.category}</span><span className={`priority-label priority-${event.priority === 'Cao' ? 'high' : event.priority === 'Thấp' ? 'low' : 'medium'}`}>{event.priority}</span></div>{event.note && <small>{event.note}</small>}</div><div className="event-actions"><button className="icon-button" title="Chỉnh sửa" onClick={onEdit}><Pencil size={14} /></button><button className="icon-button delete-action" title="Xóa" onClick={onDelete}><Trash2 size={14} /></button></div></article>
}

function TransactionTable({ transactions, onEdit, onDelete }: { transactions: TransactionRow[]; onEdit: (transaction: TransactionRow) => void; onDelete: (transaction: TransactionRow) => void }) {
  if (!transactions.length) return <EmptyState icon={<Search size={20} />} title="Chưa có giao dịch trong tháng này" text="Khi bạn thêm khoản thu hoặc chi, chúng sẽ xuất hiện tại đây." />
  return <div className="transaction-table-wrap"><table className="transaction-table"><thead><tr><th>GIAO DỊCH</th><th>NGÀY</th><th>GHI CHÚ</th><th className="amount-heading">SỐ TIỀN</th><th aria-label="Hành động" /></tr></thead><tbody>{transactions.map((transaction) => <tr key={transaction.id}><td><span className={`transaction-type-icon ${transaction.type}`}><span>{transaction.type === 'income' ? <ArrowDownLeft size={16} /> : <ArrowDownRight size={16} />}</span></span><span className="transaction-name"><strong>{transaction.category}</strong><small>{transaction.type === 'income' ? 'Thu nhập' : 'Chi tiêu'}</small></span></td><td>{format(parseISO(transaction.date), 'dd MMM yyyy', { locale: vi })}</td><td className="transaction-note">{transaction.note || '—'}</td><td className={`amount ${transaction.type}`}>{transaction.type === 'income' ? '+' : '−'}{money(Number(transaction.amount))}</td><td><span className="transaction-actions"><button className="icon-button" title="Chỉnh sửa" onClick={() => onEdit(transaction)}><Pencil size={14} /></button><button className="icon-button delete-action" title="Xóa" onClick={() => onDelete(transaction)}><Trash2 size={14} /></button></span></td></tr>)}</tbody></table></div>
}

function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return <div className="empty-state"><span className="empty-icon">{icon}</span><strong>{title}</strong><p>{text}</p>{action}</div>
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-heading"><div className="modal-heading"><h2 id="modal-heading">{title}</h2><button className="icon-button" aria-label="Đóng" onClick={onClose}><X size={18} /></button></div>{children}</section></div>
}

function LoadingScreen({ label }: { label: string }) {
  return <main className="loading-screen"><LoaderCircle size={25} className="spin" /><span>{label}</span></main>
}

function ConfigurationScreen() {
  return <main className="auth-page"><section className="auth-card config-card"><div className="brand-mark"><Cloud size={22} /></div><span className="eyebrow">CẦN CẤU HÌNH SUPABASE</span><h1>Kết nối không gian dữ liệu.</h1><p>Thêm thông tin Supabase vào biến môi trường để bật đăng nhập và đồng bộ dữ liệu.</p><ol className="setup-steps"><li>Tạo dự án Supabase và chạy <code>supabase/migrations/20261216000000_initial_schema.sql</code>.</li><li>Thêm email của bạn vào bảng <code>allowed_users</code> rồi mời tài khoản đó trong Supabase Auth.</li><li>Đặt <code>VITE_SUPABASE_URL</code> và <code>VITE_SUPABASE_ANON_KEY</code> trong <code>.env</code>.</li></ol><div className="config-callout"><CircleHelp size={17} /><span>Không có dữ liệu nhạy cảm nào được lưu vào mã nguồn. Xem <strong>README.md</strong> để biết các bước cấu hình và triển khai.</span></div></section></main>
}

export default App
