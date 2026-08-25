import { filamentClass } from "@/lib/graph-style"
import { cn } from "@/lib/utils"

type ThreadFilamentProps = {
  source?: string
  className?: string
  animate?: boolean
}

/** The vertical thread that runs down the left edge of every record. */
export function ThreadFilament({
  source,
  className,
  animate = false,
}: ThreadFilamentProps) {
  const tone = filamentClass(source)

  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-3 bottom-3 left-0 w-3",
        className
      )}
    >
      <span
        className={cn(
          "absolute top-0 left-[4px] size-2 rounded-full opacity-40 blur-[3px]",
          tone
        )}
      />
      <span className={cn("absolute top-[3px] left-[5.5px] size-1.5 rounded-full", tone)} />
      <span
        className={cn(
          "absolute top-2 bottom-0 left-[7.5px] w-px origin-top opacity-55",
          tone,
          animate && "filament-draw"
        )}
      />
    </span>
  )
}
