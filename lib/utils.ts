import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow } from 'date-fns'
import { nl } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Format a numeric amount as euros using the Dutch locale. */
export function formatCurrency(value: number | null | undefined): string {
  return (value ?? 0).toLocaleString('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  })
}

/** Format an ISO date string with the Dutch locale. */
export function formatDate(value: string | Date, pattern = 'd MMMM yyyy'): string {
  return format(new Date(value), pattern, { locale: nl })
}

export function formatDateTime(value: string | Date): string {
  return format(new Date(value), "d MMM yyyy 'om' HH:mm", { locale: nl })
}

export function formatTime(value: string | Date): string {
  return format(new Date(value), 'HH:mm', { locale: nl })
}

/** Relative time such as "3 dagen geleden". */
export function formatRelative(value: string | Date): string {
  return formatDistanceToNow(new Date(value), { addSuffix: true, locale: nl })
}

/** Build a URL-friendly slug from an organisation name. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}
