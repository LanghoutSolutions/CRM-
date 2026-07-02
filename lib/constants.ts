import type { AgendaType, Classification, LeadStage, LossReason } from './types'

export const STAGE_LABELS: Record<LeadStage, string> = {
  new: 'Nieuw',
  contacted: 'Benaderd',
  qualified: 'Gekwalificeerd',
  proposal: 'Offerte verstuurd',
  won: 'Gewonnen',
  lost: 'Verloren',
}

export const STAGE_ORDER: LeadStage[] = [
  'new',
  'contacted',
  'qualified',
  'proposal',
  'won',
  'lost',
]

/** Funnel stages used in reporting (excludes the terminal "lost" stage). */
export const FUNNEL_STAGES: LeadStage[] = [
  'new',
  'contacted',
  'qualified',
  'proposal',
  'won',
]

export const CONTACT_STATUS_OPTIONS = [
  'Nieuw',
  'Benaderd',
  'Terugbellen',
  'Geen gehoor',
  'Mail versturen',
  'Offerte verstuurd',
  'Geinteresseerd',
  'Niet geinteresseerd',
] as const

export const INDUSTRY_OPTIONS = [
  'Vloerenlegger',
  'Stukadoor',
  'Schilder',
  'Timmerman',
  'Loodgieter',
  'Elektricien',
  'Tegelzetter',
  'Metselaar',
  'Dakdekker',
  'Overig',
] as const

export const LOSS_REASON_OPTIONS: { value: LossReason; label: string }[] = [
  { value: 'te_duur', label: 'Te duur' },
  { value: 'concurrent', label: 'Concurrent gekozen' },
  { value: 'geen_interesse', label: 'Geen interesse' },
  { value: 'geen_reactie', label: 'Geen reactie meer' },
  { value: 'verkeerd_moment', label: 'Verkeerd moment' },
  { value: 'geen_budget', label: 'Geen budget' },
  { value: 'anders', label: 'Anders' },
]

export const LOSS_REASON_LABELS: Record<LossReason, string> = Object.fromEntries(
  LOSS_REASON_OPTIONS.map((o) => [o.value, o.label])
) as Record<LossReason, string>

export const AGENDA_TYPE_LABELS: Record<AgendaType, string> = {
  bellen: 'Bellen',
  email: 'E-mail',
  bezoek: 'Bezoek',
  vergadering: 'Vergadering',
  overig: 'Overig',
}

export const AGENDA_TYPE_OPTIONS: AgendaType[] = [
  'bellen',
  'email',
  'bezoek',
  'vergadering',
  'overig',
]

export const CLASSIFICATION_LABELS: Record<Classification, string> = {
  A: 'Lead A',
  B: 'Lead B',
  C: 'Lead C',
}

export const CLASSIFICATION_OPTIONS: Classification[] = ['A', 'B', 'C']
