export type LeadStage = 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost'
export type Classification = 'A' | 'B' | 'C'
export type AgendaType = 'bellen' | 'email' | 'bezoek' | 'vergadering' | 'overig'
export type UserRole = 'owner' | 'member'
export type OrgPlan = 'free' | 'pro'
export type LossReason =
  | 'te_duur'
  | 'concurrent'
  | 'geen_interesse'
  | 'geen_reactie'
  | 'verkeerd_moment'
  | 'geen_budget'
  | 'anders'

export interface Lead {
  id: string
  organization_id: string
  company: string
  name?: string
  location?: string
  phone?: string
  email?: string
  has_website: boolean
  industry?: string
  stage: LeadStage
  contact_status?: string
  classification?: Classification
  loss_reason?: LossReason
  assigned_to?: string
  value: number
  source?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface Customer {
  id: string
  organization_id: string
  name: string
  company?: string
  location?: string
  email?: string
  phone?: string
  address?: string
  customer_since?: string
  notes?: string
  created_at: string
}

export interface AgendaItem {
  id: string
  organization_id: string
  lead_id?: string
  assigned_to?: string
  created_by?: string
  type: AgendaType
  planned_at: string
  notes?: string
  completed_at?: string
  created_at: string
  lead?: { id: string; company: string }
  assignee?: { id: string; name: string }
}

export interface Organization {
  id: string
  name: string
  slug: string
  plan: OrgPlan
  created_at: string
}

export interface Profile {
  id: string
  organization_id: string
  name: string
  email: string
  role: UserRole
  approved: boolean
  created_at: string
}

export interface Activity {
  id: string
  organization_id: string
  user_id?: string
  action: string
  entity_type: 'lead' | 'customer' | 'agenda_item'
  entity_id: string
  entity_name?: string
  metadata?: Record<string, unknown>
  created_at: string
  user?: { id: string; name: string }
}

export interface Invitation {
  id: string
  organization_id: string
  email: string
  token: string
  invited_by?: string
  accepted_at?: string
  expires_at: string
  created_at: string
}
