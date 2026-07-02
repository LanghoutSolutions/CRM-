'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { MoreHorizontal } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetBody,
} from '@/components/ui/sheet'
import { MOBILE_PRIMARY, MOBILE_MORE } from './nav-config'
import { SignOutButton } from './sign-out-button'
import { useNavBadges } from '@/lib/hooks/use-nav-badges'
import { cn } from '@/lib/utils'

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function BottomNav() {
  const pathname = usePathname()
  const [moreOpen, setMoreOpen] = React.useState(false)
  const { openLeads, overdueAgenda } = useNavBadges()

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch bg-[--navy] pb-safe md:hidden">
        {MOBILE_PRIMARY.map((item) => {
          const active = isActive(pathname, item.href)
          const Icon = item.icon
          const badge =
            item.href === '/leads'
              ? openLeads
              : item.href === '/agenda'
                ? overdueAgenda
                : 0
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex flex-1 flex-col items-center justify-center gap-1 text-[10px]',
                active ? 'text-white' : 'text-white/45'
              )}
            >
              <Icon className="size-5" />
              <span>{item.label}</span>
              {badge > 0 ? (
                <span className="absolute right-1/2 top-2 translate-x-3 rounded-full bg-[--danger] px-1 text-[9px] font-semibold text-white">
                  {badge}
                </span>
              ) : null}
            </Link>
          )
        })}

        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className="flex flex-1 flex-col items-center justify-center gap-1 text-[10px] text-white/45"
        >
          <MoreHorizontal className="size-5" />
          <span>Meer</span>
        </button>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>Meer</SheetTitle>
          </SheetHeader>
          <SheetBody className="pb-safe">
            <div className="flex flex-col gap-1">
              {MOBILE_MORE.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-[14px] text-[--text] hover:bg-[--surface]"
                  >
                    <Icon className="size-5 text-[--text-muted]" />
                    {item.label}
                  </Link>
                )
              })}
              <SignOutButton
                withLabel
                className="rounded-lg px-3 py-3 text-[14px] text-[--danger] hover:bg-[--danger-bg]"
              />
            </div>
          </SheetBody>
        </SheetContent>
      </Sheet>
    </>
  )
}
