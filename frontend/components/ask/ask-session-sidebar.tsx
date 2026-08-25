"use client"

import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { conversationTitle, formatImportedAt } from "@/lib/api"
import type { AskSessionSummary } from "@/types/api"
import { cn } from "@/lib/utils"

export function AskSessionSidebar({
  sessions,
  activeId,
  onNew,
  onSelect,
  onDelete,
}: {
  sessions: AskSessionSummary[]
  activeId: string | null
  onNew: () => void
  onSelect: (id: string) => void
  onDelete: (id: string) => void
}) {
  return (
    <aside className="flex h-full min-h-0 w-60 shrink-0 flex-col border-r border-border bg-sidebar/60 backdrop-blur-xl max-md:h-auto max-md:max-h-36 max-md:w-full max-md:border-r-0 max-md:border-b">
      <div className="flex items-center justify-between gap-2 border-b border-border/70 px-3 py-3 max-md:py-2.5">
        <p className="eyebrow">Sessions</p>
        <Button type="button" variant="outline" size="xs" onClick={onNew}>
          <Plus className="size-3" />
          New
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-2 max-md:overflow-x-auto max-md:overflow-y-hidden">
        {sessions.length === 0 ? (
          <p className="px-1.5 py-2 text-[11px] leading-relaxed text-muted-foreground">
            New questions start a session you can resume after refresh.
          </p>
        ) : (
          <ul className="flex flex-col gap-1 max-md:w-max max-md:flex-row">
            {sessions.map((session) => {
              const active = session.id === activeId
              return (
                <li key={session.id}>
                  <div
                    className={cn(
                      "group/session relative flex items-start gap-1 rounded-lg px-2.5 py-2 transition-colors max-md:w-48",
                      active
                        ? "bg-linear-to-r from-primary/14 to-transparent"
                        : "hover:bg-muted/60"
                    )}
                  >
                    {active ? (
                      <span
                        aria-hidden
                        className="absolute inset-y-2 left-0 w-[2px] rounded-r-full bg-primary"
                      />
                    ) : null}
                    <button
                      type="button"
                      className="min-w-0 flex-1 text-left"
                      onClick={() => onSelect(session.id)}
                    >
                      <p
                        className={cn(
                          "truncate text-xs font-medium",
                          active ? "text-foreground" : "text-muted-foreground"
                        )}
                      >
                        {conversationTitle(session.title)}
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        {formatImportedAt(session.updated_at)}
                      </p>
                    </button>
                    <button
                      type="button"
                      className="mt-0.5 shrink-0 rounded-md p-1 text-muted-foreground opacity-0 transition-all hover:bg-destructive/12 hover:text-destructive focus-visible:opacity-100 group-hover/session:opacity-100 max-md:opacity-100"
                      aria-label="Delete Ask session"
                      onClick={(event) => {
                        event.preventDefault()
                        event.stopPropagation()
                        const ok = window.confirm(
                          "Delete this Ask session? Imported conversations stay on this machine."
                        )
                        if (ok) onDelete(session.id)
                      }}
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </aside>
  )
}
