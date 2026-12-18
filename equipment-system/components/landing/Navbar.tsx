"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { LogIn, UserPlus } from "lucide-react"
import { Logo } from "./Logo"

export function Navbar() {
  return (
    <motion.header
      className="border-b border-white/70 bg-brand-blue/75 shadow-sm shadow-brand-ink/5 backdrop-blur-xl"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <nav
          aria-label="Main navigation"
          className="flex items-center justify-between py-4"
        >
          <Logo hideNameOnTiny />

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/#about"
              className="rounded-full px-2 py-2.5 text-xs font-medium text-brand-ink transition-colors hover:bg-white/45 sm:px-3 sm:text-sm"
            >
              About
            </Link>
            <Link
              href="/#faq"
              className="rounded-full px-2 py-2.5 text-xs font-medium text-brand-ink transition-colors hover:bg-white/45 sm:px-3 sm:text-sm"
            >
              FAQ
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/45 px-3 py-2.5 text-xs font-medium text-brand-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_4px_16px_rgb(15_23_42/0.08)] backdrop-blur-xl transition duration-200 hover:bg-white/65 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.95),0_6px_20px_rgb(15_23_42/0.12)] active:scale-95 sm:px-4 sm:text-sm"
            >
              <LogIn className="hidden size-4 sm:block" aria-hidden="true" />
              Login
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-brand-ink px-3 py-2.5 text-xs font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_8px_24px_rgb(15_23_42/0.2)] backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:bg-brand-ink/90 hover:shadow-lg active:translate-y-0 active:scale-95 sm:px-5 sm:text-sm"
            >
              <UserPlus className="hidden size-4 sm:block" aria-hidden="true" />
              Register
            </Link>
          </div>
        </nav>
      </div>
    </motion.header>
  )
}
