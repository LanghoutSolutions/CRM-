import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { SessionProvider } from '@/components/providers/session-provider'
import { Sidebar } from '@/components/layout/sidebar'
import { BottomNav } from '@/components/layout/bottom-nav'
import { PendingApproval } from '@/components/layout/pending-approval'
import type { Organization, Profile } from '@/lib/types'

// Cloudflare Pages runs server code on the Workers (edge) runtime.
export const runtime = 'edge'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single<Profile>()

  if (!profile) {
    // Signed in but no profile yet — send back to sign-up to finish onboarding.
    redirect('/signup')
  }

  const [{ data: organization }, { data: team }] = await Promise.all([
    supabase
      .from('organizations')
      .select('*')
      .eq('id', profile.organization_id)
      .single<Organization>(),
    supabase
      .from('profiles')
      .select('*')
      .eq('organization_id', profile.organization_id)
      .order('created_at', { ascending: true })
      .returns<Profile[]>(),
  ])

  if (!organization) {
    redirect('/signup')
  }

  // Gate unapproved members: they can sign in but can't use the app until an
  // owner approves them. Checking `=== false` (not `!approved`) keeps existing
  // users working even before the `approved` column exists in the database.
  if (profile.approved === false) {
    return (
      <PendingApproval name={profile.name} organizationName={organization.name} />
    )
  }

  return (
    <SessionProvider
      value={{ profile, organization, team: team ?? [profile] }}
    >
      <div className="min-h-[100dvh] bg-[--surface]">
        <Sidebar />
        <main className="min-h-[100dvh] px-4 pb-24 pt-4 md:ml-12 md:px-6 lg:ml-[248px] lg:px-8 lg:pb-8 lg:pt-8">
          {children}
        </main>
        <BottomNav />
      </div>
    </SessionProvider>
  )
}
