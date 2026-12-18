import Link from "next/link"
import { Aperture } from "lucide-react"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"

type LogoProps = {
  /** Hide the text on very small phones so the navbar never overflows */
  hideNameOnTiny?: boolean
}

export function Logo({ hideNameOnTiny = false }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} home`}
      className="group flex items-center gap-2.5"
    >
      <Aperture
        className="size-8 transition-transform duration-500 group-hover:rotate-[30deg]"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <span
        className={cn(
          "font-display text-sm tracking-wide uppercase sm:text-base",
          hideNameOnTiny && "max-[420px]:hidden"
        )}
      >
        {siteConfig.name}
      </span>
    </Link>
  )
}
