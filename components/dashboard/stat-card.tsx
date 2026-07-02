import * as React from 'react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  label: string
  value: string
  icon?: React.ReactNode
  accent?: boolean
}

export function StatCard({ label, value, icon, accent }: StatCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border p-4 lg:p-5',
        accent
          ? 'border-transparent bg-[--navy] text-white'
          : 'border-[--border] bg-white'
      )}
    >
      <div className="flex items-center justify-between">
        <p
          className={cn(
            'text-[12.5px] font-medium',
            accent ? 'text-white/60' : 'text-[--text-muted]'
          )}
        >
          {label}
        </p>
        {icon ? (
          <span className={accent ? 'text-white/60' : 'text-[--text-faint]'}>{icon}</span>
        ) : null}
      </div>
      <p
        className={cn(
          'mt-2 text-[24px] font-semibold',
          accent ? 'text-white' : 'text-[--text]'
        )}
      >
        {value}
      </p>
    </div>
  )
}
