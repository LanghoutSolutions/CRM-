'use client'

import * as React from 'react'
import { Download, Plus, Search, Users } from 'lucide-react'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EmptyState } from '@/components/ui/empty-state'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { CustomerSheet } from './customer-sheet'
import { useCustomers } from '@/lib/queries'
import { exportCustomers } from '@/lib/export'
import { formatDate } from '@/lib/utils'
import type { Customer } from '@/lib/types'

export function KlantenView() {
  const { data: customers, isLoading } = useCustomers()
  const [search, setSearch] = React.useState('')
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Customer | null>(null)

  const all = React.useMemo(() => customers ?? [], [customers])
  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return all
    return all.filter((c) =>
      [c.name, c.company, c.location, c.email, c.phone]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    )
  }, [all, search])

  function openAdd() {
    setEditing(null)
    setSheetOpen(true)
  }
  function openEdit(customer: Customer) {
    setEditing(customer)
    setSheetOpen(true)
  }

  return (
    <div>
      <PageHeader title="Klanten" count={all.length}>
        <Button
          variant="secondary"
          onClick={() => exportCustomers(filtered)}
          disabled={filtered.length === 0}
        >
          <Download className="size-4" />
          Exporteren
        </Button>
        <Button onClick={openAdd}>
          <Plus className="size-4" />
          Klant toevoegen
        </Button>
      </PageHeader>

      <div className="relative mb-4 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[--text-faint]" />
        <Input
          placeholder="Zoeken op naam, bedrijf, plaats…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {isLoading ? (
        <p className="py-12 text-center text-[13px] text-[--text-muted]">
          Klanten laden…
        </p>
      ) : all.length === 0 ? (
        <EmptyState
          icon={<Users className="size-8" />}
          title="Nog geen klanten. Voeg je eerste klant toe."
          action={
            <Button onClick={openAdd}>
              <Plus className="size-4" />
              Klant toevoegen
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState title="Geen klanten gevonden" description="Pas je zoekopdracht aan." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[--border] bg-white">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="sticky left-0 z-10 bg-white">Naam</TableHead>
                <TableHead>Bedrijf</TableHead>
                <TableHead>Plaats</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Telefoon</TableHead>
                <TableHead>Klant sinds</TableHead>
                <TableHead>Acties</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => (
                <TableRow key={c.id} className="cursor-pointer" onClick={() => openEdit(c)}>
                  <TableCell className="sticky left-0 z-10 bg-white font-medium">
                    {c.name}
                  </TableCell>
                  <TableCell className="text-[--text-muted]">{c.company ?? '—'}</TableCell>
                  <TableCell className="text-[--text-muted]">{c.location ?? '—'}</TableCell>
                  <TableCell className="text-[--text-muted]">{c.email ?? '—'}</TableCell>
                  <TableCell className="text-[--text-muted]">{c.phone ?? '—'}</TableCell>
                  <TableCell className="text-[--text-muted]">
                    {c.customer_since ? formatDate(c.customer_since) : '—'}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(c)}>
                      Bewerken
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <CustomerSheet open={sheetOpen} onOpenChange={setSheetOpen} customer={editing} />
    </div>
  )
}
