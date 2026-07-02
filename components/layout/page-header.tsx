import * as React from 'react'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  count?: number
  description?: string
  children?: React.ReactNode
  className?: string
}

export function PageHeader({
  title,
  count,
  description,
  children,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'mb-5 flex flex-wrap items-center justify-between gap-3',
        className
      )}
    >
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <h1 className="text-[22px] font-semibold text-[--text]">{title}</h1>
          {typeof count === 'number' ? (
            <span className="rounded-full bg-[--blue-light] px-2 py-0.5 text-[12px] font-semibold text-[--blue]">
              {count}
            </span>
          ) : null}
        </div>
        {description ? (
          <p className="text-[13px] text-[--text-muted]">{description}</p>
        ) : null}
      </div>
      {children ? (
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      ) : null}
    </div>
  )
}
