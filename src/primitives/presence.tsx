import * as React from 'react'

export interface PresenceProps {
  present: boolean
  exitDuration?: number
  children: React.ReactNode | ((props: { present: boolean }) => React.ReactNode)
}

/**
 * Headless Presence primitive to support animated unmounting transitions.
 * Keeps elements in DOM while animations run.
 */
export const Presence: React.FC<PresenceProps> = ({ present, exitDuration = 200, children }) => {
  const [mounted, setMounted] = React.useState(present)

  React.useEffect(() => {
    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (present || reduce || exitDuration === 0) {
      setMounted(present)
      return
    }
    const timer = setTimeout(() => setMounted(false), exitDuration)
    return () => clearTimeout(timer)
  }, [present, exitDuration])

  if (!mounted) return null

  if (typeof children === 'function') {
    return <>{children({ present })}</>
  }

  return <>{children}</>
}
Presence.displayName = 'Presence'

