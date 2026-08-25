import { cn } from "@/lib/utils"

type BrandLogoProps = {
  size?: number
  className?: string
  alt?: string
  /** Adds the teal halo used in the sidebar and empty states. */
  glow?: boolean
}

export function BrandLogo({
  size = 28,
  className,
  alt = "",
  glow = false,
}: BrandLogoProps) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center",
        className
      )}
      style={{ width: size, height: size }}
    >
      {glow ? (
        <span
          aria-hidden
          className="absolute inset-0 rounded-full bg-primary/25 blur-md"
        />
      ) : null}
      <span
        className={cn(
          "relative inline-flex size-full overflow-hidden rounded-full bg-[#080c11] ring-1 ring-border",
          glow && "ring-primary/30"
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.png"
          alt={alt}
          width={size}
          height={size}
          className="size-full object-cover"
          aria-hidden={alt ? undefined : true}
        />
      </span>
    </span>
  )
}
