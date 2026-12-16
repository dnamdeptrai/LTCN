import { useState, type ReactNode } from 'react'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import {
  CalendarDays,
  CircleHelp,
  Cloud,
  LayoutDashboard,
  LogOut,
  Menu,
  Wallet,
  X,
} from 'lucide-react'
import { initialDate } from '../constants'
import type { Section } from '../types'

type Props = {
  section: Section
  onSectionChange: (section: Section) => void
  userName: string
  email?: string
  todayEventCount: number
  error: string
  onClearError: () => void
  onSignOut: () => void
  children: ReactNode
}

export function AppShell({
  section,
  onSectionChange,
  userName,
  email,
  todayEventCount,
  error,
  onClearError,
  onSignOut,
  children,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const title = section === 'finance' ? 'Thu chi' : section === 'calendar' ? 'Lịch trình' : 'Tổng quan'

  function navigate(nextSection: Section) {
    onSectionChange(nextSection)
    setMenuOpen(false)
  }

  return (
    <div className="app-shell">
      {menuOpen && <button className="mobile-backdrop" aria-label="Đóng menu" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); navigate('overview') }}>
          <span className="brand-mark"><CalendarDays size={21} /></span>
          <span><strong>Thảnh Thơi</strong><small>PERSONAL SPACE</small></span>
        </a>
        <div className="sidebar-label">KHÔNG GIAN</div>
        <nav className="main-nav" aria-label="Điều hướng chính">
          <button className={section === 'overview' ? 'nav-item active' : 'nav-item'} onClick={() => navigate('overview')}><LayoutDashboard size={18} /> Tổng quan</button>
          <button className={section === 'calendar' ? 'nav-item active' : 'nav-item'} onClick={() => navigate('calendar')}><CalendarDays size={18} /> Lịch trình <span className="nav-count">{todayEventCount}</span></button>
          <button className={section === 'finance' ? 'nav-item active' : 'nav-item'} onClick={() => navigate('finance')}><Wallet size={18} /> Thu chi</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><span className="privacy-icon"><Cloud size={17} /></span><strong>Đã đồng bộ</strong><span>Dữ liệu riêng tư trên Supabase</span></div>
          <button className="profile-button" onClick={onSignOut}>
            <span className="avatar">{userName.slice(0, 1).toUpperCase()}</span>
            <span className="profile-copy"><strong>{userName}</strong><small>{email}</small></span>
            <LogOut size={16} className="logout-icon" />
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-heading">
            <button className="mobile-menu-button icon-button" aria-label="Mở menu" onClick={() => setMenuOpen(true)}><Menu size={19} /></button>
            <div><span className="breadcrumb">Không gian của bạn <span>/</span> {title}</span><h1>{title}</h1></div>
          </div>
          <div className="topbar-actions"><span className="today-label"><span className="online-dot" /> {format(initialDate, 'EEEE, dd MMMM', { locale: vi })}</span></div>
        </header>
        {error && (
          <div className="error-banner" role="alert">
            <CircleHelp size={17} />
            <span>{error}</span>
            <button className="icon-button" aria-label="Đóng thông báo" onClick={onClearError}><X size={16} /></button>
          </div>
        )}
        {children}
      </main>
    </div>
  )
}
