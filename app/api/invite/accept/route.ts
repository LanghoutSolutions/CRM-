import { NextResponse } from 'next/server'
import { createAdminClient } from '@/utils/supabase/admin'

export const runtime = 'edge'

interface AcceptBody {
  token?: string
  name?: string
  password?: string
}

export async function POST(request: Request) {
  const { token, name, password } = (await request.json()) as AcceptBody

  if (!token || !name || !password) {
    return NextResponse.json({ error: 'Ontbrekende gegevens.' }, { status: 400 })
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: 'Wachtwoord moet minimaal 8 tekens bevatten.' },
      { status: 400 }
    )
  }

  const admin = createAdminClient()

  const { data: invitation } = await admin
    .from('invitations')
    .select('*')
    .eq('token', token)
    .maybeSingle()

  if (!invitation) {
    return NextResponse.json({ error: 'Uitnodiging niet gevonden.' }, { status: 404 })
  }
  if (invitation.accepted_at) {
    return NextResponse.json({ error: 'Deze uitnodiging is al gebruikt.' }, { status: 400 })
  }
  if (new Date(invitation.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: 'Deze uitnodiging is verlopen.' }, { status: 400 })
  }

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: invitation.email,
    password,
    email_confirm: true,
    user_metadata: { name },
  })

  if (createError || !created.user) {
    const message = createError?.message?.includes('already')
      ? 'Er bestaat al een account met dit e-mailadres.'
      : 'Account aanmaken is mislukt.'
    return NextResponse.json({ error: message }, { status: 400 })
  }

  const { error: profileError } = await admin.from('profiles').insert({
    id: created.user.id,
    organization_id: invitation.organization_id,
    name,
    email: invitation.email,
    role: 'member',
    // Invited users are vouched for by an owner, so they're approved directly.
    approved: true,
  })

  if (profileError) {
    await admin.auth.admin.deleteUser(created.user.id)
    return NextResponse.json({ error: 'Profiel aanmaken is mislukt.' }, { status: 500 })
  }

  await admin
    .from('invitations')
    .update({ accepted_at: new Date().toISOString() })
    .eq('id', invitation.id)

  return NextResponse.json({ ok: true, email: invitation.email })
}
