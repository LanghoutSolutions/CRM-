import { NextResponse } from 'next/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { createClient } from '@/utils/supabase/server'
import { slugify } from '@/lib/utils'

export const runtime = 'edge'

interface SignupBody {
  name?: string
  email?: string
  password?: string
  organizationName?: string
}

export async function POST(request: Request) {
  const body = (await request.json()) as SignupBody
  const { name, email, password } = body

  if (!name || !email || !password) {
    return NextResponse.json({ error: 'Ontbrekende gegevens.' }, { status: 400 })
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: 'Wachtwoord moet minimaal 8 tekens bevatten.' },
      { status: 400 }
    )
  }

  const admin = createAdminClient()

  // Create the auth user (already confirmed so they can sign in immediately).
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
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

  const userId = created.user.id

  // Is there already an organisation? The first-ever signup bootstraps it and
  // becomes the approved owner; every later signup joins it as a pending member
  // that an owner must approve before they can use the app.
  const { data: existingOrg } = await admin
    .from('organizations')
    .select('id')
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle()

  let approved: boolean
  let organizationId: string

  if (!existingOrg) {
    // Bootstrap: create the organisation and make this user the owner.
    const orgName = body.organizationName?.trim() || 'Mijn organisatie'
    const base = slugify(orgName) || 'organisatie'
    let slug = base
    for (let attempt = 0; attempt < 5; attempt++) {
      const { data: taken } = await admin
        .from('organizations')
        .select('id')
        .eq('slug', slug)
        .maybeSingle()
      if (!taken) break
      slug = `${base}-${Math.random().toString(36).slice(2, 6)}`
    }

    const { data: org, error: orgError } = await admin
      .from('organizations')
      .insert({ name: orgName, slug })
      .select('id')
      .single()

    if (orgError || !org) {
      await admin.auth.admin.deleteUser(userId)
      console.error('Signup: organisatie aanmaken mislukt', orgError)
      return NextResponse.json(
        { error: 'Organisatie aanmaken is mislukt.', detail: orgError?.message ?? null },
        { status: 500 }
      )
    }
    organizationId = org.id
    approved = true
  } else {
    // Join the existing organisation, pending approval.
    organizationId = existingOrg.id
    approved = false
  }

  const { error: profileError } = await admin.from('profiles').insert({
    id: userId,
    organization_id: organizationId,
    name,
    email,
    role: approved ? 'owner' : 'member',
    approved,
  })

  if (profileError) {
    if (!existingOrg) {
      await admin.from('organizations').delete().eq('id', organizationId)
    }
    await admin.auth.admin.deleteUser(userId)
    console.error('Signup: profiel aanmaken mislukt', profileError)
    return NextResponse.json(
      { error: 'Profiel aanmaken is mislukt.', detail: profileError.message ?? null },
      { status: 500 }
    )
  }

  // Sign the user in server-side so the auth cookies are set on this response.
  const supabase = await createClient()
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (signInError) {
    console.error('Signup: automatische inlog mislukt', signInError)
    return NextResponse.json(
      { ok: true, signedIn: false, approved, detail: signInError.message ?? null },
      { status: 200 }
    )
  }

  return NextResponse.json({ ok: true, signedIn: true, approved })
}
