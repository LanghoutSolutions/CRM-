'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { StageBadge, ClassificationBadge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/utils'
import type { Lead } from '@/lib/types'

interface LeadTableProps {
  leads: Lead[]
  assigneeName: (id?: string) => string | undefined
  onRowClick: (lead: Lead) => void
  selectMode: boolean
  selectedIds: Set<string>
  onToggleSelect: (id: string) => void
  onToggleAll: (checked: boolean) => void
}

export function LeadTable({
  leads,
  assigneeName,
  onRowClick,
  selectMode,
  selectedIds,
  onToggleSelect,
  onToggleAll,
}: LeadTableProps) {
  const allSelected = leads.length > 0 && leads.every((l) => selectedIds.has(l.id))

  return (
    <div className="overflow-x-auto rounded-xl border border-[--border] bg-white">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {selectMode ? (
              <TableHead className="sticky left-0 z-10 w-10 bg-white">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={(c) => onToggleAll(c === true)}
                />
              </TableHead>
            ) : null}
            <TableHead className="sticky left-0 z-10 bg-white">Bedrijf</TableHead>
            <TableHead>Contactpersoon</TableHead>
            <TableHead>Plaats</TableHead>
            <TableHead>Branche</TableHead>
            <TableHead>Fase</TableHead>
            <TableHead>Classificatie</TableHead>
            <TableHead className="text-right">Waarde</TableHead>
            <TableHead>Toegewezen</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads.map((lead) => (
            <TableRow
              key={lead.id}
              className="cursor-pointer"
              onClick={() => (selectMode ? onToggleSelect(lead.id) : onRowClick(lead))}
            >
              {selectMode ? (
                <TableCell
                  className="sticky left-0 z-10 bg-white"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Checkbox
                    checked={selectedIds.has(lead.id)}
                    onCheckedChange={() => onToggleSelect(lead.id)}
                  />
                </TableCell>
              ) : null}
              <TableCell className="sticky left-0 z-10 bg-white font-medium">
                {lead.company}
              </TableCell>
              <TableCell className="text-[--text-muted]">{lead.name ?? '—'}</TableCell>
              <TableCell className="text-[--text-muted]">
                {lead.location ?? '—'}
              </TableCell>
              <TableCell className="text-[--text-muted]">
                {lead.industry ?? '—'}
              </TableCell>
              <TableCell>
                <StageBadge stage={lead.stage} />
              </TableCell>
              <TableCell>
                <ClassificationBadge classification={lead.classification} />
              </TableCell>
              <TableCell className="text-right">{formatCurrency(lead.value)}</TableCell>
              <TableCell className="text-[--text-muted]">
                {assigneeName(lead.assigned_to) ?? '—'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
