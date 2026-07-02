'use client'

import { useEffect, useState } from 'react'

/**
 * Returns true when the given media query matches. SSR-safe: starts false and
 * resolves after mount so server and client markup agree.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const media = window.matchMedia(query)
    setMatches(media.matches)
    const listener = (event: MediaQueryListEvent) => setMatches(event.matches)
    media.addEventListener('change', listener)
    return () => media.removeEventListener('change', listener)
  }, [query])

  return matches
}

/** True below the 768px tablet breakpoint. */
export function useIsMobile(): boolean {
  return useMediaQuery('(max-width: 767px)')
}
