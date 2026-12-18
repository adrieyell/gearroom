import {
  FaFacebookF,
  FaInstagram,
  FaPinterestP,
  FaTiktok,
} from "react-icons/fa6"
import { siteConfig } from "@/lib/site"
import { Logo } from "./Logo"

const socials = [
  { label: "Instagram", icon: FaInstagram },
  { label: "Facebook", icon: FaFacebookF },
  { label: "Pinterest", icon: FaPinterestP },
  { label: "TikTok", icon: FaTiktok },
]

export function Footer() {
  return (
    <footer className="border-t-2 border-brand-ink/30 bg-brand-blue">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-8 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
        <Logo />

        {/* Placeholders: swap each <span> for a <a href="..."> once you have real links */}
        <ul className="flex items-center gap-6" aria-label="Social media">
          {socials.map(({ label, icon: Icon }) => (
            <li key={label}>
              <span role="img" aria-label={label} className="text-brand-ink">
                <Icon className="size-6" aria-hidden="true" />
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="pb-6 text-center text-sm text-brand-ink/50">
        © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
      </p>
    </footer>
  )
}
