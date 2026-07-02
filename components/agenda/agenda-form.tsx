'use client'

import * as React from 'react'
import { useForm, Controller } from 'react-hook-form'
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
import { Field } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LeadCombobox } from '@/components/leads/lead-combobox'
import { AGENDA_TYPE_LABELS, AGENDA_TYPE_OPTIONS } from '@/lib/constants'
import { createAgendaItem } from '@/lib/mutations'
import { queryKeys, useLeads } from '@/lib/queries'
import { useSession } from '@/components/providers/session-provider'
import type { AgendaType } from '@/lib/types'

const schema = z.object({
  type: z.enum(['bellen', 'email', 'bezoek', 'vergadering', 'overig']),
  lead_id: z.string().optional(),
  date: z.string().min(1, 'Kies een datum'),
  time: z.string().min(1, 'Kies een tijd'),
  assigned_to: z.string().min(1, 'Wijs de actie toe'),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export function AgendaForm({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { organization, profile, team } = useSession()
  const queryClient = useQueryClient()
  const { data: leads } = useLeads()
  const [saving, setSaving] = React.useState(false)

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: 'bellen',
      assigned_to: profile.id,
    },
  })

  React.useEffect(() => {
    if (!open) return
    const now = new Date()
    reset({
      type: 'bellen',
      lead_id: undefined,
      date: now.toISOString().slice(0, 10),
      time: '09:00',
      assigned_to: profile.id,
      notes: '',
    })
  }, [open, profile.id, reset])

  async function onSubmit(values: FormValues) {
    setSaving(true)
    const plannedAt = new Date(`${values.date}T${values.time}`).toISOString()
    const leadName = leads?.find((l) => l.id === values.lead_id)?.company
    try {
      await createAgendaItem(
        organization.id,
        profile.id,
        {
          type: values.type,
          planned_at: plannedAt,
          lead_id: values.lead_id || null,
          assigned_to: values.assigned_to,
          notes: values.notes || null,
        },
        leadName
      )
      toast.success('Actie ingepland.')
      await queryClient.invalidateQueries({ queryKey: queryKeys.agenda })
      await queryClient.invalidateQueries({ queryKey: queryKeys.activities })
      onOpenChange(false)
    } catch {
      toast.error('Inplannen is mislukt. Probeer het opnieuw.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Actie inplannen</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
          <SheetBody className="space-y-4">
            <Field label="Type">
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {AGENDA_TYPE_OPTIONS.map((t: AgendaType) => (
                        <SelectItem key={t} value={t}>
                          {AGENDA_TYPE_LABELS[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <Field label="Lead">
              <Controller
                control={control}
                name="lead_id"
                render={({ field }) => (
                  <LeadCombobox
                    leads={leads ?? []}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Datum" error={errors.date?.message}>
                <Input type="date" {...register('date')} />
              </Field>
              <Field label="Tijd" error={errors.time?.message}>
                <Input type="time" {...register('time')} />
              </Field>
            </div>

            <Field label="Toegewezen aan" error={errors.assigned_to?.message}>
              <Controller
                control={control}
                name="assigned_to"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Kies teamlid" />
                    </SelectTrigger>
                    <SelectContent>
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

            <Field label="Notitie">
              <Textarea rows={3} {...register('notes')} />
            </Field>
          </SheetBody>
          <SheetFooter>
            <Button type="submit" disabled={saving}>
              {saving ? 'Bezig…' : 'Inplannen'}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
