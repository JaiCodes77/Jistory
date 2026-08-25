import {
  LayoutDashboard,
  MessageSquareText,
  Network,
  Search,
  Settings,
  Sparkles,
  Upload,
} from "lucide-react"

import type { NavGroup, NavItem } from "@/types/navigation"

export const navGroups: NavGroup[] = [
  {
    label: "Memory",
    items: [
      { title: "Dashboard", href: "/", icon: LayoutDashboard, hint: "Snapshot" },
      { title: "Conversations", href: "/conversations", icon: MessageSquareText, hint: "Browse" },
      { title: "Graph", href: "/graph", icon: Network, hint: "Connections" },
    ],
  },
  {
    label: "Recall",
    items: [
      { title: "Search", href: "/search", icon: Search, hint: "Keyword + semantic" },
      { title: "Ask Jistory", href: "/ask", icon: Sparkles, hint: "Answers from history" },
    ],
  },
  {
    label: "Library",
    items: [
      { title: "Import", href: "/import", icon: Upload, hint: "ZIP, share link, Cursor" },
      { title: "Settings", href: "/settings", icon: Settings },
    ],
  },
]

export const mainNav: NavItem[] = navGroups.flatMap((group) => group.items)

export function getPageTitle(pathname: string): string {
  if (pathname.startsWith("/search")) return "Search"
  if (pathname.startsWith("/graph")) return "Graph"
  if (pathname.startsWith("/conversations/") && pathname !== "/conversations") {
    return "Conversation"
  }

  const exact = mainNav.find((item) => item.href === pathname)
  if (exact) return exact.title

  const nested = mainNav.find(
    (item) => item.href !== "/" && pathname.startsWith(item.href)
  )
  return nested?.title ?? "Jistory"
}

/** Short line under the page title in the top bar. */
export function getPageKicker(pathname: string): string {
  if (pathname.startsWith("/conversations/") && pathname !== "/conversations") {
    return "Thread"
  }
  const match = mainNav.find((item) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
  )
  return match?.hint ?? "Local-first memory"
}
