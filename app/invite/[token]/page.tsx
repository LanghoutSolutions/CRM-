import Link from 'next/link'
import { createAdminClient } from '@/utils/supabase/admin'
import { AcceptInviteForm } from './accept-form'

export const runtime = 'edge'

export default async function InvitePage({
  params,
}: {
  params: { token: string }
}) {
  const admin = createAdminClient()

  const { data: invitation } = await admin
    .from('invitations')
    .select('id, email, organization_id, accepted_at, expires_at')
    .eq('token', params.token)
    .maybeSingle()

  let organizationName: string | null = null
  if (invitation) {
    const { data: org } = await admin
      .from('organizations')
      .select('name')
      .eq('id', invitation.organization_id)
      .maybeSingle()
    organizationName = org?.name ?? null
  }

  const isValid =
    invitation &&
    !invitation.accepted_at &&
    new Date(invitation.expires_at).getTime() >= Date.now()

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[--surface] px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          <div className="grid size-8 place-items-center rounded-lg bg-[--blue] text-[15px] font-bold text-white">
            C
          </div>
          <span className="text-[17px] font-semibold text-[--text]">CRM</span>
        </div>

        <div className="rounded-xl border border-[--border] bg-white p-6">
          {isValid && invitation ? (
            <>
              <h1 className="mb-1 text-[20px] font-semibold text-[--text]">
                Word lid van {organizationName ?? 'de organisatie'}
              </h1>
              <p className="mb-5 text-[13px] text-[--text-muted]">
                Je bent uitgenodigd als {invitation.email}. Maak je account af.
              </p>
              <AcceptInviteForm token={params.token} />
            </>
          ) : (
            <>
              <h1 className="mb-1 text-[20px] font-semibold text-[--text]">
                Uitnodiging ongeldig
              </h1>
              <p className="mb-5 text-[13px] text-[--text-muted]">
                Deze uitnodiging bestaat niet, is al gebruikt of is verlopen. Vraag
                je collega om een nieuwe uitnodiging.
              </p>
              <Link
                href="/login"
                className="text-[13px] font-medium text-[--blue] hover:underline"
              >
                Naar inloggen
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
