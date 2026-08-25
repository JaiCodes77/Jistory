import type { LucideIcon } from "lucide-react"

export type NavItem = {
  title: string
  href: string
  icon: LucideIcon
  /** Short hint shown under the label in the sidebar. */
  hint?: string
}

export type NavGroup = {
  label: string
  items: NavItem[]
}
