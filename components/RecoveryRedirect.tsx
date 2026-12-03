'use client'

/**
 * If a password-reset link lands anywhere other than /reset-password (Supabase
 * falls back to the Site URL when a redirect isn't on its allow list), forward
 * it there with its tokens so the person can still set a new password.
 */
import { useEffect } from 'react'

export default function RecoveryRedirect() {
  useEffect(() => {
    const { hash, pathname } = window.location
    if (pathname !== '/reset-password' && hash.includes('type=recovery') && hash.includes('access_token=')) {
      window.location.replace('/reset-password' + hash)
    }
  }, [])
  return null
}
