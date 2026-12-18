"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Check,
  ChevronRight,
  IdCard,
} from "lucide-react"
import { EquipmentNavbar } from "@/components/equipment/EquipmentNavbar"
import { equipmentInventory, type EquipmentItem } from "@/lib/equipment-data"
import {
  endDemoSession,
  getDemoSessionSnapshot,
  getDemoUser,
  subscribeToDemoSession,
} from "@/lib/demo-auth"
import { api } from "@/lib/api"

const cartStorageKey = "photography-equipment-request-cart"

type CartStep = "cart" | "review" | "submitted"

type SavedCartItem = {
  item: EquipmentItem
  borrowDate: string
  returnDate: string
}

function getSavedCart(): SavedCartItem[] {
  if (typeof window === "undefined") {
    return equipmentInventory.slice(0, 3).map((item) => ({
      item,
      borrowDate: "",
      returnDate: "",
    }))
  }

  try {
    const saved = JSON.parse(window.localStorage.getItem(cartStorageKey) ?? "[]")
    if (Array.isArray(saved) && saved.length > 0) {
      return saved.map((entry: EquipmentItem | SavedCartItem) =>
        "item" in entry
          ? entry
          : { item: entry, borrowDate: "", returnDate: "" }
      )
    }
  } catch {}

  return equipmentInventory.slice(0, 3).map((item) => ({
    item,
    borrowDate: "",
    returnDate: "",
  }))
}

function getInitialCart(): EquipmentItem[] {
  return getSavedCart().map((entry) => entry.item)
}

