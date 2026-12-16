import { supabase } from '../lib/supabase'
import type { AuthUser } from '../types'

function requireSupabase() {
  if (!supabase) throw new Error('Supabase chưa được cấu hình.')
  return supabase
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const { data, error } = await requireSupabase().auth.getSession()
  if (error) throw error
  const user = data.session?.user
  return user ? { id: user.id, email: user.email } : null
}

export function subscribeToAuthChanges(onChange: (user: AuthUser | null) => void) {
  const { data: { subscription } } = requireSupabase().auth.onAuthStateChange((_event, session) => {
    const user = session?.user
    onChange(user ? { id: user.id, email: user.email } : null)
  })
  return () => subscription.unsubscribe()
}

export async function signInWithPassword(email: string, password: string) {
  const { error } = await requireSupabase().auth.signInWithPassword({ email, password })
  if (error) throw error
}

export async function signOutUser() {
  const { error } = await requireSupabase().auth.signOut()
  if (error) throw error
}
