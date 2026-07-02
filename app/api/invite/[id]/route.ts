import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'

export const runtime = 'edge'

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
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
    return NextResponse.json({ error: 'Geen toegang.' }, { status: 403 })
  }

  const admin = createAdminClient()

  // Verify the invitation belongs to the caller's organisation.
  const { data: invitation } = await admin
    .from('invitations')
    .select('id, organization_id')
    .eq('id', params.id)
    .maybeSingle()

  if (!invitation || invitation.organization_id !== profile.organization_id) {
    return NextResponse.json({ error: 'Uitnodiging niet gevonden.' }, { status: 404 })
  }

  const { error } = await admin.from('invitations').delete().eq('id', params.id)
  if (error) {
    return NextResponse.json({ error: 'Intrekken is mislukt.' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
