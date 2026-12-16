import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { getCurrentUser, subscribeToAuthChanges } from '../services/authService'
import type { AuthUser } from '../types'

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isReady, setIsReady] = useState(!supabase)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabase) return
    let active = true
    const unsubscribe = subscribeToAuthChanges(setUser)
    void getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch((authError: unknown) => {
        if (active) setError(authError instanceof Error ? authError.message : 'Không thể kiểm tra phiên đăng nhập.')
      })
      .finally(() => {
        if (active) setIsReady(true)
      })
    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  return { user, isReady, error }
}
