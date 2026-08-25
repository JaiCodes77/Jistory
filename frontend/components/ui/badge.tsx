import * as React from "react"

import { cn } from "@/lib/utils"

type BadgeVariant = "default" | "outline" | "muted" | "primary" | "tinted"

function Badge({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"span"> & { variant?: BadgeVariant }) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[10.5px] font-medium tracking-wide whitespace-nowrap",
        variant === "default" && "border-transparent bg-muted text-foreground",
        variant === "outline" && "border-border bg-card/40 text-muted-foreground",
        variant === "muted" && "border-transparent bg-muted/60 text-muted-foreground",
        variant === "primary" && "border-primary/30 bg-primary/12 text-primary",
        // `tinted` expects source colours to come in through className.
        variant === "tinted" && "border",
        className
      )}
      {...props}
    />
  )
}

export { Badge }
