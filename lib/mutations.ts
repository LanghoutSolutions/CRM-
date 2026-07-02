import { createClient } from '@/utils/supabase/client'
import { logActivity } from '@/lib/log-activity'
import { STAGE_LABELS } from '@/lib/constants'
import type {
  AgendaItem,
  Customer,
  Lead,
  LeadStage,
  LossReason,
} from '@/lib/types'

type LeadInput = Partial<Omit<Lead, 'id' | 'organization_id' | 'created_at' | 'updated_at'>>

export async function createLead(
  organizationId: string,
  input: LeadInput & { company: string }
): Promise<Lead> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('leads')
    .insert({ ...input, organization_id: organizationId })
    .select('*')
    .single()
  if (error) throw error
  const lead = data as Lead
  await logActivity(supabase, {
    action: 'lead_aangemaakt',
    entityType: 'lead',
    entityId: lead.id,
    entityName: lead.company,
  })
  return lead
}

export async function updateLead(
  existing: Lead,
  input: LeadInput
): Promise<Lead> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('leads')
    .update(input)
    .eq('id', existing.id)
    .select('*')
    .single()
  if (error) throw error
  const lead = data as Lead

  // Emit a specific activity when the pipeline stage changed.
  if (input.stage && input.stage !== existing.stage) {
    if (input.stage === 'lost') {
      await logActivity(supabase, {
        action: 'lead_verloren',
        entityType: 'lead',
        entityId: lead.id,
        entityName: lead.company,
        metadata: { reden: input.loss_reason ?? null },
      })
    } else {
      await logActivity(supabase, {
        action: 'fase_gewijzigd',
        entityType: 'lead',
        entityId: lead.id,
        entityName: lead.company,
        metadata: {
          van: STAGE_LABELS[existing.stage],
          naar: STAGE_LABELS[input.stage],
        },
      })
    }
  } else {
    await logActivity(supabase, {
      action: 'lead_bijgewerkt',
      entityType: 'lead',
      entityId: lead.id,
      entityName: lead.company,
    })
  }
  return lead
}

export async function changeLeadStage(
  lead: Lead,
  stage: LeadStage,
  lossReason?: LossReason
): Promise<Lead> {
  return updateLead(lead, {
    stage,
    loss_reason: stage === 'lost' ? lossReason : undefined,
  })
}

export async function deleteLead(lead: Lead): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('leads').delete().eq('id', lead.id)
  if (error) throw error
  await logActivity(supabase, {
    action: 'lead_verwijderd',
    entityType: 'lead',
    entityId: lead.id,
    entityName: lead.company,
  })
}

/** Bulk-patch a set of leads (classification, stage, assignment). */
export async function bulkUpdateLeads(
  leads: Lead[],
  patch: {
    classification?: Lead['classification']
    stage?: LeadStage
    assigned_to?: string | null
    loss_reason?: LossReason
  }
): Promise<void> {
  const supabase = createClient()
  const ids = leads.map((l) => l.id)
  const update: Record<string, unknown> = {}
  if (patch.classification !== undefined) update.classification = patch.classification
  if (patch.stage !== undefined) update.stage = patch.stage
  if (patch.assigned_to !== undefined) update.assigned_to = patch.assigned_to
  if (patch.stage === 'lost') update.loss_reason = patch.loss_reason ?? 'anders'

  const { error } = await supabase.from('leads').update(update).in('id', ids)
  if (error) throw error

  // Log per-lead so the activity feed and reports stay meaningful.
  for (const lead of leads) {
    if (patch.stage && patch.stage !== lead.stage) {
      if (patch.stage === 'lost') {
        await logActivity(supabase, {
          action: 'lead_verloren',
          entityType: 'lead',
          entityId: lead.id,
          entityName: lead.company,
          metadata: { reden: patch.loss_reason ?? 'anders' },
        })
      } else {
        await logActivity(supabase, {
          action: 'fase_gewijzigd',
          entityType: 'lead',
          entityId: lead.id,
          entityName: lead.company,
          metadata: { van: STAGE_LABELS[lead.stage], naar: STAGE_LABELS[patch.stage] },
        })
      }
    } else {
      await logActivity(supabase, {
        action: 'lead_bijgewerkt',
        entityType: 'lead',
        entityId: lead.id,
        entityName: lead.company,
      })
    }
  }
}

export async function bulkDeleteLeads(leads: Lead[]): Promise<void> {
  const supabase = createClient()
  const ids = leads.map((l) => l.id)
  const { error } = await supabase.from('leads').delete().in('id', ids)
  if (error) throw error
  for (const lead of leads) {
    await logActivity(supabase, {
      action: 'lead_verwijderd',
      entityType: 'lead',
      entityId: lead.id,
      entityName: lead.company,
    })
  }
}

// ---- Customers ----

type CustomerInput = Partial<Omit<Customer, 'id' | 'organization_id' | 'created_at'>>

export async function createCustomer(
  organizationId: string,
  input: CustomerInput & { name: string }
): Promise<Customer> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('customers')
    .insert({ ...input, organization_id: organizationId })
    .select('*')
    .single()
  if (error) throw error
  const customer = data as Customer
  await logActivity(supabase, {
    action: 'klant_aangemaakt',
    entityType: 'customer',
    entityId: customer.id,
    entityName: customer.name,
  })
  return customer
}

export async function updateCustomer(
  id: string,
  input: CustomerInput
): Promise<Customer> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('customers')
    .update(input)
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw error
  const customer = data as Customer
  await logActivity(supabase, {
    action: 'klant_bijgewerkt',
    entityType: 'customer',
    entityId: customer.id,
    entityName: customer.name,
  })
  return customer
}

export async function deleteCustomer(customer: Customer): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('customers').delete().eq('id', customer.id)
  if (error) throw error
  await logActivity(supabase, {
    action: 'klant_verwijderd',
    entityType: 'customer',
    entityId: customer.id,
    entityName: customer.name,
  })
}

// ---- Agenda ----

type AgendaInput = {
  type: AgendaItem['type']
  planned_at: string
  lead_id?: string | null
  assigned_to?: string | null
  notes?: string | null
}

export async function createAgendaItem(
  organizationId: string,
  createdBy: string,
  input: AgendaInput,
  leadName?: string
): Promise<void> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('agenda_items')
    .insert({ ...input, organization_id: organizationId, created_by: createdBy })
    .select('id')
    .single()
  if (error) throw error
  await logActivity(supabase, {
    action: 'agenda_aangemaakt',
    entityType: 'agenda_item',
    entityId: data.id,
    entityName: leadName,
  })
}

export async function completeAgendaItem(item: AgendaItem): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase
    .from('agenda_items')
    .update({ completed_at: new Date().toISOString() })
    .eq('id', item.id)
  if (error) throw error
  await logActivity(supabase, {
    action: 'agenda_afgerond',
    entityType: 'agenda_item',
    entityId: item.id,
    entityName: item.lead?.company,
  })
}

export async function deleteAgendaItem(item: AgendaItem): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('agenda_items').delete().eq('id', item.id)
  if (error) throw error
  await logActivity(supabase, {
    action: 'agenda_verwijderd',
    entityType: 'agenda_item',
    entityId: item.id,
    entityName: item.lead?.company,
  })
}
