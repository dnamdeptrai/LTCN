import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { getCurrentUser, getSessionExpiresAt, signOutUser, subscribeToAuthChanges } from '../services/authService'
import type { AuthUser } from '../types'
import { errorMessage } from '../utils/errorMessage'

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
        if (active) setError(errorMessage(authError, 'Không thể kiểm tra phiên đăng nhập.'))
      })
      .finally(() => {
        if (active) setIsReady(true)
      })
    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!user) return
    const expiresAt = getSessionExpiresAt() ?? 0
    if (expiresAt === 0) return

    let timeout = 0
    function checkExpiration() {
      const remaining = expiresAt - Date.now()
      if (remaining <= 0) {
        void signOutUser().catch((signOutError: unknown) => {
          setError(errorMessage(signOutError, 'Không thể kết thúc phiên đăng nhập.'))
        })
        return
      }
      timeout = window.setTimeout(checkExpiration, Math.min(remaining, 2_000_000_000))
    }

    checkExpiration()
    return () => window.clearTimeout(timeout)
  }, [user])

  return { user, isReady, error }
}
