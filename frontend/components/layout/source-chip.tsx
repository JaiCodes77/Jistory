import { sourceChipClass } from "@/lib/graph-style"
import { cn } from "@/lib/utils"

/** Source name in its own colour — ChatGPT teal, Claude gold, Cursor ember. */
export function SourceChip({
  source,
  className,
}: {
  source?: string
  className?: string
}) {
  if (!source) return null

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-md border px-1.5 py-0.5 font-mono text-[10.5px] font-medium tracking-wide whitespace-nowrap",
        sourceChipClass(source),
        className
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {source}
    </span>
  )
}
