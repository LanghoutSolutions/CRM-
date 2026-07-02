import * as React from 'react'
import { cn } from '@/lib/utils'
import type { Classification, LeadStage } from '@/lib/types'
import { CLASSIFICATION_LABELS, STAGE_LABELS } from '@/lib/constants'
import { AlertTriangle } from 'lucide-react'

const STAGE_BADGE: Record<LeadStage, string> = {
  new: 'bg-slate-100 text-slate-600',
  contacted: 'bg-sky-50 text-sky-700',
  qualified: 'bg-blue-50 text-blue-700',
  proposal: 'bg-violet-50 text-violet-700',
  won: 'bg-green-50 text-green-700',
  lost: 'bg-red-50 text-red-600',
}

export function StageBadge({ stage }: { stage: LeadStage }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium',
        STAGE_BADGE[stage]
      )}
    >
      {STAGE_LABELS[stage]}
    </span>
  )
}

const CLASSIFICATION_BADGE: Record<Classification, string> = {
  A: 'bg-[--blue-light] text-[--blue] font-semibold',
  B: 'bg-amber-100 text-amber-700 font-semibold',
  C: 'bg-slate-100 text-slate-500 font-semibold',
}

export function ClassificationBadge({
  classification,
}: {
  classification?: Classification | null
}) {
  if (!classification) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[--warning-bg] px-2.5 py-0.5 text-[11px] font-medium text-[--warning]">
        <AlertTriangle className="size-3" />
        Nog te classificeren
      </span>
    )
  }
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px]',
        CLASSIFICATION_BADGE[classification]
      )}
    >
      {CLASSIFICATION_LABELS[classification]}
    </span>
  )
}

export function Badge({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600',
        className
      )}
      {...props}
    />
  )
}
