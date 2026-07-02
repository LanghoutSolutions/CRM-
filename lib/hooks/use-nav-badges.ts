'use client'

import { useMemo } from 'react'
import { useLeads, useAgendaItems } from '@/lib/queries'

/**
 * Derives the sidebar badge counts: number of open (not won/lost) leads and the
 * number of overdue, uncompleted agenda items.
 */
export function useNavBadges() {
  const { data: leads } = useLeads()
  const { data: agenda } = useAgendaItems()

  return useMemo(() => {
    const openLeads = (leads ?? []).filter(
      (lead) => lead.stage !== 'won' && lead.stage !== 'lost'
    ).length

    const now = Date.now()
    const overdueAgenda = (agenda ?? []).filter(
      (item) => !item.completed_at && new Date(item.planned_at).getTime() < now
    ).length

    return { openLeads, overdueAgenda }
  }, [leads, agenda])
}
