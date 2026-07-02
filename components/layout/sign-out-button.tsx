'use client'

import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { cn } from '@/lib/utils'

export function SignOutButton({
  className,
  withLabel = false,
}: {
  className?: string
  withLabel?: boolean
}) {
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className={cn('inline-flex items-center gap-2', className)}
      aria-label="Uitloggen"
    >
      <LogOut className="size-4" />
      {withLabel ? <span>Uitloggen</span> : null}
    </button>
  )
}
