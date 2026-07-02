'use client'

import * as React from 'react'
import { useForm, Controller, type Control, type Path } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetBody,
  SheetFooter,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Field } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import {
  CONTACT_STATUS_OPTIONS,
  INDUSTRY_OPTIONS,
  LOSS_REASON_OPTIONS,
  STAGE_LABELS,
  STAGE_ORDER,
  CLASSIFICATION_LABELS,
  CLASSIFICATION_OPTIONS,
} from '@/lib/constants'
import { createLead, deleteLead, updateLead } from '@/lib/mutations'
import { queryKeys, useActivities } from '@/lib/queries'
import { useSession } from '@/components/providers/session-provider'
import { formatRelative } from '@/lib/utils'
import type { Lead } from '@/lib/types'

const UNASSIGNED = '__none__'

const schema = z
  .object({
    company: z.string().min(1, 'Bedrijfsnaam is verplicht'),
    name: z.string().optional(),
    location: z.string().optional(),
    phone: z.string().optional(),
    email: z
      .string()
      .email('Voer een geldig e-mailadres in')
      .optional()
      .or(z.literal('')),
    has_website: z.boolean(),
    industry: z.string().optional(),
    stage: z.enum(['new', 'contacted', 'qualified', 'proposal', 'won', 'lost']),
    classification: z.enum(['A', 'B', 'C']).optional(),
    contact_status: z.string().optional(),
    assigned_to: z.string().optional(),
    value: z.coerce.number().min(0, 'Waarde kan niet negatief zijn'),
    source: z.string().optional(),
    notes: z.string().optional(),
    loss_reason: z
      .enum([
        'te_duur',
        'concurrent',
        'geen_interesse',
        'geen_reactie',
        'verkeerd_moment',
        'geen_budget',
        'anders',
      ])
      .optional(),
  })
  .refine((data) => data.stage !== 'lost' || !!data.loss_reason, {
    message: 'Reden van verlies is verplicht',
    path: ['loss_reason'],
  })

type FormValues = z.infer<typeof schema>

interface LeadSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  lead: Lead | null
}

