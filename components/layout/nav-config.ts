import {
  Calendar,
  LayoutDashboard,
  Settings,
  Target,
  Upload,
  Users,
  BarChart3,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
}

/** Full sidebar navigation (desktop + tablet). */
export const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/leads', label: 'Leads', icon: Target },
  { href: '/klanten', label: 'Klanten', icon: Users },
  { href: '/agenda', label: 'Agenda', icon: Calendar },
  { href: '/rapportage', label: 'Rapportage', icon: BarChart3 },
  { href: '/importeren', label: 'Importeren', icon: Upload },
  { href: '/instellingen', label: 'Instellingen', icon: Settings },
]

/** Primary items shown in the mobile bottom navigation bar. */
export const MOBILE_PRIMARY: NavItem[] = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/leads', label: 'Leads', icon: Target },
  { href: '/agenda', label: 'Agenda', icon: Calendar },
  { href: '/klanten', label: 'Klanten', icon: Users },
]

/** Items shown in the mobile "Meer" bottom sheet. */
export const MOBILE_MORE: NavItem[] = [
  { href: '/importeren', label: 'Importeren', icon: Upload },
  { href: '/rapportage', label: 'Rapportage', icon: BarChart3 },
  { href: '/instellingen', label: 'Instellingen', icon: Settings },
]
