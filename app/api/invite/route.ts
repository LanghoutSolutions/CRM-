import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'

export const runtime = 'edge'

interface InviteBody {
  email?: string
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
    .select('organization_id, role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'owner') {
    return NextResponse.json(
      { error: 'Alleen de eigenaar kan collega’s uitnodigen.' },
      { status: 403 }
    )
  }

  const { email } = (await request.json()) as InviteBody
  if (!email) {
    return NextResponse.json({ error: 'Voer een e-mailadres in.' }, { status: 400 })
  }

  const admin = createAdminClient()

  // Reject if this email is already a member of the organisation.
  const { data: existingProfile } = await admin
    .from('profiles')
    .select('id')
    .eq('organization_id', profile.organization_id)
    .eq('email', email)
    .maybeSingle()
  if (existingProfile) {
    return NextResponse.json(
      { error: 'Deze persoon zit al in je team.' },
      { status: 400 }
    )
  }

  const { data: invitation, error } = await admin
    .from('invitations')
    .insert({
      organization_id: profile.organization_id,
      email,
      invited_by: user.id,
    })
    .select('id, email, token, expires_at, created_at, accepted_at')
    .single()

  if (error || !invitation) {
    return NextResponse.json(
      { error: 'Uitnodiging aanmaken is mislukt.' },
      { status: 500 }
    )
  }

  // Return a shareable invite link. We deliberately do NOT call
  // inviteUserByEmail here: that would create an auth user up front, which then
  // collides with both self-signup and our own /api/invite/accept flow (which
  // creates the user when the invite is accepted). The owner shares this link.
  const origin = new URL(request.url).origin
  const link = `${origin}/invite/${invitation.token}`

  return NextResponse.json({ invitation, link })
}