export function RequestCart() {
  const router = useRouter()
  const demoEmail = useSyncExternalStore(
    subscribeToDemoSession,
    getDemoSessionSnapshot,
    () => undefined
  )
  const user = demoEmail ? getDemoUser(demoEmail) : null
  const [step, setStep] = useState<CartStep>("cart")
  const [cart, setCart] = useState<EquipmentItem[]>(getInitialCart)
  const [savedCart, setSavedCart] = useState<SavedCartItem[]>(getSavedCart)
  const firstSavedDates = savedCart[0]
  const [borrowDate, setBorrowDate] = useState(firstSavedDates?.borrowDate ?? "")
  const [returnDate, setReturnDate] = useState(firstSavedDates?.returnDate ?? "")
  const [purpose, setPurpose] = useState("")
  const [agreed, setAgreed] = useState(false)

  useEffect(() => {
    if (demoEmail === null) router.replace("/login")
  }, [demoEmail, router])

  function saveCart(nextCart: EquipmentItem[]) {
    setCart(nextCart)
    const nextSavedCart = nextCart.map((item) => {
      const existing = savedCart.find((entry) => entry.item.id === item.id)
      return {
        item,
        borrowDate: existing?.borrowDate ?? borrowDate,
        returnDate: existing?.returnDate ?? returnDate,
      }
    })
    setSavedCart(nextSavedCart)
    window.localStorage.setItem(cartStorageKey, JSON.stringify(nextSavedCart))
  }

  function removeItem(index: number) {
    saveCart(cart.filter((_, itemIndex) => itemIndex !== index))
  }

  async function submitRequest() {
    if (!agreed || purpose.trim().length < 10 || !borrowDate || !returnDate) return

    try {
      await Promise.all(
        cart.map((item) =>
          api("/requests", {
            method: "POST",
            body: JSON.stringify({
              equipmentId: item.id,
              startDate: `${borrowDate}T12:00:00.000Z`,
              endDate: `${returnDate}T12:00:00.000Z`,
              purpose: purpose.trim(),
            }),
          })
        )
      )
      saveCart([])
      setStep("submitted")
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Unable to submit your equipment request."
      )
    }
  }

  function logout() {
    endDemoSession()
    router.replace("/login")
  }

  function formatDate(date: string) {
    if (!date) return ""
    return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  function getDateConflict() {
    if (!borrowDate || !returnDate) return false

    const start = new Date(`${borrowDate}T12:00:00`)
    const end = new Date(`${returnDate}T12:00:00`)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return false
    }

    return cart.some((item) =>
      item.bookedDates?.some((day) => {
        for (
          let date = new Date(start);
          date <= end;
          date.setDate(date.getDate() + 1)
        ) {
          if (date.getDate() === day) return true
        }
        return false
      })
    )
  }

  const hasDateConflict = getDateConflict()
  const hasInvalidDateRange =
    Boolean(borrowDate && returnDate) &&
    new Date(`${returnDate}T12:00:00`) <
      new Date(`${borrowDate}T12:00:00`)

  if (demoEmail === undefined || !user) {
    return (
      <main
        role="status"
        className="grid min-h-screen place-items-center bg-gradient-to-br from-[#e8f3ff] via-brand-blue to-[#e4f0ff] px-4 text-sm font-medium text-brand-ink/70"
      >
        Checking request cart...
      </main>
    )
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[radial-gradient(circle_at_15%_15%,rgba(255,255,255,0.95),transparent_24%),radial-gradient(circle_at_85%_10%,rgba(255,255,255,0.75),transparent_20%),linear-gradient(135deg,#edf7ff_0%,#d8eafd_48%,#edf5ff_100%)]">
      <EquipmentNavbar
        userName={user.name}
        userEmail={user.email}
        cartCount={cart.length}
        onLogout={logout}
        onNavigate={(section) =>
          router.push(section === "Dashboard" ? "/borrower" : "/borrower/profile")
        }
        onCart={() => router.push("/borrower/cart")}
      />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        <button
          type="button"
          onClick={() => router.push("/equipment")}
          className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/90 bg-white/55 px-4 text-sm font-bold text-brand-ink shadow-[0_10px_24px_-16px_rgb(15_23_42/0.45),inset_0_1px_0_rgb(255_255_255/0.95)] ring-1 ring-brand-slate/20 backdrop-blur-2xl backdrop-saturate-150 transition-[background-color,transform,box-shadow] duration-300 hover:-translate-x-0.5 hover:bg-white/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to equipment
        </button>

        <nav
          aria-label="Request progress"
          className="mb-5 grid grid-cols-3 items-center rounded-2xl border border-white/90 bg-white/45 px-1 py-2 text-center shadow-[0_18px_40px_-24px_rgb(15_23_42/0.38),inset_0_1px_0_rgb(255_255_255/0.98)] ring-1 ring-white/35 backdrop-blur-2xl backdrop-saturate-150 sm:px-4"
        >
          <ProgressStep active={step === "cart"} complete={step !== "cart"} label="1. Cart/Camera Bag" />
          <span className="flex items-center">
            <ChevronRight className="mx-auto size-4 text-brand-ink/50 sm:absolute sm:left-[32%]" />
            <ProgressStep active={step === "review"} complete={step === "submitted"} label="2. Review & Confirm" />
          </span>
          <span className="flex items-center">
            <ChevronRight className="mx-auto size-4 text-brand-ink/50 sm:absolute sm:left-[66%]" />
            <ProgressStep active={step === "submitted"} complete={false} label="3. Request Submitted" />
          </span>
        </nav>

        <AnimatePresence mode="wait">
          {step === "cart" && (
            <motion.div
              key="cart"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.75fr)]"
            >
              <section className="rounded-3xl border border-white/90 bg-white/45 p-5 shadow-[0_24px_54px_-32px_rgb(15_23_42/0.42),inset_0_1px_0_rgb(255_255_255/0.95)] ring-1 ring-brand-slate/20 backdrop-blur-2xl backdrop-saturate-150 sm:p-6">
                <div className="flex items-start justify-between border-b border-brand-slate/70 pb-4">
                  <h1 className="font-display text-2xl font-semibold text-brand-ink">
                    Your Request ({cart.length} items)
                  </h1>
                  <span className="text-xs font-bold tracking-[0.12em] text-brand-ink/70 uppercase">
                    Camera bag
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  {cart.map((item, index) => (
                    <CartItem key={`${item.id}-${index}`} item={item} onRemove={() => removeItem(index)} />
                  ))}
                  {cart.length === 0 && (
                    <div className="grid min-h-36 place-items-center rounded-xl border border-dashed border-brand-slate/80 text-sm text-brand-ink/60">
                      Your request cart is empty.
                    </div>
                  )}
                </div>

                {cart.length > 0 && hasDateConflict && (
                  <div className="mt-4 flex items-start gap-3 rounded-2xl border border-white/75 bg-amber-100/65 px-4 py-3 text-xs font-semibold text-amber-950 shadow-[inset_0_1px_0_rgb(255_255_255/0.8)] backdrop-blur-xl">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                    <span>
                      This item is booked or reserved for your chosen dates.
                      Please choose another borrow or return date.
                    </span>
                  </div>
                )}
                {hasInvalidDateRange && (
                  <div className="mt-4 flex items-start gap-3 rounded-2xl border border-white/75 bg-amber-100/65 px-4 py-3 text-xs font-semibold text-amber-950 shadow-[inset_0_1px_0_rgb(255_255_255/0.8)] backdrop-blur-xl">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                    <span>The return date must be after the borrow date.</span>
                  </div>
                )}
              </section>

              <RequestDetails
                borrowDate={borrowDate}
                returnDate={returnDate}
                purpose={purpose}
                onBorrowDate={setBorrowDate}
                onReturnDate={setReturnDate}
                onPurpose={setPurpose}
                onContinue={() => setStep("review")}
                disabled={
                  cart.length === 0 ||
                  hasDateConflict ||
                  hasInvalidDateRange ||
                  !borrowDate ||
                  !returnDate ||
                  purpose.trim().length < 10
                }
              />
            </motion.div>
          )}

          {step === "review" && (
            <motion.section
              key="review"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="rounded-3xl border border-white/90 bg-white/45 p-5 shadow-[0_24px_54px_-32px_rgb(15_23_42/0.42),inset_0_1px_0_rgb(255_255_255/0.95)] ring-1 ring-brand-slate/20 backdrop-blur-2xl backdrop-saturate-150 sm:p-6"
            >
              <div className="border-b border-brand-slate/70 pb-4">
                <h1 className="font-display text-2xl font-semibold text-brand-ink">Review and confirm</h1>
                <p className="mt-1 text-xs text-brand-ink/60">
                  Verify your equipment list, pickup dates, and borrower contact details before submitting.
                </p>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {cart.map((item, index) => (
                  <div key={`${item.id}-${index}`} className="flex items-center gap-3 rounded-xl border border-brand-slate/75 bg-white/40 p-3">
                    <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl border border-brand-slate/70 bg-brand-blue/45">
                      <Camera className="size-7" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-brand-ink">{item.name}</p>
                      <span className="mt-1 inline-flex rounded-full bg-emerald-200/80 px-3 py-1 text-xs font-semibold text-emerald-950">
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 grid gap-4 rounded-xl border border-brand-slate/70 bg-white/40 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold tracking-[0.08em] text-brand-ink/70 uppercase">Purpose</p>
                  <p className="mt-2 text-sm text-brand-ink">{purpose}</p>
                </div>
                <div>
                  <p className="text-xs font-bold tracking-[0.08em] text-brand-ink/70 uppercase">Borrow → Return</p>
                  <p className="mt-2 text-sm text-brand-ink">{formatDate(borrowDate)} → {formatDate(returnDate)} ({Math.max(1, (new Date(returnDate).getTime() - new Date(borrowDate).getTime()) / 86400000).toFixed(0)} days)</p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 rounded-xl border border-brand-slate/70 bg-white/40 p-4 sm:grid-cols-3">
                <ReviewContact label="Borrower name" value={user.name} />
                <ReviewContact label="Phone" value="093777283337" />
                <ReviewContact label="Email" value={user.email} />
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-xl border border-brand-slate/70 bg-brand-blue/25 p-4 text-sm font-semibold text-brand-ink">
                <IdCard className="size-6 shrink-0" />
                Your request needs approval. Please bring valid ID when you pick up the gear.
              </div>

              <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm font-semibold text-brand-ink">
                <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} className="size-5 accent-brand-amber" />
                I agree to return the equipment on time and in the same condition.
              </label>

              <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button type="button" onClick={() => setStep("cart")} className="rounded-full border border-white/90 bg-white/55 px-6 py-3 text-sm font-bold text-brand-ink shadow-[0_10px_24px_-16px_rgb(15_23_42/0.42),inset_0_1px_0_rgb(255_255_255/0.95)] ring-1 ring-brand-slate/20 backdrop-blur-2xl backdrop-saturate-150 transition-[background-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-white/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent">
                  Back to edit
                </button>
                <button type="button" disabled={!agreed} onClick={submitRequest} className="rounded-full border border-white/70 bg-[linear-gradient(135deg,rgba(255,168,56,0.95),rgba(255,138,0,0.82))] px-7 py-3 text-sm font-bold text-brand-ink shadow-[0_14px_28px_-18px_rgb(255_138_0/0.9),inset_0_1px_0_rgb(255_255_255/0.75)] ring-1 ring-amber-500/20 backdrop-blur-xl transition-[filter,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50">
                  Confirm request
                </button>
              </div>
            </motion.section>
          )}

          {step === "submitted" && (
            <motion.section
              key="submitted"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-3xl border border-white/90 bg-white/45 px-5 py-10 text-center shadow-[0_24px_54px_-32px_rgb(15_23_42/0.42),inset_0_1px_0_rgb(255_255_255/0.95)] ring-1 ring-brand-slate/20 backdrop-blur-2xl backdrop-saturate-150 sm:px-10"
            >
              <div className="mx-auto flex size-16 items-center justify-center rounded-full border-2 border-emerald-500 text-emerald-500">
                <Check className="size-9" />
              </div>
              <h1 className="mt-4 font-display text-3xl font-semibold text-brand-ink">Request sent!</h1>
              <div className="mx-auto mt-7 grid max-w-xl gap-3 text-left sm:grid-cols-3">
                <NextStep number="01" title="Wait for approval" text="Staff will verify gear availability shortly." />
                <NextStep number="02" title="Pick up with ID" text="Present your valid ID card to pick up." />
                <NextStep number="03" title="Return" text="Bring all lenses and accessories back on time." />
              </div>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <button type="button" onClick={() => router.push("/borrower/requests")} className="rounded-full border border-white/70 bg-[linear-gradient(135deg,rgba(255,168,56,0.95),rgba(255,138,0,0.82))] px-7 py-3 text-sm font-bold text-brand-ink shadow-[0_14px_28px_-18px_rgb(255_138_0/0.9),inset_0_1px_0_rgb(255_255_255/0.75)] ring-1 ring-amber-500/20 backdrop-blur-xl transition-[filter,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:brightness-105">
                  View my request
                </button>
                <button type="button" onClick={() => router.push("/equipment")} className="rounded-full border border-white/90 bg-white/55 px-7 py-3 text-sm font-bold text-brand-ink shadow-[0_10px_24px_-16px_rgb(15_23_42/0.42),inset_0_1px_0_rgb(255_255_255/0.95)] ring-1 ring-brand-slate/20 backdrop-blur-2xl backdrop-saturate-150 transition-[background-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-white/75">
                  Browse more equipment
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

function ProgressStep({ active, complete, label }: { active: boolean; complete: boolean; label: string }) {
  return (
    <span className={`mx-auto inline-flex min-h-8 w-full max-w-64 items-center justify-center rounded-full px-2 text-[10px] font-bold text-brand-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.9)] sm:text-sm ${active || complete ? "border border-white/95 bg-white/65 ring-1 ring-brand-slate/20 backdrop-blur-xl" : "text-brand-ink/70"}`}>
      {label}
    </span>
  )
}

function CartItem({ item, onRemove }: { item: EquipmentItem; onRemove: () => void }) {
  return (
    <article className="flex items-center gap-3 rounded-2xl border border-white/85 bg-white/55 p-3 shadow-[0_12px_28px_-22px_rgb(15_23_42/0.38),inset_0_1px_0_rgb(255_255_255/0.92)] ring-1 ring-brand-slate/15 backdrop-blur-xl backdrop-saturate-150 transition-[transform,background-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-white/70">
      <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl border border-white/85 bg-[linear-gradient(145deg,rgba(217,234,253,0.88),rgba(255,255,255,0.58))] shadow-[inset_0_1px_0_rgb(255_255_255/0.95)] ring-1 ring-brand-slate/20">
        <Camera className="size-8" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-sm font-bold text-brand-ink">{item.name}</h2>
        <span className="mt-2 inline-flex rounded-full bg-emerald-200/80 px-3 py-1 text-xs font-semibold text-emerald-950">{item.status}</span>
      </div>
      <button type="button" onClick={onRemove} className="rounded-full border border-white/90 bg-white/65 px-4 py-2 text-sm font-bold text-red-500 shadow-[0_6px_16px_-12px_rgb(15_23_42/0.35),inset_0_1px_0_rgb(255_255_255/0.9)] backdrop-blur-xl transition hover:bg-red-50/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400">
        Remove
      </button>
    </article>
  )
}

function RequestDetails(props: {
  borrowDate: string
  returnDate: string
  purpose: string
  onBorrowDate: (value: string) => void
  onReturnDate: (value: string) => void
  onPurpose: (value: string) => void
  onContinue: () => void
  disabled: boolean
}) {
  return (
    <aside className="rounded-3xl border border-white/90 bg-white/45 p-5 shadow-[0_24px_54px_-32px_rgb(15_23_42/0.42),inset_0_1px_0_rgb(255_255_255/0.95)] ring-1 ring-brand-slate/20 backdrop-blur-2xl backdrop-saturate-150">
      <h2 className="border-b border-brand-slate/70 pb-4 font-display text-xl font-semibold text-brand-ink">Request details</h2>
      <label className="mt-5 block text-xs font-bold text-brand-ink">
        Borrow date *
        <input type="date" value={props.borrowDate} onChange={(event) => props.onBorrowDate(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-white/85 bg-white/60 px-3 text-sm font-normal shadow-[inset_0_1px_2px_rgb(15_23_42/0.05),inset_0_1px_0_rgb(255_255_255/0.85)] backdrop-blur-xl outline-none focus:border-brand-accent focus:ring-4 focus:ring-brand-accent/15" />
      </label>
      <label className="mt-4 block text-xs font-bold text-brand-ink">
        Return date *
        <input type="date" value={props.returnDate} min={props.borrowDate} onChange={(event) => props.onReturnDate(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-white/85 bg-white/60 px-3 text-sm font-normal shadow-[inset_0_1px_2px_rgb(15_23_42/0.05),inset_0_1px_0_rgb(255_255_255/0.85)] backdrop-blur-xl outline-none focus:border-brand-accent focus:ring-4 focus:ring-brand-accent/15" />
      </label>
      <label className="mt-4 block text-xs font-bold text-brand-ink">
        Purpose *
        <textarea
          value={props.purpose}
          onChange={(event) => props.onPurpose(event.target.value)}
          placeholder="Describe what you will use the equipment for"
          minLength={10}
          required
          className="mt-2 h-24 w-full resize-none rounded-xl border border-white/85 bg-white/60 px-3 py-3 text-xs font-normal leading-relaxed shadow-[inset_0_1px_2px_rgb(15_23_42/0.05),inset_0_1px_0_rgb(255_255_255/0.85)] backdrop-blur-xl outline-none placeholder:text-brand-ink/40 focus:border-brand-accent focus:ring-4 focus:ring-brand-accent/15"
        />
        <p
          className={`mt-1 text-right text-[10px] font-semibold ${
            props.purpose.trim().length >= 10
              ? "text-emerald-700"
              : "text-brand-ink/45"
          }`}
        >
          {props.purpose.trim().length}/10 minimum characters
        </p>
      </label>
      <button type="button" disabled={props.disabled} onClick={props.onContinue} className="mt-5 w-full rounded-full border border-white/70 bg-[linear-gradient(135deg,rgba(255,168,56,0.95),rgba(255,138,0,0.82))] py-3 text-sm font-bold text-brand-ink shadow-[0_14px_28px_-18px_rgb(255_138_0/0.9),inset_0_1px_0_rgb(255_255_255/0.75)] ring-1 ring-amber-500/20 backdrop-blur-xl transition-[filter,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50">
        Continue
      </button>
    </aside>
  )
}

function ReviewContact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-bold tracking-[0.06em] text-brand-ink/70 uppercase">{label}</p>
      <p className="mt-1 truncate text-xs text-brand-ink/65">{value}</p>
    </div>
  )
}

function NextStep({ number, title, text }: { number: string; title: string; text: string }) {
  return (
    <article className="min-h-32 rounded-2xl border border-white/90 bg-white/55 p-4 shadow-[0_14px_30px_-24px_rgb(15_23_42/0.4),inset_0_1px_0_rgb(255_255_255/0.92)] ring-1 ring-brand-slate/15 backdrop-blur-xl backdrop-saturate-150">
      <p className="text-[10px] font-bold tracking-[0.12em] text-brand-ink/60 uppercase">Next step {number}</p>
      <h2 className="mt-1 text-sm font-bold text-brand-ink">{title}</h2>
      <p className="mt-2 text-xs leading-relaxed text-brand-ink/65">{text}</p>
    </article>
  )
}
