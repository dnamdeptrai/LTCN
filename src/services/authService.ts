import { supabase } from '../lib/supabase'
import type { AuthUser } from '../types'

const sessionStartKey = 'thanh-thoi-session-started-at'
const maxSessionAge = 30 * 24 * 60 * 60 * 1000

function requireSupabase() {
  if (!supabase) throw new Error('Supabase chưa được cấu hình.')
  return supabase
}

function markSessionStarted() {
  localStorage.setItem(sessionStartKey, String(Date.now()))
}

function clearSessionStart() {
  localStorage.removeItem(sessionStartKey)
}

export function getSessionExpiresAt() {
  const startedAt = Number(localStorage.getItem(sessionStartKey))
  return Number.isFinite(startedAt) && startedAt > 0 ? startedAt + maxSessionAge : null
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const { data, error } = await requireSupabase().auth.getSession()
  if (error) throw error
  const session = data.session
  if (!session) {
    clearSessionStart()
    return null
  }

  let expiresAt = getSessionExpiresAt()
  if (!expiresAt) {
    markSessionStarted()
    expiresAt = getSessionExpiresAt()
  }
  if (expiresAt && Date.now() >= expiresAt) {
    await signOutUser()
    return null
  }

  const user = session.user
  return user ? { id: user.id, email: user.email } : null
}

export function subscribeToAuthChanges(onChange: (user: AuthUser | null) => void) {
  const { data: { subscription } } = requireSupabase().auth.onAuthStateChange((event, session) => {
    if (event === 'INITIAL_SESSION') return
    if (event === 'SIGNED_IN') markSessionStarted()
    if (event === 'SIGNED_OUT') clearSessionStart()
    const user = session?.user
    onChange(user ? { id: user.id, email: user.email } : null)
  })
  return () => subscription.unsubscribe()
}

export async function signInWithPassword(email: string, password: string) {
  const { error } = await requireSupabase().auth.signInWithPassword({ email, password })
  if (error) throw error
  markSessionStarted()
}

export async function signOutUser() {
  const { error } = await requireSupabase().auth.signOut()
  if (error) throw error
  clearSessionStart()
}
