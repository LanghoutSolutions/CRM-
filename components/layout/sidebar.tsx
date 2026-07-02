'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { NAV_ITEMS } from './nav-config'
import { SignOutButton } from './sign-out-button'
import { useNavBadges } from '@/lib/hooks/use-nav-badges'
import { useSession } from '@/components/providers/session-provider'
import { cn, getInitials } from '@/lib/utils'

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Sidebar() {
  const pathname = usePathname()
  const { openLeads, overdueAgenda } = useNavBadges()
  const { profile, organization } = useSession()

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 hidden flex-col bg-[--navy] md:flex',
          // tablet: icon-only 48px strip; desktop: full 248px
          'md:w-12 lg:w-[248px]'
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 px-3 lg:px-5">
          <div className="grid size-7 shrink-0 place-items-center rounded-lg bg-[--blue] text-[13px] font-bold text-white">
            C
          </div>
          <div className="hidden min-w-0 flex-col leading-tight lg:flex">
            <span className="text-[15px] font-semibold text-white">CRM</span>
            <span className="truncate text-[11px] text-white/50">
              {organization.name}
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex flex-1 flex-col gap-1 px-2 lg:px-3">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href)
            const Icon = item.icon
            const badge =
              item.href === '/leads'
                ? openLeads
                : item.href === '/agenda'
                  ? overdueAgenda
                  : 0
            const isOverdueBadge = item.href === '/agenda'

            const link = (
              <Link
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] transition-colors',
                  active
                    ? 'border border-[rgba(59,130,246,0.25)] bg-[rgba(59,130,246,0.15)] text-white'
                    : 'border border-transparent text-white/45 hover:text-white/75'
                )}
              >
                <Icon className="size-[18px] shrink-0" />
                <span className="hidden lg:inline">{item.label}</span>
                {badge > 0 ? (
                  <span
                    className={cn(
                      'ml-auto hidden items-center justify-center rounded-full text-[10px] font-semibold text-white lg:inline-flex',
                      isOverdueBadge
                        ? 'size-4 bg-[--danger]'
                        : 'bg-[--blue] px-1.5 py-0.5'
                    )}
                  >
                    {badge}
                  </span>
                ) : null}
              </Link>
            )

            return (
              <Tooltip key={item.href}>
                <TooltipTrigger asChild>{link}</TooltipTrigger>
                <TooltipContent side="right" className="lg:hidden">
                  {item.label}
                  {badge > 0 ? ` (${badge})` : ''}
                </TooltipContent>
              </Tooltip>
            )
          })}
        </nav>

        {/* User */}
        <div className="flex items-center gap-2 border-t border-white/10 px-2 py-3 lg:px-4">
          <div className="grid size-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[--blue] to-[--blue-hover] text-[11px] font-semibold text-white">
            {getInitials(profile.name)}
          </div>
          <div className="hidden min-w-0 flex-1 lg:block">
            <p className="truncate text-[12.5px] font-medium text-white/85">
              {profile.name}
            </p>
            <p className="truncate text-[11px] text-white/35">
              {profile.role === 'owner' ? 'Eigenaar' : 'Teamlid'}
            </p>
          </div>
          <SignOutButton className="hidden text-white/45 hover:text-white/80 lg:inline-flex" />
        </div>
      </aside>
    </TooltipProvider>
  )
}
