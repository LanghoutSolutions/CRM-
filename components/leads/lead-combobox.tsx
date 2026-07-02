'use client'

import * as React from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { cn } from '@/lib/utils'
import type { Lead } from '@/lib/types'

interface LeadComboboxProps {
  leads: Lead[]
  value?: string
  onChange: (leadId: string | undefined) => void
  placeholder?: string
}

export function LeadCombobox({
  leads,
  value,
  onChange,
  placeholder = 'Koppel een lead',
}: LeadComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const selected = leads.find((l) => l.id === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center justify-between gap-2 rounded-lg border border-[--border] bg-white px-3 py-2 text-[13.5px] text-[--text] focus:outline-none focus:ring-2 focus:ring-[--blue]"
        >
          <span className={selected ? '' : 'text-[--text-faint]'}>
            {selected ? selected.company : placeholder}
          </span>
          <ChevronsUpDown className="size-4 opacity-60" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
          <CommandInput placeholder="Zoek een lead…" />
          <CommandList>
            <CommandEmpty>Geen lead gevonden.</CommandEmpty>
            <CommandGroup>
              {leads.map((lead) => (
                <CommandItem
                  key={lead.id}
                  value={`${lead.company} ${lead.name ?? ''}`}
                  onSelect={() => {
                    onChange(lead.id === value ? undefined : lead.id)
                    setOpen(false)
                  }}
                >
                  <Check
                    className={cn(
                      'size-4',
                      value === lead.id ? 'opacity-100 text-[--blue]' : 'opacity-0'
                    )}
                  />
                  <span className="truncate">{lead.company}</span>
                  {lead.name ? (
                    <span className="ml-auto truncate text-[11px] text-[--text-faint]">
                      {lead.name}
                    </span>
                  ) : null}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
