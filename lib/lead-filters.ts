import type { Classification, Lead, LeadStage } from '@/lib/types'

export interface LeadFilters {
  search: string
  stage: LeadStage | 'all'
  classification: Classification | 'onbekend' | 'all'
  status: string | 'all'
  industry: string | 'all'
  assignedTo: string | 'all'
}

export const DEFAULT_FILTERS: LeadFilters = {
  search: '',
  stage: 'all',
  classification: 'all',
  status: 'all',
  industry: 'all',
  assignedTo: 'all',
}

export function filterLeads(leads: Lead[], filters: LeadFilters): Lead[] {
  const search = filters.search.trim().toLowerCase()
  return leads.filter((lead) => {
    if (search) {
      const haystack = [lead.company, lead.name, lead.location, lead.email, lead.phone]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(search)) return false
    }
    if (filters.stage !== 'all' && lead.stage !== filters.stage) return false
    if (filters.classification === 'onbekend' && lead.classification) return false
    if (
      filters.classification !== 'all' &&
      filters.classification !== 'onbekend' &&
      lead.classification !== filters.classification
    ) {
      return false
    }
    if (filters.status !== 'all' && lead.contact_status !== filters.status) return false
    if (filters.industry !== 'all' && lead.industry !== filters.industry) return false
    if (filters.assignedTo !== 'all') {
      if (filters.assignedTo === 'none' && lead.assigned_to) return false
      if (filters.assignedTo !== 'none' && lead.assigned_to !== filters.assignedTo)
        return false
    }
    return true
  })
}

export function countActiveFilters(filters: LeadFilters): number {
  let count = 0
  if (filters.search.trim()) count++
  if (filters.stage !== 'all') count++
  if (filters.classification !== 'all') count++
  if (filters.status !== 'all') count++
  if (filters.industry !== 'all') count++
  if (filters.assignedTo !== 'all') count++
  return count
}
