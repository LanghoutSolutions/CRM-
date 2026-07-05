import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createAdminClient } from '@/utils/supabase/admin'

export const runtime = 'edge'

// Constant-time string comparison to avoid leaking the key via timing.
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let mismatch = 0
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return mismatch === 0
}

const bodySchema = z.object({
  company: z.string().min(1, 'company is verplicht'),
  name: z.string().optional(),
  location: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('email is ongeldig').optional().or(z.literal('')),
  has_website: z.boolean().optional(),
  industry: z.string().optional(),
  stage: z
    .enum(['new', 'contacted', 'qualified', 'proposal', 'won', 'lost'])
    .optional(),
  contact_status: z.string().optional(),
  classification: z.enum(['A', 'B', 'C']).optional(),
  value: z.coerce.number().min(0).optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
  assigned_to_email: z.string().email('assigned_to_email is ongeldig').optional(),
})

export async function POST(request: Request) {
  // 1) Validate the API key.
  const expected = process.env.EXTERNAL_API_KEY
  if (!expected) {
    return NextResponse.json(
      { error: 'API is niet geconfigureerd (EXTERNAL_API_KEY ontbreekt).' },
      { status: 500 }
    )
  }
  const provided = request.headers.get('x-api-key') ?? ''
  if (!safeEqual(provided, expected)) {
    return NextResponse.json({ error: 'Ongeldige API-sleutel.' }, { status: 401 })
  }

  // 2) Parse and validate the body.
  let json: unknown
  try {
    json = await request.json()
  } catch {
    return NextResponse.json({ error: 'Ongeldige JSON.' }, { status: 400 })
  }

  const parsed = bodySchema.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validatie mislukt.',
        details: parsed.error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        })),
      },
      { status: 400 }
    )
  }
  const input = parsed.data
  const admin = createAdminClient()

  // 3) Resolve the assignee (and organisation) from the e-mail, if given.
  let assignedTo: string | null = null
  let organizationId: string | null = null

  if (input.assigned_to_email) {
    const { data: profile } = await admin
      .from('profiles')
      .select('id, organization_id')
      .eq('email', input.assigned_to_email)
      .maybeSingle()
    if (!profile) {
      return NextResponse.json(
        {
          error: `Geen teamlid gevonden met e-mailadres ${input.assigned_to_email}.`,
        },
        { status: 400 }
      )
    }
    assignedTo = profile.id
    organizationId = profile.organization_id
  }

  // 4) Fall back to the (oldest) organisation when no assignee was given.
  if (!organizationId) {
    const { data: org } = await admin
      .from('organizations')
      .select('id')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle()
    if (!org) {
      return NextResponse.json(
        { error: 'Geen organisatie gevonden om de lead aan te koppelen.' },
        { status: 500 }
      )
    }
    organizationId = org.id
  }

  // 5) Insert the lead via the admin client (bypasses RLS).
  const { data: lead, error } = await admin
    .from('leads')
    .insert({
      organization_id: organizationId,
      company: input.company,
      name: input.name ?? null,
      location: input.location ?? null,
      phone: input.phone ?? null,
      email: input.email || null,
      has_website: input.has_website ?? false,
      industry: input.industry ?? null,
      stage: input.stage ?? 'new',
      contact_status: input.contact_status ?? null,
      classification: input.classification ?? null,
      value: input.value ?? 0,
      source: input.source ?? 'external_api',
      notes: input.notes ?? null,
      assigned_to: assignedTo,
    })
    .select('*')
    .single()

  if (error || !lead) {
    return NextResponse.json(
      { error: 'Lead aanmaken is mislukt.', detail: error?.message ?? null },
      { status: 500 }
    )
  }

  // 6) Record an activity entry (no user_id — this came in via the API).
  await admin.from('activities').insert({
    organization_id: organizationId,
    user_id: null,
    action: 'lead_aangemaakt',
    entity_type: 'lead',
    entity_id: lead.id,
    entity_name: lead.company,
    metadata: { via: 'external_api' },
  })

  return NextResponse.json({ ok: true, lead }, { status: 201 })
}
