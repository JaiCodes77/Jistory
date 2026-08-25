"use client"

import { usePathname } from "next/navigation"
import { Menu, Search, X } from "lucide-react"

import { ThemeToggle } from "@/components/layout/theme-toggle"
import { Button } from "@/components/ui/button"
import { getPageKicker, getPageTitle } from "@/lib/navigation"

type TopNavProps = {
  mobileNavOpen?: boolean
  onMenuClick?: () => void
}

export function TopNav({ mobileNavOpen = false, onMenuClick }: TopNavProps) {
  const pathname = usePathname()
  const title = getPageTitle(pathname)
  const kicker = getPageKicker(pathname)

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-background/70 px-4 backdrop-blur-xl md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="md:hidden"
          onClick={onMenuClick}
          aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileNavOpen}
          aria-controls="jistory-sidebar"
        >
          {mobileNavOpen ? <X /> : <Menu />}
        </Button>
        <div className="flex min-w-0 flex-col leading-none">
          <h1 className="truncate font-heading text-[17px] tracking-tight">{title}</h1>
          <p className="mt-1 truncate text-[11px] text-muted-foreground">{kicker}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("jistory:open-search"))}
          className="group/search inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card/60 px-3 text-xs text-muted-foreground transition-colors hover:border-border-strong hover:bg-card hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Search className="size-3.5 transition-colors group-hover/search:text-primary" />
          <span className="max-sm:hidden">Search memory</span>
          <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] max-sm:hidden">
            ⌘K
          </kbd>
        </button>
        <span className="inline-flex h-9 items-center gap-2 rounded-lg border border-primary/25 bg-primary/8 px-3 text-xs font-medium text-primary max-sm:hidden">
          <span className="breathe size-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
          Local
        </span>
        <ThemeToggle />
      </div>
    </header>
  )
}
