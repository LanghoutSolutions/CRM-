import {
  isThisMonth,
  isThisYear,
  isThisWeek,
  startOfQuarter,
  endOfQuarter,
} from 'date-fns'
import type { Lead } from '@/lib/types'

export type ReportPeriod = 'week' | 'month' | 'quarter' | 'year' | 'all'

export const PERIOD_LABELS: Record<ReportPeriod, string> = {
  week: 'Deze week',
  month: 'Deze maand',
  quarter: 'Dit kwartaal',
  year: 'Dit jaar',
  all: 'Alles',
}

export const PERIOD_ORDER: ReportPeriod[] = ['week', 'month', 'quarter', 'year', 'all']

export function filterLeadsByPeriod(leads: Lead[], period: ReportPeriod): Lead[] {
  if (period === 'all') return leads
  const now = new Date()
  const quarterStart = startOfQuarter(now)
  const quarterEnd = endOfQuarter(now)

  return leads.filter((lead) => {
    const created = new Date(lead.created_at)
    switch (period) {
      case 'week':
        return isThisWeek(created, { weekStartsOn: 1 })
      case 'month':
        return isThisMonth(created)
      case 'quarter':
        return created >= quarterStart && created <= quarterEnd
      case 'year':
        return isThisYear(created)
    }
  })
}
