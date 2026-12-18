"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ChevronDown, LogOut, ShoppingCart, UserRound } from "lucide-react"
import { Logo } from "@/components/landing/Logo"

type EquipmentNavbarProps = {
  userName: string
  userEmail: string
  cartCount: number
  onLogout: () => void
  onNavigate: (section: "My Profile" | "Dashboard") => void
  onCart: () => void
}

export function EquipmentNavbar({
  userName,
  userEmail,
  cartCount,
  onLogout,
  onNavigate,
  onCart,
}: EquipmentNavbarProps) {
  const [profileOpen, setProfileOpen] = useState(false)
  function openSection(section: "My Profile" | "Dashboard") {
    setProfileOpen(false)
    onNavigate(section)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/80 bg-white/65 shadow-[0_8px_28px_-18px_rgb(15_23_42/0.4)] backdrop-blur-2xl">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <nav
          aria-label="Equipment navigation"
          className="flex items-center justify-between gap-4"
        >
          <Logo hideNameOnTiny />

          <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="relative">
              <button
                type="button"
                aria-label={`Request cart, ${cartCount} items`}
                onClick={() => {
                  setProfileOpen(false)
                  onCart()
                }}
                className="relative inline-flex size-10 items-center justify-center rounded-full border border-white/85 bg-white/55 text-brand-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_4px_14px_rgb(15_23_42/0.08)] backdrop-blur-xl transition hover:bg-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                <ShoppingCart className="size-4" aria-hidden="true" />
                <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full border-2 border-white bg-brand-amber text-[10px] leading-none font-bold text-brand-ink">
                  {cartCount}
                </span>
              </button>
            </div>

            <div className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                onClick={() => {
                  setProfileOpen((open) => !open)
                }}
                className="inline-flex h-10 items-center gap-1 rounded-full border border-white/85 bg-white/55 px-2 text-sm font-semibold text-brand-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_4px_14px_rgb(15_23_42/0.08)] backdrop-blur-xl transition hover:bg-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent sm:gap-2 sm:px-4"
              >
                <UserRound className="size-4" aria-hidden="true" />
                <span className="max-w-14 truncate sm:max-w-24">
                  {userName}
                </span>
                <ChevronDown
                  className={`size-4 transition-transform ${profileOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
              <AnimatePresence initial={false}>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    role="menu"
                    aria-label="Profile menu"
                    className="absolute top-12 right-0 z-40 w-56 origin-top-right overflow-hidden rounded-xl border border-white/85 bg-gradient-to-br from-white/80 via-white/55 to-white/40 py-1 shadow-[0_20px_48px_-20px_rgb(15_23_42/0.28),inset_0_1px_0_rgb(255_255_255/0.95)] ring-1 ring-white/35 backdrop-blur-2xl backdrop-saturate-150"
                  >
                    <div className="border-b border-white/75 bg-white/20 px-4 py-3">
                      <p className="truncate text-sm font-semibold text-brand-ink">
                        {userName}
                      </p>
                      <p className="truncate text-xs text-brand-ink/60">
                        {userEmail}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => openSection("My Profile")}
                      className="w-full px-4 py-2.5 text-left text-sm text-brand-ink transition hover:bg-white/55 focus-visible:bg-white/55 focus-visible:outline-none"
                    >
                      My Profile
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => openSection("Dashboard")}
                      className="w-full px-4 py-2.5 text-left text-sm text-brand-ink transition hover:bg-white/55 focus-visible:bg-white/55 focus-visible:outline-none"
                    >
                      Dashboard
                    </button>
                    <div className="my-1 border-t border-white/80" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={onLogout}
                      className="inline-flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-red-700 transition hover:bg-red-50/60 focus-visible:bg-red-50/60 focus-visible:outline-none"
                    >
                      <LogOut className="size-4" aria-hidden="true" />
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </nav>
      </div>
    </header>
  )
}
