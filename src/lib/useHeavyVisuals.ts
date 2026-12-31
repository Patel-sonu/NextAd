'use client'

import { useEffect, useState } from 'react'

type NavigatorWithConnection = Navigator & {
  connection?: {
    saveData?: boolean
  }
}

/**
 * Defers heavy ambient WebGL/canvas visuals until desktop viewport,
 * non-reduced motion, non-Save-Data, intersection visibility, AND
 * user interaction (or generous idle timeout) so LCP and TBT stay fast.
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

    let done = false
    const activate = () => {
      if (done) return
      done = true
      cleanup()
      setIdleReady(true)
    }

    const win = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number },
      ) => number
      cancelIdleCallback?: (id: number) => void
    }

    let idleId: number | undefined
    const timer = window.setTimeout(() => {
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(activate, { timeout: 2000 })
      } else {
        activate()
      }
    }, 3200)

    const interactionEvents = ['pointermove', 'scroll', 'keydown', 'touchstart'] as const
    for (const evt of interactionEvents) {
      window.addEventListener(evt, activate, { passive: true, once: true })
    }

    const cleanup = () => {
      window.clearTimeout(timer)
      if (idleId !== undefined) {
        win.cancelIdleCallback?.(idleId)
      }
      for (const evt of interactionEvents) {
        window.removeEventListener(evt, activate)
      }
    }

    return cleanup
  }, [requireIdle, allowed, active, idleReady])

  return allowed && active && idleReady
}
