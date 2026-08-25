"use client"

import { useEffect, useState } from "react"
import { Brain, Cpu, LoaderCircle, ShieldCheck, Terminal } from "lucide-react"

import { PageIntro } from "@/components/layout/page-intro"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { getSettings, updateSettings } from "@/lib/api"
import { formatEmbeddingStatus } from "@/lib/labels"
import type { UserSettings } from "@/types/api"

export function SettingsForm() {
  const [settings, setSettings] = useState<UserSettings | null>(null)
  const [model, setModel] = useState("")
  const [apiKey, setApiKey] = useState("")
  const [retrievalLimit, setRetrievalLimit] = useState("8")
  const [cursorPath, setCursorPath] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    void getSettings()
      .then((data) => {
        setSettings(data)
        setModel(data.gemini_model)
        setRetrievalLimit(String(data.retrieval_limit))
        setCursorPath(data.cursor_import_path || "")
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Could not load settings.")
      )
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (settings?.embedding_status !== "downloading") return
    const handle = window.setInterval(() => {
      void getSettings()
        .then(setSettings)
        .catch(() => undefined)
    }, 1500)
    return () => window.clearInterval(handle)
  }, [settings?.embedding_status])

  const save = async () => {
    setSaving(true)
    setError(null)
    setSaved(false)
    try {
      const payload: Parameters<typeof updateSettings>[0] = {
        gemini_model: model.trim(),
        retrieval_limit: Number(retrievalLimit) || 8,
        cursor_import_path: cursorPath.trim(),
      }
      if (apiKey.trim()) payload.gemini_api_key = apiKey.trim()
      const next = await updateSettings(payload)
      setSettings(next)
      setApiKey("")
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-6 py-8">
        <div className="flex flex-col gap-2 border-b border-border/60 pb-5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-7 w-48" />
        </div>
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} className="h-40 rounded-xl" />
        ))}
        <span className="sr-only">
          <LoaderCircle className="size-4 animate-spin" />
          Loading settings…
        </span>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-6 py-8">
      <PageIntro
        eyebrow="Settings"
        title="How Jistory works"
        description="Secrets stay on this machine. They are never returned by the API."
      />

      <SettingsSection
        icon={Brain}
        title="AI"
        hint="Gemini Flash is used only to generate Ask Jistory answers from retrieved excerpts."
      >
        <div className="grid gap-1.5">
          <Label htmlFor="provider">Provider</Label>
          <Input id="provider" value="Gemini" disabled />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="model">Model</Label>
          <Input
            id="model"
            value={model}
            onChange={(event) => setModel(event.target.value)}
            placeholder="gemini-2.5-flash"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="api-key">API key</Label>
          <Input
            id="api-key"
            type="password"
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
            placeholder={
              settings?.api_key_configured ? "••••••••  (configured)" : "GEMINI_API_KEY"
            }
            autoComplete="off"
          />
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Prefer environment variables. A key saved here is stored in a local settings
            file next to the database, not in git.
          </p>
        </div>
      </SettingsSection>

      <SettingsSection
        icon={Cpu}
        title="Search"
        hint="Number of retrieved chunks sent to Gemini with each question."
      >
        <div className="grid gap-1.5">
          <Label htmlFor="chunks">Retrieved chunks</Label>
          <Input
            id="chunks"
            type="number"
            min={1}
            max={32}
            value={retrievalLimit}
            onChange={(event) => setRetrievalLimit(event.target.value)}
          />
        </div>
        <div className="rounded-lg border border-border bg-muted/40 px-3 py-2.5">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Embedding provider{" "}
            <span className="font-mono text-foreground">
              {settings?.embedding_provider}
            </span>{" "}
            (<span className="font-mono">{settings?.embedding_model}</span>). Conversation
            text is embedded locally by default.
          </p>
          {settings?.embedding_status && (
            <p className="mt-1.5 text-xs text-muted-foreground">
              {formatEmbeddingStatus(settings.embedding_status)}
              {settings.embedding_status_detail
                ? ` — ${settings.embedding_status_detail}`
                : ""}
            </p>
          )}
        </div>
      </SettingsSection>

      <SettingsSection
        icon={Terminal}
        title="Cursor import"
        hint="Optional default path to state.vscdb or a folder of transcripts. Jistory never scans $HOME or ~/Library on its own."
      >
        <div className="grid gap-1.5">
          <Label htmlFor="cursor-path">Local path</Label>
          <Input
            id="cursor-path"
            value={cursorPath}
            onChange={(event) => setCursorPath(event.target.value)}
            placeholder="/absolute/path/to/state.vscdb"
            autoComplete="off"
            spellCheck={false}
            className="font-mono text-xs"
          />
        </div>
      </SettingsSection>

      <SettingsSection icon={ShieldCheck} title="Privacy" accent>
        <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
            Stored locally: imports, conversations, search index, embeddings.
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-orange" />
            Sent to Gemini: only the retrieved excerpts for an Ask Jistory question, plus
            recent Ask turns.
          </li>
        </ul>
      </SettingsSection>

      {error && (
        <p className="surface rounded-lg border-destructive/30 bg-destructive/8 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="sticky bottom-0 -mx-6 flex items-center gap-3 border-t border-border/70 bg-background/80 px-6 py-4 backdrop-blur-xl">
        <Button onClick={() => void save()} disabled={saving}>
          {saving ? "Saving…" : "Save settings"}
        </Button>
        {saved && (
          <p className="text-sm text-primary" role="status">
            Settings saved.
          </p>
        )}
      </div>
    </div>
  )
}

function SettingsSection({
  icon: Icon,
  title,
  hint,
  accent = false,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  hint?: string
  accent?: boolean
  children: React.ReactNode
}) {
  return (
    <section className="surface edge-lit flex flex-col gap-4 rounded-xl p-5">
      <div className="flex items-start gap-3">
        <span
          className={
            accent
              ? "flex size-8 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary"
              : "flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground"
          }
        >
          <Icon className="size-4" />
        </span>
        <div className="min-w-0">
          <h3 className="font-heading text-base tracking-tight">{title}</h3>
          {hint ? (
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{hint}</p>
          ) : null}
        </div>
      </div>
      {children}
    </section>
  )
}
