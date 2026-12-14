'use client'

import { useEffect, useState } from 'react'

type NavigatorWithConnection = Navigator & {
  connection?: {
    saveData?: boolean
  }
}

/**
 * Defers heavy ambient visuals until desktop viewport, non-reduced motion,
 * non-Save-Data, optional intersection activation, and browser idle time.
 */
export function useHeavyVisuals({
  requireIdle = true,
  active = true,
}: {
  requireIdle?: boolean
  active?: boolean
} = {}): boolean {
  const [allowed, setAllowed] = useState(false)
  const [idleReady, setIdleReady] = useState(!requireIdle)

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 1024px)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const evaluate = () => {
      const saveData = Boolean(
        (navigator as NavigatorWithConnection).connection?.saveData,
      )
      setAllowed(desktopQuery.matches && !motionQuery.matches && !saveData)
    }

    evaluate()
    desktopQuery.addEventListener('change', evaluate)
    motionQuery.addEventListener('change', evaluate)

    return () => {
      desktopQuery.removeEventListener('change', evaluate)
      motionQuery.removeEventListener('change', evaluate)
    }
  }, [])

  useEffect(() => {
    if (!requireIdle || !allowed || !active || idleReady) return

    const win = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number },
      ) => number
      cancelIdleCallback?: (id: number) => void
    }

    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(() => setIdleReady(true), {
        timeout: 1200,
      })
      return () => {
        win.cancelIdleCallback?.(id)
      }
    }

    const timer = window.setTimeout(() => setIdleReady(true), 250)
    return () => window.clearTimeout(timer)
  }, [requireIdle, allowed, active, idleReady])

  return allowed && active && idleReady
}
