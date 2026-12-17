import Link from 'next/link'
import { ShieldAlert } from 'lucide-react'

export default function AdminUnauthorizedView() {
  return (
    <main className="na-auth-shell">
      <section className="na-auth-card" aria-labelledby="na-unauth-title">
        <div className="na-auth-unauth-icon">
          <ShieldAlert size={24} aria-hidden="true" />
        </div>
        <p className="na-admin-eyebrow">403 UNAUTHORIZED</p>
        <h1 id="na-unauth-title">Access Denied</h1>
        <p className="na-auth-subtitle">
          You do not have permission to view this page. Please sign in with an authorized account.
        </p>
        <div className="na-auth-actions">
          <Link
            href="/admin/login"
            className="na-admin-button na-admin-button-primary"
          >
            Sign in
          </Link>
          <Link href="/" className="na-admin-button na-admin-button-secondary">
            Go to Website
          </Link>
        </div>
      </section>
    </main>
  )
}
