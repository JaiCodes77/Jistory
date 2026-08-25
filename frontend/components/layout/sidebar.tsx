"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ShieldCheck } from "lucide-react"

import { BrandLogo } from "@/components/layout/brand-logo"
import { ScrollArea } from "@/components/ui/scroll-area"
import { navGroups } from "@/lib/navigation"
import { cn } from "@/lib/utils"

type SidebarProps = {
  mobileOpen?: boolean
  onNavigate?: () => void
}

export function Sidebar({ mobileOpen = false, onNavigate }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside
      id="jistory-sidebar"
      className={cn(
        "relative z-50 flex h-full w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar/85 text-sidebar-foreground backdrop-blur-xl",
        "max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:bg-sidebar",
        !mobileOpen && "max-md:hidden"
      )}
    >
      <Link
        href="/"
        onClick={onNavigate}
        className="group/brand flex h-16 items-center gap-3 border-b border-sidebar-border/70 px-4 transition-colors hover:bg-sidebar-accent/40"
      >
        <BrandLogo size={34} glow />
        <span className="flex min-w-0 flex-col leading-none">
          <span className="font-heading text-[17px] tracking-tight">Jistory</span>
          <span className="mt-1 text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
            Thread Index
          </span>
        </span>
      </Link>

      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="flex flex-col gap-6">
          {navGroups.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              <p className="eyebrow px-2.5 pb-1">{group.label}</p>
              {group.items.map((item) => {
                const Icon = item.icon
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`)

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "group/nav relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-all duration-200",
                      "focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
                      isActive
                        ? "bg-linear-to-r from-primary/14 to-primary/[0.03] font-medium text-foreground shadow-[inset_0_1px_0_var(--highlight)]"
                        : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground"
                    )}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {isActive ? (
                      <span
                        aria-hidden
                        className="absolute inset-y-2 -left-3 w-[3px] rounded-r-full bg-primary shadow-[0_0_12px_var(--primary)]"
                      />
                    ) : null}
                    <Icon
                      className={cn(
                        "size-4 shrink-0 transition-colors",
                        isActive
                          ? "text-primary"
                          : "text-muted-foreground/70 group-hover/nav:text-foreground"
                      )}
                    />
                    <span className="truncate">{item.title}</span>
                    {item.href === "/search" && (
                      <kbd className="ml-auto rounded border border-border bg-card/60 px-1.5 py-0.5 font-mono text-[10px] font-normal text-muted-foreground">
                        ⌘K
                      </kbd>
                    )}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>
      </ScrollArea>

      <div className="border-t border-sidebar-border/70 p-3">
        <div className="surface edge-lit flex flex-col gap-2 rounded-lg p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-foreground">
            <ShieldCheck className="size-3.5 text-primary" />
            Stays on this machine
          </p>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            <kbd className="rounded border border-border px-1 font-mono">/</kbd>
            {" or "}
            <kbd className="rounded border border-border px-1 font-mono">⌘K</kbd>
            {" to search anywhere"}
          </p>
        </div>
      </div>
    </aside>
  )
}
