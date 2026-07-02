'use client'

import { Toaster as SonnerToaster } from 'sonner'

export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      toastOptions={{
        classNames: {
          toast:
            'rounded-lg border border-[--border] bg-white text-[13.5px] text-[--text]',
          success: 'border-[--success] [&_[data-icon]]:text-[--success]',
          error: 'border-[--danger] [&_[data-icon]]:text-[--danger]',
        },
      }}
    />
  )
}
