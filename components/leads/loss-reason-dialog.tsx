'use client'

import * as React from 'react'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Field } from '@/components/ui/field'
import { LOSS_REASON_OPTIONS } from '@/lib/constants'
import type { LossReason } from '@/lib/types'

interface LossReasonDialogProps {
  open: boolean
  /** Number of leads affected — enables shared wording for bulk actions. */
  count?: number
  onConfirm: (reason: LossReason) => void
  onCancel: () => void
}

/**
 * Required loss-reason prompt shown whenever a lead moves to "Verloren" via
 * drag-and-drop or a bulk action. The inline lead sheet uses its own field.
 */
export function LossReasonDialog({
  open,
  count = 1,
  onConfirm,
  onCancel,
}: LossReasonDialogProps) {
  const [reason, setReason] = React.useState<LossReason | ''>('')
  const [error, setError] = React.useState<string>()

  React.useEffect(() => {
    if (open) {
      setReason('')
      setError(undefined)
    }
  }, [open])

  function handleConfirm() {
    if (!reason) {
      setError('Kies een reden van verlies.')
      return
    }
    onConfirm(reason)
  }

  return (
    <AlertDialog open={open}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Wat is de reden van verlies?</AlertDialogTitle>
          <AlertDialogDescription>
            {count > 1
              ? `Deze reden wordt toegepast op ${count} leads.`
              : 'Geef aan waarom deze lead verloren is.'}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <Field error={error}>
          <Select
            value={reason || undefined}
            onValueChange={(v) => {
              setReason(v as LossReason)
              setError(undefined)
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Kies een reden" />
            </SelectTrigger>
            <SelectContent>
              {LOSS_REASON_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <AlertDialogFooter>
          <Button variant="secondary" onClick={onCancel}>
            Annuleren
          </Button>
          <Button onClick={handleConfirm}>Opslaan</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
