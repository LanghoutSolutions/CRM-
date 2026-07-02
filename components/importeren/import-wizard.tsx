'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import * as XLSX from 'xlsx'
import { UploadCloud, FileSpreadsheet, ArrowRight, ArrowLeft } from 'lucide-react'
import { PageHeader } from '@/components/layout/page-header'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useSession } from '@/components/providers/session-provider'
import {
  LEAD_FIELDS,
  LEAD_FIELD_LABELS,
  buildLeadRecord,
  recognizeColumn,
  type LeadField,
} from '@/lib/import-mapping'
import { cn } from '@/lib/utils'

type Destination = 'leads' | 'klanten'
type FieldChoice = LeadField | 'ignore'

export function ImportWizard() {
  const router = useRouter()
  const { team } = useSession()
  const [step, setStep] = React.useState<1 | 2 | 3>(1)
  const [fileName, setFileName] = React.useState<string>()
  const [headers, setHeaders] = React.useState<string[]>([])
  const [rows, setRows] = React.useState<Record<string, unknown>[]>([])
  const [mapping, setMapping] = React.useState<Record<string, FieldChoice>>({})
  const [destination, setDestination] = React.useState<Destination>('leads')
  const [assignedTo, setAssignedTo] = React.useState<string>('none')
  const [importing, setImporting] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)

  async function handleFile(file: File) {
    try {
      const buffer = await file.arrayBuffer()
      const workbook = XLSX.read(buffer, { type: 'array' })
      const sheetName = workbook.SheetNames[0]
      const sheet = sheetName ? workbook.Sheets[sheetName] : undefined
      if (!sheet) throw new Error('leeg')
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: '',
      })
      if (json.length === 0) {
        toast.error('Het bestand bevat geen rijen.')
        return
      }
      const cols = Object.keys(json[0] ?? {})
      const autoMapping: Record<string, FieldChoice> = {}
      for (const col of cols) {
        autoMapping[col] = recognizeColumn(col) ?? 'ignore'
      }
      setFileName(file.name)
      setHeaders(cols)
      setRows(json)
      setMapping(autoMapping)
      setStep(2)
    } catch {
      toast.error('Bestand kon niet worden gelezen. Gebruik .xlsx of .csv.')
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) void handleFile(file)
  }

  const buildRecords = React.useCallback(() => {
    const leadRecords = rows
      .map((row) => buildLeadRecord(row, mapping))
      .filter((r): r is Record<string, unknown> => r !== null)

    if (destination === 'leads') return leadRecords

    // Transform to customer-shaped records (name required, drop lead-only fields).
    return leadRecords.map((r) => {
      const customer: Record<string, unknown> = {
        name: r.name ?? r.company,
        company: r.company,
      }
      if (r.location) customer.location = r.location
      if (r.email) customer.email = r.email
      if (r.phone) customer.phone = r.phone
      if (r.notes) customer.notes = r.notes
      return customer
    })
  }, [rows, mapping, destination])

  const validRecords = React.useMemo(() => buildRecords(), [buildRecords])

  async function startImport() {
    setImporting(true)
    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination,
          assignedTo: destination === 'leads' && assignedTo !== 'none' ? assignedTo : null,
          records: validRecords,
        }),
      })
      const data = (await res.json()) as {
        ingevoegd?: number
        overgeslagen?: number
        error?: string
      }
      if (!res.ok) {
        toast.error(data.error ?? 'Importeren is mislukt.')
        return
      }
      const noun = destination === 'klanten' ? 'klanten' : 'leads'
      toast.success(
        `${data.ingevoegd ?? 0} ${noun} geïmporteerd, ${data.overgeslagen ?? 0} overgeslagen.`
      )
      router.push(destination === 'klanten' ? '/klanten' : '/leads')
    } catch {
      toast.error('Importeren is mislukt.')
    } finally {
      setImporting(false)
    }
  }

  return (
    <div>
      <PageHeader title="Importeren" />

      <div className="mb-6 flex items-center gap-2">
        {[1, 2, 3].map((n) => (
          <React.Fragment key={n}>
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'grid size-6 place-items-center rounded-full text-[12px] font-semibold',
                  step >= n ? 'bg-[--blue] text-white' : 'bg-[--border] text-[--text-muted]'
                )}
              >
                {n}
              </span>
              <span
                className={cn(
                  'text-[13px]',
                  step >= n ? 'font-medium text-[--text]' : 'text-[--text-muted]'
                )}
              >
                {n === 1 ? 'Bestand' : n === 2 ? 'Kolommen' : 'Bevestigen'}
              </span>
            </div>
            {n < 3 ? <div className="h-px w-8 bg-[--border]" /> : null}
          </React.Fragment>
        ))}
      </div>

      {step === 1 ? (
        <Card>
          <div
            onDrop={onDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => inputRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-[--border] px-6 py-14 text-center hover:border-[--blue] hover:bg-[--blue-subtle]"
          >
            <UploadCloud className="size-10 text-[--text-faint]" />
            <div>
              <p className="text-[14px] font-medium text-[--text]">
                Sleep een bestand hierheen of klik om te bladeren
              </p>
              <p className="mt-1 text-[12.5px] text-[--text-muted]">
                Ondersteunde formaten: .xlsx en .csv
              </p>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void handleFile(file)
              }}
            />
          </div>
        </Card>
      ) : null}

      {step === 2 ? (
        <div className="flex flex-col gap-4">
          <Card>
            <div className="mb-4 flex items-center gap-2 text-[13px] text-[--text-muted]">
              <FileSpreadsheet className="size-4" />
              {fileName} — {rows.length} rijen
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Bestemming">
                <Select value={destination} onValueChange={(v) => setDestination(v as Destination)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="leads">Leads</SelectItem>
                    <SelectItem value="klanten">Klanten</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              {destination === 'leads' ? (
                <Field label="Standaard toegewezen aan">
                  <Select value={assignedTo} onValueChange={setAssignedTo}>
                    <SelectTrigger>
                      <SelectValue placeholder="Niemand" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Niemand</SelectItem>
                      {team.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              ) : null}
            </div>
          </Card>

          <Card>
            <h3 className="mb-3 text-[14px] font-semibold text-[--text]">
              Kolommen koppelen
            </h3>
            <div className="flex flex-col gap-2">
              {headers.map((header) => (
                <div key={header} className="flex items-center gap-3">
                  <span className="w-1/2 truncate text-[13px] text-[--text]">{header}</span>
                  <ArrowRight className="size-4 shrink-0 text-[--text-faint]" />
                  <div className="w-1/2">
                    <Select
                      value={mapping[header] ?? 'ignore'}
                      onValueChange={(v) =>
                        setMapping((prev) => ({ ...prev, [header]: v as FieldChoice }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ignore">Niet importeren</SelectItem>
                        {LEAD_FIELDS.map((field) => (
                          <SelectItem key={field} value={field}>
                            {LEAD_FIELD_LABELS[field]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-lg bg-[--blue-subtle] px-3 py-2 text-[12.5px] text-[--blue]">
              Leads zonder classificatie worden gemarkeerd als &apos;Nog te
              classificeren&apos;.
            </p>
          </Card>

          <div className="flex justify-between">
            <Button variant="secondary" onClick={() => setStep(1)}>
              <ArrowLeft className="size-4" />
              Terug
            </Button>
            <Button onClick={() => setStep(3)}>
              Volgende
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="flex flex-col gap-4">
          <Card>
            <h3 className="mb-3 text-[14px] font-semibold text-[--text]">Samenvatting</h3>
            <dl className="grid grid-cols-2 gap-y-2 text-[13px]">
              <dt className="text-[--text-muted]">Bestand</dt>
              <dd className="text-[--text]">{fileName}</dd>
              <dt className="text-[--text-muted]">Bestemming</dt>
              <dd className="text-[--text]">
                {destination === 'klanten' ? 'Klanten' : 'Leads'}
              </dd>
              <dt className="text-[--text-muted]">Geldige rijen</dt>
              <dd className="text-[--text]">{validRecords.length}</dd>
              <dt className="text-[--text-muted]">Gekoppelde kolommen</dt>
              <dd className="text-[--text]">
                {Object.values(mapping).filter((m) => m !== 'ignore').length}
              </dd>
            </dl>
          </Card>

          <div className="flex justify-between">
            <Button variant="secondary" onClick={() => setStep(2)}>
              <ArrowLeft className="size-4" />
              Terug
            </Button>
            <Button onClick={startImport} disabled={importing || validRecords.length === 0}>
              {importing ? 'Bezig met importeren…' : 'Importeren starten'}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
