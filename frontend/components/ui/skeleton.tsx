import { cn } from "@/lib/utils"

/** Shimmering placeholder used while a view's first payload is in flight. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("shimmer rounded-md bg-muted/60", className)}
      {...props}
    />
  )
}

/** Stand-in for a list of cards — matches the real row height so nothing jumps. */
function SkeletonRows({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="surface flex flex-col gap-2 rounded-lg px-4 py-3.5">
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      ))}
    </div>
  )
}

export { Skeleton, SkeletonRows }
