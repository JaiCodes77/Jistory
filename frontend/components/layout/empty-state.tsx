import Link from "next/link"

import { BrandLogo } from "@/components/layout/brand-logo"
import { buttonVariants } from "@/components/ui/button"

type EmptyStateProps = {
  title: string
  description: string
  actionHref?: string
  actionLabel?: string
}

export function EmptyState({
  title,
  description,
  actionHref = "/import",
  actionLabel = "Import conversations",
}: EmptyStateProps) {
  return (
    <div className="surface edge-lit relative flex flex-col items-center gap-4 overflow-hidden rounded-xl px-6 py-16 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-40 opacity-70"
        style={{
          background:
            "radial-gradient(60% 100% at 50% 0%, var(--aurora-a), transparent 70%)",
        }}
      />
      <BrandLogo size={52} alt="Jistory" glow className="relative" />
      <p className="relative font-heading text-xl tracking-tight">{title}</p>
      <p className="relative max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      <Link href={actionHref} className={buttonVariants({ className: "relative mt-1" })}>
        {actionLabel}
      </Link>
    </div>
  )
}
