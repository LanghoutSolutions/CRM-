import type { Classification } from '@/lib/types'

export type LeadField =
  | 'company'
  | 'name'
  | 'location'
  | 'phone'
  | 'email'
  | 'has_website'
  | 'industry'
  | 'contact_status'
  | 'classification'
  | 'value'
  | 'notes'

export const LEAD_FIELD_LABELS: Record<LeadField, string> = {
  company: 'Bedrijfsnaam',
  name: 'Contactpersoon',
  location: 'Plaats',
  phone: 'Telefoon',
  email: 'E-mail',
  has_website: 'Website',
  industry: 'Branche',
  contact_status: 'Status',
  classification: 'Classificatie',
  value: 'Waarde',
  notes: 'Notities',
}

export const LEAD_FIELDS: LeadField[] = [
  'company',
  'name',
  'location',
  'phone',
  'email',
  'has_website',
  'industry',
  'contact_status',
  'classification',
  'value',
  'notes',
]

/** Maps a lowercased column header to a target field, or null if unknown. */
export function recognizeColumn(header: string): LeadField | null {
  const h = header.trim().toLowerCase()
  if (['bedrijfsnaam', 'bedrijf'].includes(h)) return 'company'
  if (['naam', 'contactpersoon'].includes(h)) return 'name'
  if (['plaats', 'stad', 'locatie'].includes(h)) return 'location'
  if (['telefoonnummer', 'telefoon', 'tel'].includes(h)) return 'phone'
  if (['e-mail', 'email', 'mail'].includes(h)) return 'email'
  if (h === 'website') return 'has_website'
  if (['branche', 'sector', 'industrie'].includes(h)) return 'industry'
  if (h === 'status') return 'contact_status'
  if (['classificatie', 'klasse'].includes(h)) return 'classification'
  if (['waarde', 'bedrag', 'value'].includes(h)) return 'value'
  if (['notities', 'notitie', 'opmerkingen'].includes(h)) return 'notes'
  return null
}

export function parseWebsite(value: unknown): boolean {
  const v = String(value ?? '').trim().toLowerCase()
  return ['ja', 'yes', '1', 'true', 'waar'].includes(v)
}

export function parseClassification(value: unknown): Classification | null {
  const v = String(value ?? '').trim().toLowerCase()
  if (v === 'lead a' || v === 'a') return 'A'
  if (v === 'lead b' || v === 'b') return 'B'
  if (v === 'lead c' || v === 'c') return 'C'
  return null
}

export function parseValue(value: unknown): number {
  if (typeof value === 'number') return value
  const cleaned = String(value ?? '')
    .replace(/[^0-9,.-]/g, '')
    .replace(/\.(?=\d{3}(\D|$))/g, '')
    .replace(',', '.')
  const num = parseFloat(cleaned)
  return Number.isFinite(num) ? num : 0
}

export interface ParsedSheet {
  headers: string[]
  rows: Record<string, unknown>[]
}

/**
 * Turn a raw row (keyed by original header) plus a header→field mapping into a
 * normalised lead record ready for insertion.
 */
export function buildLeadRecord(
  row: Record<string, unknown>,
  mapping: Record<string, LeadField | 'ignore'>
): Record<string, unknown> | null {
  const record: Record<string, unknown> = {}
  for (const [header, field] of Object.entries(mapping)) {
    if (field === 'ignore') continue
    const raw = row[header]
    switch (field) {
      case 'has_website':
        record.has_website = parseWebsite(raw)
        break
      case 'classification':
        record.classification = parseClassification(raw)
        break
      case 'value':
        record.value = parseValue(raw)
        break
      default: {
        const str = String(raw ?? '').trim()
        if (str) record[field] = str
      }
    }
  }
  if (!record.company) return null
  return record
}
