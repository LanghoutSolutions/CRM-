'use client'

import * as React from 'react'
import { useSearchParams } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  Columns3,
  Table as TableIcon,
  Plus,
  Download,
  CheckSquare,
  SlidersHorizontal,
  Target,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetBody,
} from '@/components/ui/sheet'
import { LeadFiltersBar } from './lead-filters'
import { LeadKanban } from './lead-kanban'
import { LeadTable } from './lead-table'
import { LeadSheet } from './lead-sheet'
import { BulkActionBar } from './bulk-action-bar'
import { LossReasonDialog } from './loss-reason-dialog'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useLeads } from '@/lib/queries'
import { queryKeys } from '@/lib/queries'
import { useSession } from '@/components/providers/session-provider'
import {
  DEFAULT_FILTERS,
  countActiveFilters,
  filterLeads,
  type LeadFilters,
} from '@/lib/lead-filters'
import {
  bulkDeleteLeads,
  bulkUpdateLeads,
  changeLeadStage,
} from '@/lib/mutations'
import { exportLeads } from '@/lib/export'
import type { Classification, Lead, LeadStage, LossReason } from '@/lib/types'

type View = 'kanban' | 'table'

export function LeadsView() {
  const searchParams = useSearchParams()
  const { team } = useSession()
  const queryClient = useQueryClient()
  const { data: leads, isLoading } = useLeads()

  const [view, setView] = React.useState<View>('kanban')
  const [filters, setFilters] = React.useState<LeadFilters>(() => ({
    ...DEFAULT_FILTERS,
    classification:
      searchParams.get('classificatie') === 'onbekend'
        ? 'onbekend'
        : DEFAULT_FILTERS.classification,
  }))
  const [selectMode, setSelectMode] = React.useState(false)
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set())
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [editingLead, setEditingLead] = React.useState<Lead | null>(null)
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false)
  const [confirmBulkDelete, setConfirmBulkDelete] = React.useState(false)

  // Pending "move to Verloren" awaiting a loss reason (drag-and-drop or bulk).
  const [lossState, setLossState] = React.useState<{
    open: boolean
    leads: Lead[]
  }>({ open: false, leads: [] })

  const allLeads = React.useMemo(() => leads ?? [], [leads])
  const visibleLeads = React.useMemo(
    () => filterLeads(allLeads, filters),
    [allLeads, filters]
  )

  const nameById = React.useMemo(
    () => new Map(team.map((p) => [p.id, p.name])),
    [team]
  )
  const assigneeName = (id?: string) => (id ? nameById.get(id) : undefined)

  function invalidate() {
    void queryClient.invalidateQueries({ queryKey: queryKeys.leads })
    void queryClient.invalidateQueries({ queryKey: queryKeys.activities })
  }

  function openAdd() {
    setEditingLead(null)
    setSheetOpen(true)
  }

  function openEdit(lead: Lead) {
    setEditingLead(lead)
    setSheetOpen(true)
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleAll(checked: boolean) {
    setSelectedIds(checked ? new Set(visibleLeads.map((l) => l.id)) : new Set())
  }

  function exitSelect() {
    setSelectMode(false)
    setSelectedIds(new Set())
  }

  const selectedLeads = visibleLeads.filter((l) => selectedIds.has(l.id))

  // --- Stage change from the kanban board ---
  async function handleStageChange(lead: Lead, stage: LeadStage) {
    if (stage === 'lost') {
      setLossState({ open: true, leads: [lead] })
      return
    }
    try {
      await changeLeadStage(lead, stage)
      invalidate()
      toast.success('Fase bijgewerkt.')
    } catch {
      toast.error('Fase wijzigen is mislukt.')
    }
  }

  // --- Loss reason confirmed (single or batch) ---
  async function confirmLoss(reason: LossReason) {
    const targets = lossState.leads
    setLossState({ open: false, leads: [] })
    try {
      if (targets.length === 1 && targets[0]) {
        await changeLeadStage(targets[0], 'lost', reason)
      } else {
        await bulkUpdateLeads(targets, { stage: 'lost', loss_reason: reason })
        exitSelect()
      }
      invalidate()
      toast.success('Leads gemarkeerd als verloren.')
    } catch {
      toast.error('Opslaan is mislukt.')
    }
  }

  // --- Bulk operations ---
  async function bulkClassify(classification: Classification) {
    try {
      await bulkUpdateLeads(selectedLeads, { classification })
      invalidate()
      exitSelect()
      toast.success('Classificatie bijgewerkt.')
    } catch {
      toast.error('Bijwerken is mislukt.')
    }
  }

  async function bulkStage(stage: LeadStage) {
    if (stage === 'lost') {
      setLossState({ open: true, leads: selectedLeads })
      return
    }
    try {
      await bulkUpdateLeads(selectedLeads, { stage })
      invalidate()
      exitSelect()
      toast.success('Fase bijgewerkt.')
    } catch {
      toast.error('Bijwerken is mislukt.')
    }
  }

  async function bulkAssign(userId: string | null) {
    try {
      await bulkUpdateLeads(selectedLeads, { assigned_to: userId })
      invalidate()
      exitSelect()
      toast.success('Leads toegewezen.')
    } catch {
      toast.error('Toewijzen is mislukt.')
    }
  }

  async function bulkDelete() {
    try {
      await bulkDeleteLeads(selectedLeads)
      invalidate()
      exitSelect()
      toast.success('Leads verwijderd.')
    } catch {
      toast.error('Verwijderen is mislukt.')
    }
  }

  const activeFilterCount = countActiveFilters(filters)

  return (
    <div>
      <PageHeader title="Leads" count={allLeads.length}>
        <div className="hidden items-center rounded-lg border border-[--border] bg-white p-0.5 sm:flex">
          <ViewToggle
            active={view === 'kanban'}
            onClick={() => setView('kanban')}
            icon={<Columns3 className="size-4" />}
            label="Kanban"
          />
          <ViewToggle
            active={view === 'table'}
            onClick={() => setView('table')}
            icon={<TableIcon className="size-4" />}
            label="Tabel"
          />
        </div>
        <Button
          variant="secondary"
          onClick={() => exportLeads(visibleLeads, team)}
          disabled={visibleLeads.length === 0}
        >
          <Download className="size-4" />
          Exporteren
        </Button>
        <Button
          variant={selectMode ? 'primary' : 'secondary'}
          onClick={() => (selectMode ? exitSelect() : setSelectMode(true))}
        >
          <CheckSquare className="size-4" />
          Selecteren
        </Button>
        <Button onClick={openAdd}>
          <Plus className="size-4" />
          Lead toevoegen
        </Button>
      </PageHeader>

      {/* Filters: inline on desktop, behind a button on mobile */}
      <div className="mb-4 hidden md:block">
        <LeadFiltersBar filters={filters} onChange={setFilters} team={team} />
      </div>
      <div className="mb-4 flex items-center gap-2 md:hidden">
        <Button
          variant="secondary"
          className="flex-1"
          onClick={() => setMobileFilterOpen(true)}
        >
          <SlidersHorizontal className="size-4" />
          Filteren
          {activeFilterCount > 0 ? (
            <span className="ml-1 rounded-full bg-[--blue] px-1.5 text-[11px] text-white">
              {activeFilterCount}
            </span>
          ) : null}
        </Button>
        <div className="flex items-center rounded-lg border border-[--border] bg-white p-0.5">
          <ViewToggle
            active={view === 'kanban'}
            onClick={() => setView('kanban')}
            icon={<Columns3 className="size-4" />}
          />
          <ViewToggle
            active={view === 'table'}
            onClick={() => setView('table')}
            icon={<TableIcon className="size-4" />}
          />
        </div>
      </div>

      {isLoading ? (
        <p className="py-12 text-center text-[13px] text-[--text-muted]">
          Leads laden…
        </p>
      ) : allLeads.length === 0 ? (
        <EmptyState
          icon={<Target className="size-8" />}
          title="Nog geen leads"
          description="Voeg je eerste lead toe of importeer een bestand om te beginnen."
          action={
            <Button onClick={openAdd}>
              <Plus className="size-4" />
              Lead toevoegen
            </Button>
          }
        />
      ) : visibleLeads.length === 0 ? (
        <EmptyState
          title="Geen leads gevonden"
          description="Pas je filters aan om meer resultaten te zien."
        />
      ) : view === 'kanban' ? (
        <LeadKanban
          leads={visibleLeads}
          assigneeName={assigneeName}
          onCardClick={openEdit}
          onStageChange={handleStageChange}
          selectMode={selectMode}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
        />
      ) : (
        <LeadTable
          leads={visibleLeads}
          assigneeName={assigneeName}
          onRowClick={openEdit}
          selectMode={selectMode}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleAll={toggleAll}
        />
      )}

      {selectMode && selectedLeads.length > 0 ? (
        <BulkActionBar
          count={selectedLeads.length}
          team={team}
          onClassify={bulkClassify}
          onStage={bulkStage}
          onAssign={bulkAssign}
          onDelete={() => setConfirmBulkDelete(true)}
          onCancel={exitSelect}
        />
      ) : null}

      <LeadSheet open={sheetOpen} onOpenChange={setSheetOpen} lead={editingLead} />

      <LossReasonDialog
        open={lossState.open}
        count={lossState.leads.length}
        onConfirm={confirmLoss}
        onCancel={() => setLossState({ open: false, leads: [] })}
      />

      <ConfirmDialog
        open={confirmBulkDelete}
        onOpenChange={setConfirmBulkDelete}
        onConfirm={bulkDelete}
        description={`${selectedLeads.length} leads worden permanent verwijderd. Dit kan niet ongedaan worden gemaakt.`}
      />

      {/* Mobile filter bottom sheet */}
      <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>Filteren</SheetTitle>
          </SheetHeader>
          <SheetBody className="pb-safe">
            <LeadFiltersBar
              filters={filters}
              onChange={setFilters}
              team={team}
              layout="stacked"
            />
            <div className="mt-4 flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setFilters(DEFAULT_FILTERS)}
              >
                Wissen
              </Button>
              <Button className="flex-1" onClick={() => setMobileFilterOpen(false)}>
                Toepassen
              </Button>
            </div>
          </SheetBody>
        </SheetContent>
      </Sheet>
    </div>
  )
}

function ViewToggle({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
        active ? 'bg-[--blue] text-white' : 'text-[--text-muted] hover:text-[--text]'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}
