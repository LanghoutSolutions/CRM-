import type { SupabaseClient } from '@supabase/supabase-js'

export type ActivityAction =
  | 'lead_aangemaakt'
  | 'lead_bijgewerkt'
  | 'fase_gewijzigd'
  | 'lead_verloren'
  | 'lead_verwijderd'
  | 'klant_aangemaakt'
  | 'klant_bijgewerkt'
  | 'klant_verwijderd'
  | 'agenda_aangemaakt'
  | 'agenda_afgerond'
  | 'agenda_verwijderd'
  | 'batch_geimporteerd'

interface LogActivityInput {
  action: ActivityAction
  entityType: 'lead' | 'customer' | 'agenda_item'
  entityId: string
  entityName?: string
  metadata?: Record<string, unknown>
}

/**
 * Records an audit-log entry. Non-blocking by design: failures are logged to the
 * console but never surfaced to the user, so a logging hiccup can't break a save.
 */
export async function logActivity(
  supabase: SupabaseClient,
  input: LogActivityInput
): Promise<void> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { data: profile } = await supabase
      .from('profiles')
      .select('organization_id')
      .eq('id', user.id)
      .single()

    if (!profile) return

    await supabase.from('activities').insert({
      organization_id: profile.organization_id,
      user_id: user.id,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId,
      entity_name: input.entityName ?? null,
      metadata: input.metadata ?? null,
    })
  } catch (error) {
    console.error('logActivity mislukt', error)
  }
}
