'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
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
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { createCustomer, deleteCustomer, updateCustomer } from '@/lib/mutations'
import { queryKeys } from '@/lib/queries'
import { useSession } from '@/components/providers/session-provider'
import type { Customer } from '@/lib/types'

const schema = z.object({
  name: z.string().min(1, 'Naam is verplicht'),
  company: z.string().optional(),
  location: z.string().optional(),
  email: z.string().email('Voer een geldig e-mailadres in').optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  customer_since: z.string().optional(),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface CustomerSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customer: Customer | null
}

export function CustomerSheet({ open, onOpenChange, customer }: CustomerSheetProps) {
  const { organization } = useSession()
  const queryClient = useQueryClient()
  const [saving, setSaving] = React.useState(false)
  const [confirmDelete, setConfirmDelete] = React.useState(false)
  const isEdit = !!customer

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  React.useEffect(() => {
    if (!open) return
    reset({
      name: customer?.name ?? '',
      company: customer?.company ?? '',
      location: customer?.location ?? '',
      email: customer?.email ?? '',
      phone: customer?.phone ?? '',
      address: customer?.address ?? '',
      customer_since: customer?.customer_since ?? '',
      notes: customer?.notes ?? '',
    })
  }, [open, customer, reset])

  async function onSubmit(values: FormValues) {
    setSaving(true)
    const payload = {
      name: values.name,
      company: values.company || undefined,
      location: values.location || undefined,
      email: values.email || undefined,
      phone: values.phone || undefined,
      address: values.address || undefined,
      customer_since: values.customer_since || undefined,
      notes: values.notes || undefined,
    }
    try {
      if (isEdit && customer) {
        await updateCustomer(customer.id, payload)
        toast.success('Klant bijgewerkt.')
      } else {
        await createCustomer(organization.id, payload)
        toast.success('Klant toegevoegd.')
      }
      await queryClient.invalidateQueries({ queryKey: queryKeys.customers })
      onOpenChange(false)
    } catch {
      toast.error('Opslaan is mislukt. Probeer het opnieuw.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!customer) return
    try {
      await deleteCustomer(customer)
      toast.success('Klant verwijderd.')
      await queryClient.invalidateQueries({ queryKey: queryKeys.customers })
      onOpenChange(false)
    } catch {
      toast.error('Verwijderen is mislukt.')
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{isEdit ? customer?.name : 'Klant toevoegen'}</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
          <SheetBody className="space-y-4">
            <Field label="Naam" error={errors.name?.message}>
              <Input {...register('name')} />
            </Field>
            <Field label="Bedrijfsnaam">
              <Input {...register('company')} />
            </Field>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Plaats">
                <Input {...register('location')} />
              </Field>
              <Field label="Telefoonnummer">
                <Input {...register('phone')} />
              </Field>
              <Field label="E-mailadres" error={errors.email?.message}>
                <Input type="email" {...register('email')} />
              </Field>
              <Field label="Klant sinds">
                <Input type="date" {...register('customer_since')} />
              </Field>
            </div>
            <Field label="Adres">
              <Input {...register('address')} />
            </Field>
            <Field label="Notities">
              <Textarea rows={4} {...register('notes')} />
            </Field>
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
        description="Deze klant wordt permanent verwijderd. Dit kan niet ongedaan worden gemaakt."
      />
    </Sheet>
  )
}
