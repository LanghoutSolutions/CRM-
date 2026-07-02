'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import { Mail, X } from 'lucide-react'
import { PageHeader } from '@/components/layout/page-header'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field } from '@/components/ui/field'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useTeam, useInvitations, queryKeys } from '@/lib/queries'
import { useSession } from '@/components/providers/session-provider'
import { createClient } from '@/utils/supabase/client'
import { formatDate } from '@/lib/utils'

export function InstellingenView() {
  const { organization, profile } = useSession()
  const queryClient = useQueryClient()
  const { data: team } = useTeam()
  const { data: invitations } = useInvitations()

  const isOwner = profile.role === 'owner'

  const [orgName, setOrgName] = React.useState(organization.name)
  const [savingOrg, setSavingOrg] = React.useState(false)

  const [inviteOpen, setInviteOpen] = React.useState(false)
  const [inviteEmail, setInviteEmail] = React.useState('')
  const [inviting, setInviting] = React.useState(false)

  const [newPassword, setNewPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [savingPassword, setSavingPassword] = React.useState(false)

  async function changePassword() {
    if (newPassword.length < 8) {
      toast.error('Wachtwoord moet minimaal 8 tekens bevatten.')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('De wachtwoorden komen niet overeen.')
      return
    }
    setSavingPassword(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    setSavingPassword(false)
    if (error) {
      toast.error('Wachtwoord wijzigen is mislukt.', { description: error.message })
      return
    }
    setNewPassword('')
    setConfirmPassword('')
    toast.success('Wachtwoord gewijzigd.')
  }

  async function saveOrg() {
    setSavingOrg(true)
    const supabase = createClient()
    const { error } = await supabase
      .from('organizations')
      .update({ name: orgName })
      .eq('id', organization.id)
    setSavingOrg(false)
    if (error) {
      toast.error('Opslaan is mislukt.')
      return
    }
    toast.success('Organisatie bijgewerkt.')
  }

  async function approveMember(id: string) {
    const supabase = createClient()
    const { error } = await supabase
      .from('profiles')
      .update({ approved: true })
      .eq('id', id)
    if (error) {
      toast.error('Goedkeuren is mislukt.', { description: error.message })
      return
    }
    toast.success('Teamlid goedgekeurd.')
    await queryClient.invalidateQueries({ queryKey: queryKeys.team })
  }

  async function sendInvite() {
    if (!inviteEmail.trim()) return
    setInviting(true)
    const res = await fetch('/api/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: inviteEmail.trim() }),
    })
    const data = (await res.json()) as { error?: string; link?: string }
    setInviting(false)
    if (!res.ok) {
      toast.error(data.error ?? 'Uitnodigen is mislukt.')
      return
    }
    if (data.link) {
      await navigator.clipboard?.writeText(data.link).catch(() => undefined)
      toast.success('Uitnodiging aangemaakt. De link is gekopieerd naar je klembord.')
    } else {
      toast.success('Uitnodiging verstuurd.')
    }
    setInviteEmail('')
    setInviteOpen(false)
    await queryClient.invalidateQueries({ queryKey: queryKeys.invitations })
  }

  async function revokeInvite(id: string) {
    const res = await fetch(`/api/invite/${id}`, { method: 'DELETE' })
    if (!res.ok) {
      toast.error('Intrekken is mislukt.')
      return
    }
    toast.success('Uitnodiging ingetrokken.')
    await queryClient.invalidateQueries({ queryKey: queryKeys.invitations })
  }

  return (
    <div>
      <PageHeader title="Instellingen" />

      <Tabs defaultValue="organisatie">
        <TabsList>
          <TabsTrigger value="organisatie">Organisatie</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
        </TabsList>

        <TabsContent value="organisatie">
          <Card className="max-w-lg">
            <CardHeader className="mb-4">
              <CardTitle>Organisatiegegevens</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Field label="Organisatienaam">
                <Input
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  disabled={!isOwner}
                />
              </Field>
              <div className="flex items-center gap-2">
                <span className="text-[12.5px] font-medium text-[--text]">Plan</span>
                <span className="rounded-full bg-[--blue-light] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[--blue]">
                  {organization.plan === 'pro' ? 'Pro' : 'Gratis'}
                </span>
              </div>
              <Field label="Slug (niet wijzigbaar)">
                <Input value={organization.slug} readOnly disabled />
              </Field>
              {isOwner ? (
                <div>
                  <Button onClick={saveOrg} disabled={savingOrg || orgName.trim() === ''}>
                    {savingOrg ? 'Bezig…' : 'Opslaan'}
                  </Button>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card className="mt-4 max-w-lg">
            <CardHeader className="mb-4">
              <CardTitle>Wachtwoord wijzigen</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Field label="Nieuw wachtwoord">
                <Input
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimaal 8 tekens"
                />
              </Field>
              <Field label="Herhaal wachtwoord">
                <Input
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </Field>
              <div>
                <Button
                  onClick={changePassword}
                  disabled={savingPassword || newPassword === ''}
                >
                  {savingPassword ? 'Bezig…' : 'Wachtwoord wijzigen'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team">
          <div className="flex flex-col gap-4">
            {isOwner && (team ?? []).some((m) => m.approved === false) ? (
              <Card className="border-[--warning]/40 bg-[--warning-bg]/30">
                <CardHeader className="mb-3">
                  <CardTitle>In afwachting van goedkeuring</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-col gap-2">
                    {(team ?? [])
                      .filter((m) => m.approved === false)
                      .map((member) => (
                        <li
                          key={member.id}
                          className="flex items-center justify-between gap-3 rounded-lg border border-[--border] bg-white px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-medium text-[--text]">
                              {member.name}
                            </p>
                            <p className="truncate text-[11.5px] text-[--text-faint]">
                              {member.email} · aangemeld {formatDate(member.created_at)}
                            </p>
                          </div>
                          <Button size="sm" onClick={() => approveMember(member.id)}>
                            Goedkeuren
                          </Button>
                        </li>
                      ))}
                  </ul>
                </CardContent>
              </Card>
            ) : null}

            <Card>
              <div className="mb-4 flex items-center justify-between">
                <CardTitle>Teamleden</CardTitle>
                {isOwner ? (
                  <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
                    <DialogTrigger asChild>
                      <Button>
                        <Mail className="size-4" />
                        Collega uitnodigen
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Collega uitnodigen</DialogTitle>
                      </DialogHeader>
                      <Field label="E-mailadres">
                        <Input
                          type="email"
                          value={inviteEmail}
                          onChange={(e) => setInviteEmail(e.target.value)}
                          placeholder="collega@bedrijf.nl"
                        />
                      </Field>
                      <DialogFooter>
                        <Button
                          variant="secondary"
                          onClick={() => setInviteOpen(false)}
                        >
                          Annuleren
                        </Button>
                        <Button onClick={sendInvite} disabled={inviting}>
                          {inviting ? 'Bezig…' : 'Uitnodiging versturen'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                ) : null}
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Naam</TableHead>
                      <TableHead>E-mail</TableHead>
                      <TableHead>Rol</TableHead>
                      <TableHead>Lid sinds</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(team ?? [])
                      .filter((member) => member.approved !== false)
                      .map((member) => (
                      <TableRow key={member.id}>
                        <TableCell className="font-medium">{member.name}</TableCell>
                        <TableCell className="text-[--text-muted]">
                          {member.email}
                        </TableCell>
                        <TableCell>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            {member.role === 'owner' ? 'Eigenaar' : 'Teamlid'}
                          </span>
                        </TableCell>
                        <TableCell className="text-[--text-muted]">
                          {formatDate(member.created_at)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>

            {isOwner && (invitations ?? []).length > 0 ? (
              <Card>
                <CardHeader className="mb-3">
                  <CardTitle>Openstaande uitnodigingen</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-col gap-2">
                    {(invitations ?? []).map((inv) => (
                      <li
                        key={inv.id}
                        className="flex items-center justify-between rounded-lg border border-[--border] px-3 py-2"
                      >
                        <div>
                          <p className="text-[13px] text-[--text]">{inv.email}</p>
                          <p className="text-[11.5px] text-[--text-faint]">
                            Verloopt {formatDate(inv.expires_at)}
                          </p>
                        </div>
                        <Button
                          variant="ghostDanger"
                          size="sm"
                          onClick={() => revokeInvite(inv.id)}
                        >
                          <X className="size-4" />
                          Intrekken
                        </Button>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ) : null}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
