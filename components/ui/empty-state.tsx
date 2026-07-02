import * as React from 'react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[--border] bg-white px-6 py-12 text-center',
        className
      )}
    >
      {icon ? <div className="text-[--text-faint]">{icon}</div> : null}
      <div className="flex flex-col gap-1">
        <p className="text-[14px] font-medium text-[--text]">{title}</p>
        {description ? (
          <p className="text-[13px] text-[--text-muted]">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  )
}
