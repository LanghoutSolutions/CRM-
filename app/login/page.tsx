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
  email: z.string().email('Voer een geldig e-mailadres in'),
  password: z.string().min(1, 'Voer je wachtwoord in'),
})

type FormValues = z.infer<typeof schema>

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = React.useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormValues) {
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    })
    setLoading(false)

    if (error) {
      console.error('Inloggen mislukt:', error)
      toast.error('Inloggen mislukt. Controleer je e-mailadres en wachtwoord.', {
        description: error.message,
      })
      return
    }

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
            Welkom terug
          </h1>
          <p className="mb-5 text-[13px] text-[--text-muted]">
            Log in om verder te gaan.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <Field label="E-mailadres" htmlFor="email" error={errors.email?.message}>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="jij@bedrijf.nl"
                {...register('email')}
              />
            </Field>
            <Field
              label="Wachtwoord"
              htmlFor="password"
              error={errors.password?.message}
            >
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                {...register('password')}
              />
            </Field>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Bezig met inloggen…' : 'Inloggen'}
            </Button>
          </form>
        </div>

        <p className="mt-4 text-center text-[13px] text-[--text-muted]">
          Nog geen account?{' '}
          <Link href="/signup" className="font-medium text-[--blue] hover:underline">
            Account aanmaken
          </Link>
        </p>
      </div>
    </div>
  )
}
