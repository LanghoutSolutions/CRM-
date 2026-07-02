'use client'

import * as React from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import {
  isToday,
  isTomorrow,
  isThisWeek,
  addWeeks,
  startOfWeek,
  endOfWeek,
} from 'date-fns'
import {
  Calendar,
  Check,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Users2,
  CalendarClock,
  SlidersHorizontal,
  AlertTriangle,
  Plus,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetBody,
} from '@/components/ui/sheet'
import { Field } from '@/components/ui/field'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { AgendaForm } from './agenda-form'
import { useAgendaItems } from '@/lib/queries'
import { queryKeys } from '@/lib/queries'
import { useSession } from '@/components/providers/session-provider'
import { completeAgendaItem, deleteAgendaItem } from '@/lib/mutations'
import { AGENDA_TYPE_LABELS, AGENDA_TYPE_OPTIONS } from '@/lib/constants'
import { formatDate, formatTime, cn } from '@/lib/utils'
import type { AgendaItem, AgendaType } from '@/lib/types'

type DateFilter = 'all' | 'today' | 'week' | 'next_week'
type StatusFilter = 'open' | 'done' | 'overdue'

const TYPE_ICON: Record<AgendaType, React.ReactNode> = {
  bellen: <Phone className="size-4" />,
  email: <Mail className="size-4" />,
  bezoek: <MapPin className="size-4" />,
  vergadering: <Users2 className="size-4" />,
  overig: <CalendarClock className="size-4" />,
}

function isOverdue(item: AgendaItem): boolean {
  return !item.completed_at && new Date(item.planned_at).getTime() < Date.now()
}

function dateGroupLabel(date: Date): string {
  if (isToday(date)) return 'Vandaag'
  if (isTomorrow(date)) return 'Morgen'
  return formatDate(date, 'EEEE d MMMM')
}

