"use client"

import Link from "next/link"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { LoaderCircle, Search } from "lucide-react"

import { conversationTitle, formatDate, getDashboard, searchMemories } from "@/lib/api"
import { isEditableTarget } from "@/lib/keyboard"
import type { SearchHit } from "@/types/api"
import { SourceChip } from "@/components/layout/source-chip"
import { ThreadFilament } from "@/components/layout/thread-filament"

export function CommandSearch() {
  const pathname = usePathname()
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<SearchHit[]>([])
  const [hasMemories, setHasMemories] = useState<boolean | null>(null)

  const close = useCallback(() => {
    setOpen(false)
    setQuery("")
    setResults([])
    setError(null)
  }, [])
  const lastPathname = useRef(pathname)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = isEditableTarget(event.target)

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen(true)
        return
      }

      if (event.key === "/" && !typing) {
        event.preventDefault()
        setOpen(true)
        return
      }

      if (event.key === "Escape") {
        close()
      }
    }

    const openSearch = () => setOpen(true)
    window.addEventListener("keydown", onKey)
    window.addEventListener("jistory:open-search", openSearch)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("jistory:open-search", openSearch)
    }
  }, [close])

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 10)
      if (hasMemories === null) {
        void getDashboard()
          .then((data) => setHasMemories(data.total_conversations > 0))
          .catch(() => setHasMemories(null))
      }
      return () => window.clearTimeout(id)
    }
  }, [open, hasMemories])

  useEffect(() => {
    if (lastPathname.current !== pathname) {
      lastPathname.current = pathname
      queueMicrotask(() => close())
    }
  }, [pathname, close])

  useEffect(() => {
    const trimmed = query.trim()
    if (!open || trimmed.length < 2) {
      return
    }

    const handle = window.setTimeout(async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await searchMemories(trimmed, 1, 12)
        setResults(response.results)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Search failed.")
      } finally {
        setLoading(false)
      }
    }, 180)

    return () => window.clearTimeout(handle)
  }, [query, open])

  const empty = useMemo(
    () => query.trim().length >= 2 && !loading && results.length === 0 && !error,
    [query, loading, results.length, error]
  )

  if (!open) return null

  const searchHref = `/search?q=${encodeURIComponent(query.trim())}`

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-background/70 px-4 pt-[12vh] backdrop-blur-md">
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="Close search"
        onClick={close}
      />
      <div className="surface-raised edge-lit rise-in relative z-10 w-full max-w-2xl overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="size-4 shrink-0 text-primary" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && query.trim().length >= 2) {
                event.preventDefault()
                close()
                router.push(searchHref)
              }
            }}
            placeholder="Search conversations and messages"
            className="h-14 w-full bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
          />
          {loading && (
            <LoaderCircle className="size-4 shrink-0 animate-spin text-primary" />
          )}
          <kbd className="shrink-0 rounded border border-border bg-card/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground max-sm:hidden">
            esc
          </kbd>
        </div>
        <div className="max-h-96 overflow-auto p-2">
          {error && <p className="px-2 py-3 text-sm text-destructive">{error}</p>}
          {hasMemories === false && (
            <p className="px-2 py-3 text-sm text-muted-foreground">
              Nothing to search yet.{" "}
              <Link
                href="/import"
                className="text-primary underline-offset-2 hover:underline"
                onClick={close}
              >
                Import conversations
              </Link>{" "}
              first.
            </p>
          )}
          {hasMemories !== false && query.trim().length < 2 && (
            <p className="px-2 py-3 text-sm text-muted-foreground">
              Type at least two characters. Hits open the matching message.
            </p>
          )}
          {empty && (
            <p className="px-2 py-3 text-sm text-muted-foreground">No results found.</p>
          )}
          {query.trim().length >= 2 &&
            results.map((hit) => (
              <Link
                key={`${hit.conversation_id}:${hit.message_id}`}
                href={`/conversations/${hit.conversation_id}?message=${hit.message_id}`}
                className="group/hit relative block rounded-lg py-2.5 pr-3 pl-6 transition-colors hover:bg-muted/70"
              >
                <ThreadFilament source={hit.source} />
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-medium transition-colors group-hover/hit:text-primary">
                    {conversationTitle(hit.conversation_title)}
                  </p>
                  <div className="flex shrink-0 items-center gap-2">
                    <SourceChip source={hit.source} />
                    <span className="text-[11px] text-muted-foreground">
                      {formatDate(hit.timestamp)}
                    </span>
                  </div>
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {hit.snippet}
                </p>
              </Link>
            ))}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/30 px-4 py-2.5 text-[11px] text-muted-foreground">
          <span className="truncate">
            <kbd className="rounded border border-border px-1 font-mono">↵</kbd> opens the
            search page · conversations stay on this machine
          </span>
          {query.trim().length >= 2 && (
            <Link
              href={searchHref}
              className="shrink-0 font-medium text-primary hover:underline"
            >
              View all
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
