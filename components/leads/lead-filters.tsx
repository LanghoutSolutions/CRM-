'use client'

import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  CONTACT_STATUS_OPTIONS,
  INDUSTRY_OPTIONS,
  STAGE_LABELS,
  STAGE_ORDER,
  CLASSIFICATION_LABELS,
  CLASSIFICATION_OPTIONS,
} from '@/lib/constants'
import type { LeadFilters } from '@/lib/lead-filters'
import type { Profile } from '@/lib/types'

interface Props {
  filters: LeadFilters
  onChange: (filters: LeadFilters) => void
  team: Profile[]
  layout?: 'inline' | 'stacked'
}

export function LeadFiltersBar({ filters, onChange, team, layout = 'inline' }: Props) {
  const set = <K extends keyof LeadFilters>(key: K, value: LeadFilters[K]) =>
    onChange({ ...filters, [key]: value })

  const wrap =
    layout === 'inline'
      ? 'flex flex-wrap items-center gap-2'
      : 'flex flex-col gap-3'
  const field = layout === 'inline' ? 'w-auto min-w-[150px]' : 'w-full'

  return (
    <div className={wrap}>
      <div className={layout === 'inline' ? 'relative min-w-[200px]' : 'relative w-full'}>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[--text-faint]" />
        <Input
          placeholder="Zoeken op bedrijf, plaats, e-mail…"
          value={filters.search}
          onChange={(e) => set('search', e.target.value)}
          className="pl-9"
        />
      </div>

      <Select value={filters.stage} onValueChange={(v) => set('stage', v as LeadFilters['stage'])}>
        <SelectTrigger className={field}>
          <SelectValue placeholder="Fase" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Alle fases</SelectItem>
          {STAGE_ORDER.map((stage) => (
            <SelectItem key={stage} value={stage}>
              {STAGE_LABELS[stage]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.classification}
        onValueChange={(v) => set('classification', v as LeadFilters['classification'])}
      >
        <SelectTrigger className={field}>
          <SelectValue placeholder="Classificatie" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Alle classificaties</SelectItem>
          {CLASSIFICATION_OPTIONS.map((c) => (
            <SelectItem key={c} value={c}>
              {CLASSIFICATION_LABELS[c]}
            </SelectItem>
          ))}
          <SelectItem value="onbekend">Nog te classificeren</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.status} onValueChange={(v) => set('status', v)}>
        <SelectTrigger className={field}>
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Alle statussen</SelectItem>
          {CONTACT_STATUS_OPTIONS.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.industry} onValueChange={(v) => set('industry', v)}>
        <SelectTrigger className={field}>
          <SelectValue placeholder="Branche" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Alle branches</SelectItem>
          {INDUSTRY_OPTIONS.map((i) => (
            <SelectItem key={i} value={i}>
              {i}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.assignedTo} onValueChange={(v) => set('assignedTo', v)}>
        <SelectTrigger className={field}>
          <SelectValue placeholder="Toegewezen aan" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Iedereen</SelectItem>
          <SelectItem value="none">Niet toegewezen</SelectItem>
          {team.map((p) => (
            <SelectItem key={p.id} value={p.id}>
              {p.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