export function AgendaView() {
  const { profile, team } = useSession()
  const queryClient = useQueryClient()
  const { data: items, isLoading } = useAgendaItems()

  const [tab, setTab] = React.useState<'mine' | 'team'>('mine')
  const [dateFilter, setDateFilter] = React.useState<DateFilter>('all')
  const [typeFilter, setTypeFilter] = React.useState<AgendaType | 'all'>('all')
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('open')
  const [assigneeFilter, setAssigneeFilter] = React.useState<string>('all')
  const [formOpen, setFormOpen] = React.useState(false)
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false)
  const [toDelete, setToDelete] = React.useState<AgendaItem | null>(null)

  const all = React.useMemo(() => items ?? [], [items])

  const filtered = React.useMemo(() => {
    return all.filter((item) => {
      if (tab === 'mine' && item.assigned_to !== profile.id) return false
      if (tab === 'team' && assigneeFilter !== 'all' && item.assigned_to !== assigneeFilter)
        return false

      if (typeFilter !== 'all' && item.type !== typeFilter) return false

      if (statusFilter === 'done' && !item.completed_at) return false
      if (statusFilter === 'open' && item.completed_at) return false
      if (statusFilter === 'overdue' && !isOverdue(item)) return false

      const planned = new Date(item.planned_at)
      if (dateFilter === 'today' && !isToday(planned)) return false
      if (dateFilter === 'week' && !isThisWeek(planned, { weekStartsOn: 1 })) return false
      if (dateFilter === 'next_week') {
        const nextWeekStart = startOfWeek(addWeeks(new Date(), 1), { weekStartsOn: 1 })
        const nextWeekEnd = endOfWeek(addWeeks(new Date(), 1), { weekStartsOn: 1 })
        if (planned < nextWeekStart || planned > nextWeekEnd) return false
      }
      return true
    })
  }, [all, tab, profile.id, assigneeFilter, typeFilter, statusFilter, dateFilter])

  // Split out overdue (only relevant when not filtering for done items).
  const overdueItems =
    statusFilter === 'done' ? [] : filtered.filter(isOverdue)
  const upcomingItems = filtered.filter((i) => !overdueItems.includes(i))

  // Group upcoming items by day.
  const groups = React.useMemo(() => {
    const map = new Map<string, { date: Date; items: AgendaItem[] }>()
    for (const item of upcomingItems) {
      const planned = new Date(item.planned_at)
      const key = planned.toDateString()
      const existing = map.get(key)
      if (existing) existing.items.push(item)
      else map.set(key, { date: planned, items: [item] })
    }
    return Array.from(map.values()).sort(
      (a, b) => a.date.getTime() - b.date.getTime()
    )
  }, [upcomingItems])

  async function handleComplete(item: AgendaItem) {
    try {
      await completeAgendaItem(item)
      await queryClient.invalidateQueries({ queryKey: queryKeys.agenda })
      await queryClient.invalidateQueries({ queryKey: queryKeys.activities })
      toast.success('Actie afgerond.')
    } catch {
      toast.error('Afronden is mislukt.')
    }
  }

  async function handleDelete() {
    if (!toDelete) return
    try {
      await deleteAgendaItem(toDelete)
      await queryClient.invalidateQueries({ queryKey: queryKeys.agenda })
      toast.success('Actie verwijderd.')
    } catch {
      toast.error('Verwijderen is mislukt.')
    }
  }

  const nameById = new Map(team.map((p) => [p.id, p.name]))

  const filterControls = (stacked?: boolean) => (
    <div className={stacked ? 'flex flex-col gap-3' : 'flex flex-wrap items-center gap-2'}>
      <Select value={dateFilter} onValueChange={(v) => setDateFilter(v as DateFilter)}>
        <SelectTrigger className={stacked ? 'w-full' : 'w-[150px]'}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Alle datums</SelectItem>
          <SelectItem value="today">Vandaag</SelectItem>
          <SelectItem value="week">Deze week</SelectItem>
          <SelectItem value="next_week">Volgende week</SelectItem>
        </SelectContent>
      </Select>

      <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as AgendaType | 'all')}>
        <SelectTrigger className={stacked ? 'w-full' : 'w-[140px]'}>
          <SelectValue placeholder="Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Alle types</SelectItem>
          {AGENDA_TYPE_OPTIONS.map((t) => (
            <SelectItem key={t} value={t}>
              {AGENDA_TYPE_LABELS[t]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
        <SelectTrigger className={stacked ? 'w-full' : 'w-[150px]'}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="open">Openstaand</SelectItem>
          <SelectItem value="done">Afgerond</SelectItem>
          <SelectItem value="overdue">Verlopen</SelectItem>
        </SelectContent>
      </Select>

      {tab === 'team' ? (
        <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
          <SelectTrigger className={stacked ? 'w-full' : 'w-[160px]'}>
            <SelectValue placeholder="Toegewezen aan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Iedereen</SelectItem>
            {team.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}
    </div>
  )

  const hasResults = overdueItems.length > 0 || groups.length > 0

  return (
    <div>
      <PageHeader title="Agenda">
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="size-4" />
          Actie inplannen
        </Button>
      </PageHeader>

      <Tabs value={tab} onValueChange={(v) => setTab(v as 'mine' | 'team')}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <TabsList>
            <TabsTrigger value="mine">Mijn acties</TabsTrigger>
            <TabsTrigger value="team">Team</TabsTrigger>
          </TabsList>

          <div className="hidden md:block">{filterControls(false)}</div>
          <Button
            variant="secondary"
            className="md:hidden"
            onClick={() => setMobileFilterOpen(true)}
          >
            <SlidersHorizontal className="size-4" />
            Filteren
          </Button>
        </div>

        <TabsContent value={tab} className="mt-0">
          {isLoading ? (
            <p className="py-12 text-center text-[13px] text-[--text-muted]">
              Acties laden…
            </p>
          ) : !hasResults ? (
            <EmptyState
              icon={<Calendar className="size-8" />}
              title="Geen acties gepland. Klik op 'Actie inplannen' om te beginnen."
              action={
                <Button onClick={() => setFormOpen(true)}>
                  <Plus className="size-4" />
                  Actie inplannen
                </Button>
              }
            />
          ) : (
            <div className="flex flex-col gap-6">
              {overdueItems.length > 0 ? (
                <section>
                  <div className="mb-2 flex items-center gap-2">
                    <AlertTriangle className="size-4 text-[--danger]" />
                    <h2 className="text-[13px] font-semibold uppercase tracking-wide text-[--danger]">
                      Verlopen — {overdueItems.length}{' '}
                      {overdueItems.length === 1 ? 'actie' : 'acties'}
                    </h2>
                  </div>
                  <div className="flex flex-col gap-2">
                    {overdueItems.map((item) => (
                      <AgendaRow
                        key={item.id}
                        item={item}
                        assigneeName={nameById.get(item.assigned_to ?? '')}
                        overdue
                        onComplete={() => handleComplete(item)}
                        onDelete={() => setToDelete(item)}
                      />
                    ))}
                  </div>
                </section>
              ) : null}

              {groups.map((group) => (
                <section key={group.date.toDateString()}>
                  <h2 className="mb-2 text-[13px] font-semibold text-[--text]">
                    {dateGroupLabel(group.date)} —{' '}
                    <span className="font-normal text-[--text-muted]">
                      {group.items.length}{' '}
                      {group.items.length === 1 ? 'actie' : 'acties'}
                    </span>
                  </h2>
                  <div className="flex flex-col gap-2">
                    {group.items.map((item) => (
                      <AgendaRow
                        key={item.id}
                        item={item}
                        assigneeName={nameById.get(item.assigned_to ?? '')}
                        onComplete={() => handleComplete(item)}
                        onDelete={() => setToDelete(item)}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <AgendaForm open={formOpen} onOpenChange={setFormOpen} />

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        onConfirm={handleDelete}
        description="Deze actie wordt verwijderd. Dit kan niet ongedaan worden gemaakt."
      />

      <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>Filteren</SheetTitle>
          </SheetHeader>
          <SheetBody className="pb-safe">
            <Field>{filterControls(true)}</Field>
            <Button className="mt-4 w-full" onClick={() => setMobileFilterOpen(false)}>
              Toepassen
            </Button>
          </SheetBody>
        </SheetContent>
      </Sheet>
    </div>
  )
}

function AgendaRow({
  item,
  assigneeName,
  overdue,
  onComplete,
  onDelete,
}: {
  item: AgendaItem
  assigneeName?: string
  overdue?: boolean
  onComplete: () => void
  onDelete: () => void
}) {
  const done = !!item.completed_at
  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-lg border bg-white p-3',
        overdue ? 'border-[--danger]/40 bg-[--danger-bg]/30' : 'border-[--border]',
        done && 'opacity-60'
      )}
    >
      <div
        className={cn(
          'grid size-9 shrink-0 place-items-center rounded-full',
          overdue ? 'bg-[--danger-bg] text-[--danger]' : 'bg-[--blue-subtle] text-[--blue]'
        )}
      >
        {TYPE_ICON[item.type]}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium text-[--text]">
            {formatTime(item.planned_at)}
          </span>
          <span className="text-[12px] text-[--text-muted]">
            {AGENDA_TYPE_LABELS[item.type]}
          </span>
          {item.lead ? (
            <Link
              href="/leads"
              className="truncate text-[13px] font-medium text-[--blue] hover:underline"
            >
              {item.lead.company}
            </Link>
          ) : null}
        </div>
        {item.notes ? (
          <p className="truncate text-[12px] text-[--text-muted]">{item.notes}</p>
        ) : null}
      </div>

      {assigneeName ? (
        <span className="hidden shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-[--text-muted] sm:inline">
          {assigneeName}
        </span>
      ) : null}

      {!done ? (
        <button
          type="button"
          onClick={onComplete}
          title="Markeer als afgerond"
          className="grid size-8 shrink-0 place-items-center rounded-lg text-[--success] hover:bg-[--success-bg]"
        >
          <Check className="size-4" />
        </button>
      ) : (
        <span className="shrink-0 rounded-full bg-[--success-bg] px-2 py-0.5 text-[11px] font-medium text-[--success]">
          Afgerond
        </span>
      )}
      <button
        type="button"
        onClick={onDelete}
        title="Verwijderen"
        className="grid size-8 shrink-0 place-items-center rounded-lg text-[--danger] hover:bg-[--danger-bg]"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  )
}
