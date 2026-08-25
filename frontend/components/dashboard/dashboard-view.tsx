"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  ArrowRight,
  Layers,
  MessageSquareText,
  Network,
  Sparkles,
} from "lucide-react"

import { ForgetButton } from "@/components/conversations/forget-button"
import { EmptyState } from "@/components/layout/empty-state"
import { PageIntro } from "@/components/layout/page-intro"
import { SourceChip } from "@/components/layout/source-chip"
import { ThreadFilament } from "@/components/layout/thread-filament"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton, SkeletonRows } from "@/components/ui/skeleton"
import {
  conversationTitle,
  forgetImportJob,
  formatDate,
  formatDayLabel,
  formatImportedAt,
  getDashboard,
} from "@/lib/api"
import { formatImportStatus } from "@/lib/labels"
import { cn } from "@/lib/utils"
import type { DashboardResponse } from "@/types/api"

const TOPIC_MIN_COUNT = 2

export function DashboardView() {
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void getDashboard()
      .then(setData)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Could not load dashboard.")
      )
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <DashboardSkeleton />
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-5xl px-6 py-10">
        <p className="surface rounded-lg border-destructive/30 bg-destructive/8 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      </div>
    )
  }

  if (!data || data.total_conversations === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-3 px-6 py-16">
        <EmptyState
          title="Welcome to Jistory"
          description="Import a ChatGPT share link or export ZIP to build a searchable long-term memory. Then open Ask and type @ to scope a question to a chat."
        />
      </div>
    )
  }

  const topics = data.frequent_topics.filter((topic) => topic.count >= TOPIC_MIN_COUNT)
  const connected = data.graph_connected ?? 0
  const edges = data.graph_edges ?? 0

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-8">
      <PageIntro
        eyebrow="Dashboard"
        title="Your archive at a glance"
        description="Everything below is stored on this machine. Nothing here has left it."
        actions={
          <Link href="/ask" className={buttonVariants({ variant: "outline" })}>
            <Sparkles className="size-4" />
            Ask Jistory
          </Link>
        }
      />

      {/* Headline counts */}
      <section className="grid gap-3 sm:grid-cols-3">
        <Stat
          icon={Layers}
          label="Conversations"
          value={data.total_conversations.toLocaleString()}
          accent
        />
        <Stat
          icon={MessageSquareText}
          label="Messages"
          value={data.total_messages.toLocaleString()}
        />
        <SourcesStat sources={data.sources} />
      </section>

      {/* Graph promo */}
      <section className="surface edge-lit relative overflow-hidden rounded-xl p-5">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full blur-3xl"
          style={{
            background: "radial-gradient(circle, var(--aurora-b), transparent 68%)",
          }}
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
              <Network className="size-5" />
            </span>
            <div className="min-w-0">
              <h3 className="font-heading text-lg tracking-tight">Memory graph</h3>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {edges === 0
                  ? "Links appear after indexing, when conversations share topics or similar content."
                  : `${connected.toLocaleString()} conversations connected by ${edges.toLocaleString()} links.`}
              </p>
            </div>
          </div>
          <Link
            href="/graph"
            className={buttonVariants({ variant: "outline", className: "group/cta" })}
          >
            Open graph
            <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-0.5" />
          </Link>
        </div>
      </section>

      {data.conversations_over_time.length > 0 && (
        <ConversationsChart buckets={data.conversations_over_time} />
      )}

      {data.latest_import && (
        <section className="surface rounded-xl p-5">
          <p className="eyebrow">Most recent import</p>
          <p className="mt-2 text-sm font-medium">
            {data.latest_import.filename || data.latest_import.source}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span>{formatImportedAt(data.latest_import.imported_at)}</span>
            <span aria-hidden className="text-border-strong">·</span>
            <span>{formatImportStatus(data.latest_import.status)}</span>
            {data.latest_import.conversations != null && (
              <>
                <span aria-hidden className="text-border-strong">·</span>
                <span>
                  {data.latest_import.conversations.toLocaleString()} conversations
                </span>
              </>
            )}
          </p>
          <div className="mt-4">
            <ForgetButton
              label="Forget this import"
              confirmCopy="This permanently deletes this import and every conversation, message, and embedding that came from it."
              onConfirm={async () => {
                await forgetImportJob(data.latest_import!.id)
                const next = await getDashboard()
                setData(next)
              }}
            />
          </div>
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="min-w-0">
          <SectionHeading
            title="Recent conversations"
            hint="Newest activity first."
            action={
              <Link
                href="/conversations"
                className="text-xs text-muted-foreground transition-colors hover:text-primary"
              >
                View all
              </Link>
            }
          />
          {data.recent_conversations.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No recent conversations to show.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {data.recent_conversations.map((item) => (
                <Link
                  key={item.id}
                  href={`/conversations/${item.id}`}
                  className="surface-interactive group/row relative block py-3 pr-3.5 pl-6"
                >
                  <ThreadFilament source={item.source} />
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-medium transition-colors group-hover/row:text-primary">
                      {conversationTitle(item.title)}
                    </p>
                    <SourceChip source={item.source} />
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {formatDate(item.updated_at)} · {item.message_count} messages
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="min-w-0">
          <SectionHeading
            title="Frequently discussed"
            hint="Words that appear in more than one conversation title."
          />
          {topics.length === 0 ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              No repeated title words yet. With only a couple of chats this stays quiet
              on purpose — topics appear when imported titles share the same word.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {topics.map((topic) => (
                <Link
                  key={topic.term}
                  href={`/search?q=${encodeURIComponent(topic.term)}`}
                  className="group/topic inline-flex items-center gap-1.5 rounded-lg border border-border bg-card/50 px-2.5 py-1.5 text-xs transition-all duration-200 hover:-translate-y-px hover:border-primary/40 hover:bg-primary/8 hover:text-primary"
                >
                  {topic.term}
                  <span className="font-mono text-[10px] text-muted-foreground transition-colors group-hover/topic:text-primary">
                    {topic.count}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function SectionHeading({
  title,
  hint,
  action,
}: {
  title: string
  hint?: string
  action?: React.ReactNode
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h3 className="font-heading text-base tracking-tight">{title}</h3>
        {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      {action}
    </div>
  )
}

function ConversationsChart({
  buckets,
}: {
  buckets: { date: string; count: number }[]
}) {
  const [active, setActive] = useState<string | null>(null)
  const maxBucket = Math.max(1, ...buckets.map((item) => item.count))
  const activeBucket = buckets.find((item) => item.date === active)
  const total = buckets.reduce((sum, item) => sum + item.count, 0)

  return (
    <section className="surface overflow-visible rounded-xl p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-heading text-base tracking-tight">Conversations over time</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            One bar per day. Empty days are short ticks.
          </p>
        </div>
        <p className="min-h-5 rounded-md border border-border bg-card/60 px-2 py-1 text-[11px] tabular-nums text-foreground/80">
          {activeBucket
            ? `${formatDayLabel(activeBucket.date, "full")} · ${activeBucket.count} conversation${
                activeBucket.count === 1 ? "" : "s"
              }`
            : `${total.toLocaleString()} in this window`}
        </p>
      </div>
      <div
        className="flex h-28 items-stretch gap-px overflow-visible"
        role="list"
        onMouseLeave={() => setActive(null)}
      >
        {buckets.map((bucket) => {
          const isActive = active === bucket.date
          return (
            <button
              key={bucket.date}
              type="button"
              role="listitem"
              aria-label={`${formatDayLabel(bucket.date, "full")}: ${bucket.count} conversation${
                bucket.count === 1 ? "" : "s"
              }`}
              className="group/bar relative flex min-w-px flex-1 items-end rounded-sm outline-none transition-colors hover:bg-foreground/5 focus-visible:bg-foreground/10"
              onMouseEnter={() => setActive(bucket.date)}
              onFocus={() => setActive(bucket.date)}
            >
              <span
                className={cn(
                  "w-full min-w-px rounded-sm transition-all duration-200",
                  bucket.count === 0
                    ? "bg-foreground/12"
                    : isActive
                      ? "bg-linear-to-t from-primary to-[color-mix(in_srgb,var(--primary),white_28%)] shadow-[0_0_12px_-2px_var(--primary)]"
                      : "bg-linear-to-t from-primary/55 to-primary/85"
                )}
                style={{
                  height:
                    bucket.count === 0
                      ? "3px"
                      : `${Math.max(12, (bucket.count / maxBucket) * 100)}%`,
                }}
              />
            </button>
          )
        })}
      </div>
      <div className="mt-2.5 flex justify-between gap-3 overflow-visible border-t border-border/60 pt-2 text-[11px] leading-4 text-muted-foreground">
        <span className="shrink-0 whitespace-nowrap">{formatDayLabel(buckets[0]?.date)}</span>
        <span className="shrink-0 whitespace-nowrap">
          {formatDayLabel(buckets[buckets.length - 1]?.date)}
        </span>
      </div>
    </section>
  )
}

function Stat({
  icon: Icon,
  label,
  value,
  accent = false,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  accent?: boolean
}) {
  return (
    <div className="surface edge-lit group/stat relative overflow-hidden rounded-xl p-5">
      <div className="flex items-center gap-2">
        <Icon
          className={cn(
            "size-3.5",
            accent ? "text-primary" : "text-muted-foreground"
          )}
        />
        <p className="eyebrow">{label}</p>
      </div>
      <p
        className={cn(
          "mt-3 truncate font-heading text-4xl tracking-tight tabular-nums",
          accent && "gradient-text"
        )}
        title={value}
      >
        {value}
      </p>
    </div>
  )
}

function SourcesStat({ sources }: { sources: { name: string; count: number }[] }) {
  return (
    <div className="surface edge-lit relative overflow-hidden rounded-xl p-5">
      <div className="flex items-center gap-2">
        <Network className="size-3.5 text-muted-foreground" />
        <p className="eyebrow">Sources</p>
      </div>
      {sources.length === 0 ? (
        <p className="mt-3 font-heading text-4xl tracking-tight text-muted-foreground">—</p>
      ) : (
        <div className="mt-3 flex flex-col gap-2">
          {sources.map((item) => (
            <div key={item.name} className="flex items-center justify-between gap-2">
              <SourceChip source={item.name} />
              <span className="font-mono text-sm tabular-nums text-foreground">
                {item.count.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-8">
      <div className="flex flex-col gap-2 border-b border-border/60 pb-5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div key={index} className="surface flex flex-col gap-3 rounded-xl p-5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-9 w-24" />
          </div>
        ))}
      </div>
      <Skeleton className="h-28 rounded-xl" />
      <div className="grid gap-8 lg:grid-cols-2">
        <SkeletonRows rows={4} />
        <SkeletonRows rows={2} />
      </div>
      <span className="sr-only">Loading dashboard…</span>
    </div>
  )
}
