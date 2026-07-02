'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  isToday,
  isSameMonth,
  startOfMonth,
} from 'date-fns'
import {
  Target,
  Trophy,
  TrendingUp,
  UserCheck,
  AlertTriangle,
  Clock,
  Phone,
  Mail,
  MapPin,
  Users2,
  CalendarClock,
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { StatCard } from './stat-card'
import { LeadsByStageChart } from './leads-by-stage-chart'
import { useLeads, useCustomers, useAgendaItems, useActivities } from '@/lib/queries'
import { useSession } from '@/components/providers/session-provider'
import { formatCurrency, formatDate, formatRelative, formatTime } from '@/lib/utils'
import { AGENDA_TYPE_LABELS } from '@/lib/constants'
import type { AgendaType } from '@/lib/types'

const TYPE_ICON: Record<AgendaType, React.ReactNode> = {
  bellen: <Phone className="size-3.5" />,
  email: <Mail className="size-3.5" />,
  bezoek: <MapPin className="size-3.5" />,
  vergadering: <Users2 className="size-3.5" />,
  overig: <CalendarClock className="size-3.5" />,
}

export function DashboardView() {
  const { profile, team } = useSession()
  const { data: leads } = useLeads()
  const { data: customers } = useCustomers()
  const { data: agenda } = useAgendaItems()
  const { data: activities } = useActivities(8)

  const allLeads = leads ?? []
  const now = new Date()

  const openLeads = allLeads.filter((l) => l.stage !== 'won' && l.stage !== 'lost')
  const wonThisMonth = allLeads.filter(
    (l) => l.stage === 'won' && isSameMonth(new Date(l.updated_at), now)
  )
  const wonValue = wonThisMonth.reduce((sum, l) => sum + (l.value ?? 0), 0)
  const pipelineValue = openLeads.reduce((sum, l) => sum + (l.value ?? 0), 0)

  const unclassified = allLeads.filter((l) => l.stage !== 'lost' && !l.classification)
  const overdueAgenda = (agenda ?? []).filter(
    (i) => !i.completed_at && new Date(i.planned_at).getTime() < now.getTime()
  )

  const todaysAgenda = (agenda ?? []).filter(
    (i) =>
      !i.completed_at &&
      i.assigned_to === profile.id &&
      isToday(new Date(i.planned_at))
  )

  const monthStart = startOfMonth(now)
  const teamProgress = team.map((member) => {
    const won = allLeads.filter(
      (l) =>
        l.stage === 'won' &&
        l.assigned_to === member.id &&
        new Date(l.updated_at) >= monthStart
    ).length
    const open = openLeads.filter((l) => l.assigned_to === member.id).length
    return { member, won, open }
  })
  const maxWon = Math.max(1, ...teamProgress.map((t) => t.won))

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-[22px] font-semibold text-[--text]">Dashboard</h1>
        <p className="text-[13px] text-[--text-muted]">
          {formatDate(now, 'EEEE d MMMM yyyy')}
        </p>
      </div>

      {/* Stat cards: 2x2 on mobile, 4 across on desktop */}
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Openstaande leads"
          value={String(openLeads.length)}
          icon={<Target className="size-4" />}
        />
        <StatCard
          label="Gewonnen deze maand"
          value={formatCurrency(wonValue)}
          icon={<Trophy className="size-4" />}
        />
        <StatCard
          label="Pijplijn waarde"
          value={formatCurrency(pipelineValue)}
          icon={<TrendingUp className="size-4" />}
        />
        <StatCard
          label="Actieve klanten"
          value={String((customers ?? []).length)}
          icon={<UserCheck className="size-4" />}
          accent
        />
      </div>

      {/* Alert banners */}
      <div className="mb-5 flex flex-col gap-2">
        {unclassified.length > 0 ? (
          <Link
            href="/leads?classificatie=onbekend"
            className="flex items-center gap-2 rounded-lg border border-[--warning]/30 bg-[--warning-bg] px-4 py-3 text-[13px] text-[#92600A] hover:bg-[--warning-bg]/70"
          >
            <AlertTriangle className="size-4 shrink-0 text-[--warning]" />
            <span>
              <strong>{unclassified.length}</strong> leads zijn nog niet
              geclassificeerd.
            </span>
            <span className="ml-auto font-medium">Bekijken →</span>
          </Link>
        ) : null}
        {overdueAgenda.length > 0 ? (
          <Link
            href="/agenda?status=verlopen"
            className="flex items-center gap-2 rounded-lg border border-[--danger]/30 bg-[--danger-bg] px-4 py-3 text-[13px] text-[#991B1B] hover:bg-[--danger-bg]/70"
          >
            <Clock className="size-4 shrink-0 text-[--danger]" />
            <span>
              <strong>{overdueAgenda.length}</strong> acties zijn verlopen en nog
              niet afgerond.
            </span>
            <span className="ml-auto font-medium">Bekijken →</span>
          </Link>
        ) : null}
      </div>

      {/* Today's agenda */}
      <Card className="mb-5">
        <CardHeader className="mb-3">
          <CardTitle>Vandaag op de agenda</CardTitle>
        </CardHeader>
        <CardContent>
          {todaysAgenda.length === 0 ? (
            <p className="text-[13px] text-[--text-muted]">Niets gepland voor vandaag.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {todaysAgenda.map((item) => (
                <li key={item.id} className="flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-full bg-[--blue-subtle] text-[--blue]">
                    {TYPE_ICON[item.type]}
                  </span>
                  <span className="text-[13px] font-medium text-[--text]">
                    {formatTime(item.planned_at)}
                  </span>
                  <span className="text-[13px] text-[--text-muted]">
                    {AGENDA_TYPE_LABELS[item.type]}
                  </span>
                  {item.lead ? (
                    <span className="truncate text-[13px] text-[--text]">
                      {item.lead.company}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Two columns */}
      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="mb-3">
            <CardTitle>Teamvoortgang</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3">
              {teamProgress.map(({ member, won, open }) => (
                <li key={member.id} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 truncate text-[13px] text-[--text]">
                    {member.name}
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[--surface]">
                    <div
                      className="h-full rounded-full bg-[--blue]"
                      style={{ width: `${(won / maxWon) * 100}%` }}
                    />
                  </div>
                  <span className="w-24 shrink-0 text-right text-[12px] text-[--text-muted]">
                    {won} gewonnen · {open} open
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="mb-3">
            <CardTitle>Recente activiteit</CardTitle>
          </CardHeader>
          <CardContent>
            {(activities ?? []).length === 0 ? (
              <p className="text-[13px] text-[--text-muted]">Nog geen activiteit.</p>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {(activities ?? []).map((a) => (
                  <li key={a.id} className="flex items-start gap-2 text-[12.5px]">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[--blue]" />
                    <span className="text-[--text]">
                      {a.user?.name ? `${a.user.name} — ` : ''}
                      {a.action.replace(/_/g, ' ')}
                      {a.entity_name ? `: ${a.entity_name}` : ''}
                    </span>
                    <span className="ml-auto shrink-0 text-[--text-faint]">
                      {formatRelative(a.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="mb-3">
          <CardTitle>Leads per fase</CardTitle>
        </CardHeader>
        <CardContent>
          <LeadsByStageChart leads={allLeads} />
        </CardContent>
      </Card>
    </div>
  )
}
