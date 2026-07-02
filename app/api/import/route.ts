import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'

export const runtime = 'edge'

interface ImportBody {
  destination: 'leads' | 'klanten'
  assignedTo?: string | null
  records: Record<string, unknown>[]
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Niet ingelogd.' }, { status: 401 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('organization_id')
    .eq('id', user.id)
    .single()

  if (!profile) {
    return NextResponse.json({ error: 'Profiel niet gevonden.' }, { status: 400 })
  }

  const body = (await request.json()) as ImportBody
  const { destination, assignedTo, records } = body
  const organizationId = profile.organization_id
  const admin = createAdminClient()

  const table = destination === 'klanten' ? 'customers' : 'leads'

  // Existing e-mails in the org, to skip duplicates.
  const { data: existing } = await admin
    .from(table)
    .select('email')
    .eq('organization_id', organizationId)

  const seen = new Set(
    (existing ?? [])
      .map((r) => String((r as { email?: string }).email ?? '').toLowerCase())
      .filter(Boolean)
  )

  const toInsert: Record<string, unknown>[] = []
  let overgeslagen = 0

  for (const record of records) {
    const email = String(record.email ?? '').toLowerCase()
    if (email && seen.has(email)) {
      overgeslagen++
      continue
    }
    if (email) seen.add(email)

    const row: Record<string, unknown> = {
      ...record,
      organization_id: organizationId,
    }
    if (destination === 'leads' && assignedTo) {
      row.assigned_to = assignedTo
    }
    toInsert.push(row)
  }

  let ingevoegd = 0
  if (toInsert.length > 0) {
    const { error, count } = await admin
      .from(table)
      .insert(toInsert, { count: 'exact' })
    if (error) {
      return NextResponse.json({ error: 'Importeren is mislukt.' }, { status: 500 })
    }
    ingevoegd = count ?? toInsert.length
  }

  // Audit log for the batch.
  await admin.from('activities').insert({
    organization_id: organizationId,
    user_id: user.id,
    action: 'batch_geimporteerd',
    entity_type: destination === 'klanten' ? 'customer' : 'lead',
    entity_id: user.id,
    entity_name: null,
    metadata: { ingevoegd, overgeslagen },
  })

  return NextResponse.json({ ingevoegd, overgeslagen })
}
