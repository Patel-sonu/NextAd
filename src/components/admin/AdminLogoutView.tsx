'use client'

import { useEffect } from 'react'
import { LoaderCircle } from 'lucide-react'

export default function AdminLogoutView() {
  useEffect(() => {
    void fetch('/api/admin/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
    }).finally(() => {
      window.location.assign('/admin/login')
    })
  }, [])

  return (
    <main className="na-auth-shell">
      <section className="na-auth-card" style={{ textAlign: 'center' }}>
        <LoaderCircle
          className="na-admin-spinner"
          size={24}
          style={{ margin: '0 auto 14px' }}
        />
        <h1>Signing out...</h1>
        <p className="na-auth-subtitle">
          Ending your current session. You will be redirected shortly.
        </p>
      </section>
    </main>
  )
}
