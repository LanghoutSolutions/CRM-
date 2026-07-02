'use client'

import * as React from 'react'
import type { Organization, Profile } from '@/lib/types'

interface SessionValue {
  profile: Profile
  organization: Organization
  /** All profiles in the organisation (the team). */
  team: Profile[]
}

const SessionContext = React.createContext<SessionValue | null>(null)

export function SessionProvider({
  value,
  children,
}: {
  value: SessionValue
  children: React.ReactNode
}) {
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession(): SessionValue {
  const ctx = React.useContext(SessionContext)
  if (!ctx) {
    throw new Error('useSession moet binnen een SessionProvider gebruikt worden')
  }
  return ctx
}
