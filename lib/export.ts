import * as XLSX from 'xlsx'
import { format } from 'date-fns'
import {
  CLASSIFICATION_LABELS,
  LOSS_REASON_LABELS,
  STAGE_LABELS,
} from '@/lib/constants'
import type { Customer, Lead, Profile } from '@/lib/types'

function today(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

function download(rows: Record<string, unknown>[], sheetName: string, file: string) {
  const worksheet = XLSX.utils.json_to_sheet(rows)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)
  XLSX.writeFile(workbook, file)
}

export function exportLeads(leads: Lead[], team: Profile[]) {
  const nameById = new Map(team.map((p) => [p.id, p.name]))
  const rows = leads.map((lead) => ({
    Bedrijfsnaam: lead.company,
    Contactpersoon: lead.name ?? '',
    Plaats: lead.location ?? '',
    Telefoon: lead.phone ?? '',
    'E-mail': lead.email ?? '',
    Website: lead.has_website ? 'Ja' : 'Nee',
    Branche: lead.industry ?? '',
    Fase: STAGE_LABELS[lead.stage],
    Contactstatus: lead.contact_status ?? '',
    Classificatie: lead.classification
      ? CLASSIFICATION_LABELS[lead.classification]
      : 'Nog te classificeren',
    'Reden van verlies': lead.loss_reason
      ? LOSS_REASON_LABELS[lead.loss_reason]
      : '',
    Waarde: lead.value ?? 0,
    'Toegewezen aan': lead.assigned_to ? nameById.get(lead.assigned_to) ?? '' : '',
    Bron: lead.source ?? '',
    Notities: lead.notes ?? '',
    'Aangemaakt op': format(new Date(lead.created_at), 'dd-MM-yyyy'),
  }))
  download(rows, 'Leads', `leads-export-${today()}.xlsx`)
}

export function exportCustomers(customers: Customer[]) {
  const rows = customers.map((c) => ({
    Naam: c.name,
    Bedrijf: c.company ?? '',
    Plaats: c.location ?? '',
    'E-mail': c.email ?? '',
    Telefoon: c.phone ?? '',
    Adres: c.address ?? '',
    'Klant sinds': c.customer_since
      ? format(new Date(c.customer_since), 'dd-MM-yyyy')
      : '',
    Notities: c.notes ?? '',
  }))
  download(rows, 'Klanten', `klanten-export-${today()}.xlsx`)
}
