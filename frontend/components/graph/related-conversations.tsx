"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { conversationTitle, formatDate, getRelatedConversations } from "@/lib/api"
import { formatWeight } from "@/lib/graph-style"
import { cn } from "@/lib/utils"
import type { RelatedConversation } from "@/types/api"
import { SourceChip } from "@/components/layout/source-chip"
import { ThreadFilament } from "@/components/layout/thread-filament"

export function RelatedConversations({
  conversationId,
  compact = false,
}: {
  conversationId: string
  compact?: boolean
}) {
  const [items, setItems] = useState<RelatedConversation[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void getRelatedConversations(conversationId)
      .then((response) => {
        if (!cancelled) {
          setItems(response.items)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load related conversations.")
        }
      })
    return () => {
      cancelled = true
    }
  }, [conversationId])

  return (
    <section
      className={cn("flex flex-col gap-3", compact ? "" : "h-full min-h-0 px-4 py-5")}
    >
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <p className="eyebrow">Related</p>
          <h3 className="mt-1 font-heading text-base tracking-tight">
            Conversations that connect
          </h3>
        </div>
        <Link
          href={`/graph?focus=${encodeURIComponent(conversationId)}`}
          className="shrink-0 text-[11px] text-muted-foreground transition-colors hover:text-primary"
        >
          In graph →
        </Link>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {items === null && !error && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="breathe size-1.5 rounded-full bg-primary" />
          Finding related chats…
        </p>
      )}
      {items && items.length === 0 && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          No related conversations yet. Links appear after indexing when chats share
          topics or similar content.
        </p>
      )}
      {items && items.length > 0 && (
        <div className={cn("flex flex-col gap-2", !compact && "min-h-0 overflow-auto")}>
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/conversations/${item.id}`}
              className="surface-interactive group/rel relative block px-3 py-2.5 pl-6"
            >
              <ThreadFilament source={item.source} />
              <div className="flex items-start justify-between gap-2">
                <p className="truncate text-sm font-medium transition-colors group-hover/rel:text-primary">
                  {conversationTitle(item.title)}
                </p>
                <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                  {formatWeight(item.weight)}
                </span>
              </div>
              <p className="mt-1.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                <SourceChip source={item.source} />
                {formatDate(item.last_message_at)}
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                {item.reason}
              </p>
              <span
                aria-hidden
                className="mt-2.5 block h-1 overflow-hidden rounded-full bg-muted"
              >
                <span
                  className="block h-full rounded-full bg-linear-to-r from-primary/70 to-primary"
                  style={{ width: `${Math.max(14, Math.min(100, item.weight * 100))}%` }}
                />
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
