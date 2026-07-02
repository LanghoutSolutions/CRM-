'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/utils/supabase/client'
import type {
  Activity,
  AgendaItem,
  Customer,
  Invitation,
  Lead,
  Profile,
} from '@/lib/types'

export const queryKeys = {
  leads: ['leads'] as const,
  customers: ['customers'] as const,
  agenda: ['agenda'] as const,
  activities: ['activities'] as const,
  team: ['team'] as const,
  invitations: ['invitations'] as const,
  dashboard: ['dashboard'] as const,
}

export function useLeads() {
  return useQuery({
    queryKey: queryKeys.leads,
    queryFn: async (): Promise<Lead[]> => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []) as Lead[]
    },
  })
}

export function useCustomers() {
  return useQuery({
    queryKey: queryKeys.customers,
    queryFn: async (): Promise<Customer[]> => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []) as Customer[]
    },
  })
}

export function useAgendaItems() {
  return useQuery({
    queryKey: queryKeys.agenda,
    queryFn: async (): Promise<AgendaItem[]> => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('agenda_items')
        .select(
          '*, lead:leads(id, company), assignee:profiles!agenda_items_assigned_to_fkey(id, name)'
        )
        .order('planned_at', { ascending: true })
      if (error) throw error
      return (data ?? []) as AgendaItem[]
    },
  })
}

export function useActivities(limit = 15) {
  return useQuery({
    queryKey: [...queryKeys.activities, limit],
    queryFn: async (): Promise<Activity[]> => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('activities')
        .select('*, user:profiles(id, name)')
        .order('created_at', { ascending: false })
        .limit(limit)
      if (error) throw error
      return (data ?? []) as Activity[]
    },
  })
}

export function useInvitations() {
  return useQuery({
    queryKey: queryKeys.invitations,
    queryFn: async (): Promise<Invitation[]> => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('invitations')
        .select('*')
        .is('accepted_at', null)
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []) as Invitation[]
    },
  })
}

export function useTeam() {
  return useQuery({
    queryKey: queryKeys.team,
    queryFn: async (): Promise<Profile[]> => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: true })
      if (error) throw error
      return (data ?? []) as Profile[]
    },
  })
}