export function LeadSheet({ open, onOpenChange, lead }: LeadSheetProps) {
  const { organization, team } = useSession()
  const queryClient = useQueryClient()
  const [saving, setSaving] = React.useState(false)
  const [confirmDelete, setConfirmDelete] = React.useState(false)
  const { data: activities } = useActivities(50)

  const isEdit = !!lead

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      company: '',
      has_website: false,
      stage: 'new',
      value: 0,
    },
  })

  React.useEffect(() => {
    if (!open) return
    reset({
      company: lead?.company ?? '',
      name: lead?.name ?? '',
      location: lead?.location ?? '',
      phone: lead?.phone ?? '',
      email: lead?.email ?? '',
      has_website: lead?.has_website ?? false,
      industry: lead?.industry ?? undefined,
      stage: lead?.stage ?? 'new',
      classification: lead?.classification ?? undefined,
      contact_status: lead?.contact_status ?? undefined,
      assigned_to: lead?.assigned_to ?? undefined,
      value: lead?.value ?? 0,
      source: lead?.source ?? '',
      notes: lead?.notes ?? '',
      loss_reason: lead?.loss_reason ?? undefined,
    })
  }, [open, lead, reset])

  const stage = watch('stage')

  async function onSubmit(values: FormValues) {
    setSaving(true)
    const payload = {
      company: values.company,
      name: values.name || undefined,
      location: values.location || undefined,
      phone: values.phone || undefined,
      email: values.email || undefined,
      has_website: values.has_website,
      industry: values.industry || undefined,
      stage: values.stage,
      classification: values.classification,
      contact_status: values.contact_status || undefined,
      assigned_to: values.assigned_to || undefined,
      value: values.value,
      source: values.source || undefined,
      notes: values.notes || undefined,
      loss_reason: values.stage === 'lost' ? values.loss_reason : undefined,
    }

    try {
      if (isEdit && lead) {
        await updateLead(lead, payload)
        toast.success('Lead bijgewerkt.')
      } else {
        await createLead(organization.id, payload)
        toast.success('Lead toegevoegd.')
      }
      await queryClient.invalidateQueries({ queryKey: queryKeys.leads })
      await queryClient.invalidateQueries({ queryKey: queryKeys.activities })
      onOpenChange(false)
    } catch {
      toast.error('Opslaan is mislukt. Probeer het opnieuw.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!lead) return
    try {
      await deleteLead(lead)
      toast.success('Lead verwijderd.')
      await queryClient.invalidateQueries({ queryKey: queryKeys.leads })
      onOpenChange(false)
    } catch {
      toast.error('Verwijderen is mislukt.')
    }
  }

  const leadActivities = (activities ?? []).filter(
    (a) => lead && a.entity_type === 'lead' && a.entity_id === lead.id
  )

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{isEdit ? lead?.company : 'Lead toevoegen'}</SheetTitle>
        </SheetHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <SheetBody className="space-y-6">
            <Section title="Bedrijfsgegevens">
              <Field label="Bedrijfsnaam" error={errors.company?.message}>
                <Input {...register('company')} />
              </Field>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Contactpersoon">
                  <Input {...register('name')} />
                </Field>
                <Field label="Plaats">
                  <Input {...register('location')} />
                </Field>
                <Field label="Telefoon">
                  <Input {...register('phone')} />
                </Field>
                <Field label="E-mail" error={errors.email?.message}>
                  <Input type="email" {...register('email')} />
                </Field>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[--border] px-3 py-2">
                <span className="text-[13px] text-[--text]">Heeft een website</span>
                <Controller
                  control={control}
                  name="has_website"
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>
              <Field label="Branche">
                <SelectField
                  control={control}
                  name="industry"
                  placeholder="Kies een branche"
                  options={INDUSTRY_OPTIONS.map((i) => ({ value: i, label: i }))}
                />
              </Field>
            </Section>

            <Section title="Pipeline">
              <Field label="Fase">
                <Controller
                  control={control}
                  name="stage"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STAGE_ORDER.map((s) => (
                          <SelectItem key={s} value={s}>
                            {STAGE_LABELS[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
              {stage === 'lost' ? (
                <Field label="Reden van verlies" error={errors.loss_reason?.message}>
                  <SelectField
                    control={control}
                    name="loss_reason"
                    placeholder="Kies een reden"
                    options={LOSS_REASON_OPTIONS}
                  />
                </Field>
              ) : null}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Classificatie">
                  <SelectField
                    control={control}
                    name="classification"
                    placeholder="Nog te classificeren"
                    options={CLASSIFICATION_OPTIONS.map((c) => ({
                      value: c,
                      label: CLASSIFICATION_LABELS[c],
                    }))}
                  />
                </Field>
                <Field label="Contactstatus">
                  <SelectField
                    control={control}
                    name="contact_status"
                    placeholder="Kies status"
                    options={CONTACT_STATUS_OPTIONS.map((s) => ({ value: s, label: s }))}
                  />
                </Field>
              </div>
              <Field label="Toegewezen aan">
                <Controller
                  control={control}
                  name="assigned_to"
                  render={({ field }) => (
                    <Select
                      value={field.value ?? UNASSIGNED}
                      onValueChange={(v) =>
                        field.onChange(v === UNASSIGNED ? undefined : v)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Niet toegewezen" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={UNASSIGNED}>Niet toegewezen</SelectItem>
                        {team.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            </Section>

            <Section title="Financieel">
              <Field label="Waarde (€)" error={errors.value?.message}>
                <Input type="number" min={0} step={100} {...register('value')} />
              </Field>
              <Field label="Bron">
                <Input {...register('source')} placeholder="bijv. website, beurs" />
              </Field>
            </Section>

            <Section title="Notities">
              <Textarea rows={4} {...register('notes')} />
            </Section>

            {isEdit ? (
              <Section title="Activiteit">
                {leadActivities.length === 0 ? (
                  <p className="text-[13px] text-[--text-muted]">
                    Nog geen activiteit voor deze lead.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {leadActivities.slice(0, 10).map((a) => (
                      <li key={a.id} className="flex items-center gap-2 text-[12.5px]">
                        <span className="size-1.5 shrink-0 rounded-full bg-[--blue]" />
                        <span className="text-[--text]">{a.action.replace(/_/g, ' ')}</span>
                        <span className="ml-auto text-[--text-faint]">
                          {formatRelative(a.created_at)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
            ) : null}
          </SheetBody>

          <SheetFooter className="justify-between">
            {isEdit ? (
              <Button
                type="button"
                variant="ghostDanger"
                onClick={() => setConfirmDelete(true)}
              >
                Verwijderen
              </Button>
            ) : (
              <span />
            )}
            <Button type="submit" disabled={saving}>
              {saving ? 'Bezig…' : 'Opslaan'}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        onConfirm={handleDelete}
        description="Deze lead wordt permanent verwijderd. Dit kan niet ongedaan worden gemaakt."
      />
    </Sheet>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-[12px] font-semibold uppercase tracking-wide text-[--text-faint]">
        {title}
      </h3>
      {children}
    </div>
  )
}

// Small generic single-select bound to react-hook-form, treating "" as undefined.
function SelectField({
  control,
  name,
  placeholder,
  options,
}: {
  control: Control<FormValues>
  name: Path<FormValues>
  placeholder: string
  options: { value: string; label: string }[]
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Select
          value={(field.value as string | undefined) ?? undefined}
          onValueChange={field.onChange}
        >
          <SelectTrigger>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    />
  )
}
