'use client'

import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  STAGE_LABELS,
  STAGE_ORDER,
  CLASSIFICATION_LABELS,
  CLASSIFICATION_OPTIONS,
} from '@/lib/constants'
import type { Classification, LeadStage } from '@/lib/types'
import type { Profile } from '@/lib/types'

interface BulkActionBarProps {
  count: number
  team: Profile[]
  onClassify: (classification: Classification) => void
  onStage: (stage: LeadStage) => void
  onAssign: (userId: string | null) => void
  onDelete: () => void
  onCancel: () => void
}

const UNASSIGN = '__none__'

export function BulkActionBar({
  count,
  team,
  onClassify,
  onStage,
  onAssign,
  onDelete,
  onCancel,
}: BulkActionBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-16 z-30 mx-auto flex w-full max-w-3xl flex-wrap items-center gap-2 border-t border-[--border] bg-white px-4 py-3 shadow-lg pb-safe md:bottom-4 md:rounded-xl md:border">
      <span className="text-[13px] font-medium text-[--text]">
        {count} {count === 1 ? 'lead' : 'leads'} geselecteerd
      </span>

      <div className="ml-auto flex flex-wrap items-center gap-2">
        <Select onValueChange={(v) => onClassify(v as Classification)}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Classificatie" />
          </SelectTrigger>
          <SelectContent>
            {CLASSIFICATION_OPTIONS.map((c) => (
              <SelectItem key={c} value={c}>
                {CLASSIFICATION_LABELS[c]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select onValueChange={(v) => onStage(v as LeadStage)}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Fase" />
          </SelectTrigger>
          <SelectContent>
            {STAGE_ORDER.map((s) => (
              <SelectItem key={s} value={s}>
                {STAGE_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select onValueChange={(v) => onAssign(v === UNASSIGN ? null : v)}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Toewijzen aan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={UNASSIGN}>Niet toegewezen</SelectItem>
            {team.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button variant="danger" size="sm" onClick={onDelete}>
          <Trash2 className="size-4" />
          Verwijderen
        </Button>
        <Button variant="secondary" size="sm" onClick={onCancel}>
          Annuleren
        </Button>
      </div>
    </div>
  )
}
