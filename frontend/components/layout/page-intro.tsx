import { cn } from "@/lib/utils"

type PageIntroProps = {
  /** Small mono label above the title. */
  eyebrow?: string
  title?: string
  description: string
  /** Buttons or links pinned to the right on wide screens. */
  actions?: React.ReactNode
  className?: string
}

export function PageIntro({
  eyebrow,
  title,
  description,
  actions,
  className,
}: PageIntroProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-4 border-b border-border/60 pb-5",
        className
      )}
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        {eyebrow ? (
          <span className="eyebrow flex items-center gap-2">
            <span aria-hidden className="gradient-rule h-px w-6 rounded-full" />
            {eyebrow}
          </span>
        ) : null}
        {title ? (
          <h2 className="font-heading text-2xl tracking-tight">{title}</h2>
        ) : null}
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  )
}
