'use client'

import { Clock } from 'lucide-react'
import { SignOutButton } from '@/components/layout/sign-out-button'

export function PendingApproval({
  name,
  organizationName,
}: {
  name: string
  organizationName: string
}) {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[--surface] px-4">
      <div className="w-full max-w-md rounded-xl border border-[--border] bg-white p-8 text-center">
        <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-[--warning-bg] text-[--warning]">
          <Clock className="size-6" />
        </div>
        <h1 className="mb-2 text-[20px] font-semibold text-[--text]">
          Je account wacht op goedkeuring
        </h1>
        <p className="mb-6 text-[13.5px] text-[--text-muted]">
          Bedankt {name}. Een beheerder van {organizationName} moet je account
          goedkeuren voordat je toegang krijgt. Je ontvangt toegang zodra dit is
          gebeurd — probeer het later opnieuw.
        </p>
        <SignOutButton
          withLabel
          className="mx-auto rounded-lg border border-[--border] px-4 py-2 text-[13.5px] font-medium text-[--text] hover:bg-[--surface]"
        />
      </div>
    </div>
  )
}
