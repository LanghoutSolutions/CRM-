'use client'

import * as React from 'react'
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
  password: z.string().min(8, 'Wachtwoord moet minimaal 8 tekens bevatten'),
})

type FormValues = z.infer<typeof schema>

export function AcceptInviteForm({ token }: { token: string }) {
  const router = useRouter()
  const [loading, setLoading] = React.useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormValues) {
    setLoading(true)
    const res = await fetch('/api/invite/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, ...values }),
    })

    const data = (await res.json()) as { error?: string; email?: string }

    if (!res.ok || !data.email) {
      setLoading(false)
      toast.error(data.error ?? 'Er ging iets mis.')
      return
    }

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: values.password,
    })
    setLoading(false)

    if (error) {
      toast.error('Account aangemaakt, maar inloggen is mislukt. Log handmatig in.')
      router.push('/login')
      return
    }

    toast.success('Welkom bij het team!')
    router.push('/')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Field label="Naam" htmlFor="name" error={errors.name?.message}>
        <Input id="name" {...register('name')} />
      </Field>
      <Field label="Wachtwoord" htmlFor="password" error={errors.password?.message}>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          {...register('password')}
        />
      </Field>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Bezig…' : 'Deelnemen'}
      </Button>
    </form>
  )
}
