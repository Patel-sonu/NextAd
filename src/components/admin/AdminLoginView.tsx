'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { AlertCircle, ArrowLeft, Eye, EyeOff, LoaderCircle, LogIn } from 'lucide-react'

export default function AdminLoginView() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/admin/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = (await response.json().catch(() => null)) as {
        error?: string
      } | null

      if (!response.ok) {
        throw new Error(data?.error ?? 'Invalid email or password.')
      }

      window.location.assign('/admin')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password.')
      setLoading(false)
    }
  }

  return (
    <main className="na-auth-shell">
      <section className="na-auth-card" aria-labelledby="na-login-title">
        <div className="na-auth-brand">
          <Image
            src="/images/nextad-logo-wordmark.png"
            alt="NextAd — Grow Beyond Limits."
            width={1200}
            height={418}
            priority
            className="na-auth-logo-img"
          />
          <small>CONTENT STUDIO</small>
        </div>

        <h1 id="na-login-title">Sign in</h1>
        <p className="na-auth-subtitle">
          Enter your email and password to access your account.
        </p>

        <form className="na-auth-form" onSubmit={handleSubmit}>
          <label className="na-admin-field">
            <span>Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </label>

          <label className="na-admin-field">
            <span>Password</span>
            <div className="na-auth-password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
              <button
                type="button"
                className="na-auth-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                disabled={loading}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          {error && (
            <div className="na-auth-error" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="na-admin-button na-admin-button-primary na-auth-submit"
            disabled={loading}
          >
            {loading ? (
              <LoaderCircle className="na-admin-spinner" size={16} />
            ) : (
              <LogIn size={16} aria-hidden="true" />
            )}
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="na-auth-footer">
          <Link href="/" className="na-auth-back-link">
            <ArrowLeft size={14} aria-hidden="true" />
            Back to website
          </Link>
        </div>
      </section>
    </main>
  )
}
