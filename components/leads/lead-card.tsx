'use client'

import { MapPin, Phone } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { ClassificationBadge } from '@/components/ui/badge'
import { LOSS_REASON_LABELS } from '@/lib/constants'
import { formatCurrency, cn } from '@/lib/utils'
import type { Lead } from '@/lib/types'

interface LeadCardProps {
  lead: Lead
  assigneeName?: string
  onClick?: () => void
  selectMode?: boolean
  selected?: boolean
  onToggleSelect?: () => void
  dragging?: boolean
}

export function LeadCard({
  lead,
  assigneeName,
  onClick,
  selectMode,
  selected,
  onToggleSelect,
  dragging,
}: LeadCardProps) {
  return (
    <div
      onClick={selectMode ? onToggleSelect : onClick}
      className={cn(
        'cursor-pointer rounded-lg border border-[--border] bg-white p-3 transition-shadow hover:shadow-sm',
        dragging && 'shadow-md ring-1 ring-[--blue]',
        selected && 'ring-1 ring-[--blue]'
      )}
    >
      <div className="mb-1.5 flex items-start gap-2">
        {selectMode ? (
          <Checkbox
            checked={selected}
            onClick={(e) => e.stopPropagation()}
            onCheckedChange={onToggleSelect}
            className="mt-0.5"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-medium text-[--text]">
            {lead.company}
          </p>
          {lead.name ? (
            <p className="truncate text-[12px] text-[--text-muted]">{lead.name}</p>
          ) : null}
        </div>
        {lead.value > 0 ? (
          <span className="shrink-0 text-[12px] font-medium text-[--text]">
            {formatCurrency(lead.value)}
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[--text-muted]">
        {lead.location ? (
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3" />
            {lead.location}
          </span>
        ) : null}
        {lead.phone ? (
          <span className="inline-flex items-center gap-1">
            <Phone className="size-3" />
            {lead.phone}
          </span>
        ) : null}
      </div>

      {lead.industry ? (
        <p className="mt-1 text-[11px] text-[--text-faint]">{lead.industry}</p>
      ) : null}

      {lead.stage === 'lost' && lead.loss_reason ? (
        <p className="mt-1 text-[11px] font-medium text-[--danger]">
          {LOSS_REASON_LABELS[lead.loss_reason]}
        </p>
      ) : null}

      <div className="mt-2 flex items-center justify-between gap-2">
        <ClassificationBadge classification={lead.classification} />
        {assigneeName ? (
          <span className="truncate text-[11px] text-[--text-faint]">
            {assigneeName}
          </span>
        ) : null}
      </div>
    </div>
  )
}
