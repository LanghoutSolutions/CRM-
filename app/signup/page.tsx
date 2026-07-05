'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field } from '@/components/ui/field'

const schema = z.object({
  name: z.string().min(2, 'Voer je naam in'),
  email: z.string().email('Voer een geldig e-mailadres in'),
  password: z.string().min(8, 'Wachtwoord moet minimaal 8 tekens bevatten'),
})

type FormValues = z.infer<typeof schema>

export default function SignupPage() {
  const router = useRouter()
  const [loading, setLoading] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormValues) {
    setLoading(true)
    setFormError(null)

    let res: Response
    try {
      res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
    } catch {
      setLoading(false)
      const msg = 'Kan de server niet bereiken. Controleer je internetverbinding.'
      setFormError(msg)
      toast.error(msg)
      return
    }

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean
      signedIn?: boolean
      approved?: boolean
      error?: string
      detail?: string
    }

    if (!res.ok) {
      setLoading(false)
      console.error('Signup mislukt:', res.status, data)
      const msg =
        data.error ??
        (res.status >= 500
          ? 'Er ging iets mis aan onze kant. Probeer het later opnieuw.'
          : 'Aanmelden is mislukt. Controleer je gegevens en probeer opnieuw.')
      setFormError(data.detail ? `${msg} (${data.detail})` : msg)
      toast.error(msg, { description: data.detail ?? undefined })
      return
    }

    // Ensure a session exists (server already signed in; fall back to client).
    if (!data.signedIn) {
      const supabase = createClient()
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      })
      if (signInError) {
        setLoading(false)
        console.error('Automatische inlog mislukt:', signInError)
        toast.error('Account aangemaakt, maar automatisch inloggen is mislukt.', {
          description: signInError.message,
        })
        router.push('/login')
        return
      }
    }

    setLoading(false)
    if (data.approved) {
      toast.success('Account aangemaakt. Welkom!')
    } else {
      toast.success('Account aangemaakt. Je account wacht op goedkeuring.')
    }
    // The dashboard layout routes approved users into the app and unapproved
    // users to the "wacht op goedkeuring" screen.
    router.push('/')
    router.refresh()
  }

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[--surface] px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          <div className="grid size-8 place-items-center rounded-lg bg-[--blue] text-[15px] font-bold text-white">
            C
          </div>
          <span className="text-[17px] font-semibold text-[--text]">CRM</span>
        </div>

        <div className="rounded-xl border border-[--border] bg-white p-6">
          <h1 className="mb-1 text-[20px] font-semibold text-[--text]">
            Account aanmaken
          </h1>
          <p className="mb-5 text-[13px] text-[--text-muted]">
            Maak een account aan. Nieuwe accounts worden eerst door een beheerder
            goedgekeurd voordat je toegang krijgt.
          </p>

          {formError ? (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-[--danger] bg-[--danger-bg] px-3 py-2 text-[13px] text-[#991B1B]"
            >
              {formError}
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <Field label="Naam" htmlFor="name" error={errors.name?.message}>
              <Input id="name" {...register('name')} />
            </Field>
            <Field label="E-mailadres" htmlFor="email" error={errors.email?.message}>
              <Input id="email" type="email" {...register('email')} />
            </Field>
            <Field
              label="Wachtwoord"
              htmlFor="password"
              error={errors.password?.message}
            >
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                {...register('password')}
              />
            </Field>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Bezig…' : 'Account aanmaken'}
            </Button>
          </form>
        </div>

        <p className="mt-4 text-center text-[13px] text-[--text-muted]">
          Al een account?{' '}
          <Link href="/login" className="font-medium text-[--blue] hover:underline">
            Inloggen
          </Link>
        </p>
      </div>
    </div>
  )
}
