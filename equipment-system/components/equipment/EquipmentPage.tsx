"use client"

import { useEffect, useMemo, useState, useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { ArrowUp, Camera, ChevronLeft, ChevronRight, X } from "lucide-react"
import { EquipmentCard } from "@/components/equipment/EquipmentCard"
import { EquipmentNavbar } from "@/components/equipment/EquipmentNavbar"
import { ProductModal } from "@/components/equipment/ProductModal"
import { Footer } from "@/components/landing/Footer"
import {
  equipmentInventory as demoEquipmentInventory,
  equipmentCategories,
  equipmentConditions,
  equipmentStatuses,
  type EquipmentCategory,
  type EquipmentCondition,
  type EquipmentItem,
  type EquipmentStatus,
} from "@/lib/equipment-data"
import { api } from "@/lib/api"
import {
  endDemoSession,
  getDemoSessionSnapshot,
  getDemoUser,
  subscribeToDemoSession,
  type DemoUser,
} from "@/lib/demo-auth"

const pageSize = 6
const cartStorageKey = "photography-equipment-request-cart"

type SavedCartItem = {
  item: EquipmentItem
  borrowDate: string
  returnDate: string
}

function toLocalDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

type Filters = {
  category: EquipmentCategory | "All"
  status: EquipmentStatus | "All"
  condition: EquipmentCondition | "All"
}

const emptyFilters: Filters = {
  category: "All",
  status: "All",
  condition: "All",
}

export function EquipmentPage() {
  const router = useRouter()
  const demoEmail = useSyncExternalStore(
    subscribeToDemoSession,
    getDemoSessionSnapshot,
    () => undefined
  )
  const user: DemoUser | null = demoEmail ? getDemoUser(demoEmail) : null
  const [search, setSearch] = useState("")
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [currentPage, setCurrentPage] = useState(1)
  const [cartCount, setCartCount] = useState(() => {
    if (typeof window === "undefined") return 0
    try {
      const saved = JSON.parse(window.localStorage.getItem(cartStorageKey) ?? "[]")
      return Array.isArray(saved) ? saved.length : 0
    } catch {
      return 0
    }
  })
  const [notice, setNotice] = useState("")
  const [selectedItem, setSelectedItem] = useState<EquipmentItem | null>(null)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [equipmentInventory, setEquipmentInventory] = useState<EquipmentItem[]>(
    []
  )

  useEffect(() => {
    async function loadEquipment() {
      try {
        const items = await api<
          Array<Omit<EquipmentItem, "id"> & { _id: string }>
        >("/equipment")
        setEquipmentInventory(
          items.map((item) => ({
            ...item,
            id: item._id,
            bookedDates: item.bookedDates ?? [],
          }))
        )
      } catch {
        setEquipmentInventory([])
      }
    }

    void loadEquipment()
    const interval = window.setInterval(() => void loadEquipment(), 10000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    if (demoEmail === null) router.replace("/login")
  }, [demoEmail, router])

  useEffect(() => {
    if (!selectedItem) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedItem(null)
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [selectedItem])

  useEffect(() => {
    function handleScroll() {
      setShowBackToTop(window.scrollY > 280)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const filteredItems = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return equipmentInventory.filter((item) => {
      const matchesSearch =
        !normalizedSearch ||
        item.name.toLowerCase().includes(normalizedSearch) ||
        item.assetTag.toLowerCase().includes(normalizedSearch) ||
        item.category.toLowerCase().includes(normalizedSearch)

      return (
        matchesSearch &&
        (filters.category === "All" || item.category === filters.category) &&
        (filters.status === "All" || item.status === filters.status) &&
        (filters.condition === "All" || item.condition === filters.condition)
      )
    })
  }, [equipmentInventory, filters, search])

  const pageCount = Math.max(1, Math.ceil(filteredItems.length / pageSize))
  const visibleItems = filteredItems.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  function changeSearch(value: string) {
    setSearch(value)
    setCurrentPage(1)
  }

  function changeFilter<Key extends keyof Filters>(
    key: Key,
    value: Filters[Key]
  ) {
    setFilters((current) => ({ ...current, [key]: value }))
    setCurrentPage(1)
  }

  function clearFilters() {
    setSearch("")
    setFilters(emptyFilters)
    setCurrentPage(1)
  }

  async function addToRequest(
    item: EquipmentItem,
    startDate?: Date,
    endDate?: Date
  ) {
    if (!startDate || !endDate) {
      setNotice("Choose a pickup and return date before submitting.")
      return
    }

    addItemToCart(item, startDate, endDate)
    setNotice(`${item.name} was added to your request cart.`)
    setSelectedItem(null)

    function addItemToCart(
      item: EquipmentItem,
      borrowDate: Date,
      returnDate: Date
    ) {
      try {
        const saved = JSON.parse(window.localStorage.getItem(cartStorageKey) ?? "[]")
        const items = Array.isArray(saved) ? saved : []
        const getItemId = (cartItem: unknown) =>
          typeof cartItem === "object" &&
          cartItem !== null &&
          "item" in cartItem
            ? (cartItem.item as EquipmentItem).id
            : (cartItem as EquipmentItem).id

        if (!items.some((cartItem) => getItemId(cartItem) === item.id)) {
          const nextItems: SavedCartItem[] = [
            ...items.map((cartItem: SavedCartItem | EquipmentItem) =>
              "item" in cartItem ? cartItem : {
                item: cartItem,
                borrowDate: "",
                returnDate: "",
              }
            ),
            {
              item,
              borrowDate: toLocalDateKey(borrowDate),
              returnDate: toLocalDateKey(returnDate),
            },
          ]
          window.localStorage.setItem(cartStorageKey, JSON.stringify(nextItems))
          setCartCount(nextItems.length)
        }
      } catch {
        setCartCount((count) => count + 1)
      }
    }
  }

  function logout() {
    endDemoSession()
    router.replace("/login")
  }

  function navigateFromEquipmentMenu(section: "My Profile" | "Dashboard") {
    router.push(section === "Dashboard" ? "/borrower" : "/borrower/profile")
  }

  if (demoEmail === undefined || !user) {
    return (
      <main
        role="status"
        className="grid min-h-screen place-items-center bg-gradient-to-br from-[#e8f3ff] via-brand-blue to-[#e4f0ff] px-4 text-sm font-medium text-brand-ink/70"
      >
        Checking demo sign-in...
      </main>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-[#e8f3ff] via-brand-blue to-[#e4f0ff]">
      <EquipmentNavbar
        userName={user.name}
        userEmail={user.email}
        cartCount={cartCount}
        onLogout={logout}
        onNavigate={navigateFromEquipmentMenu}
        onCart={() => router.push("/borrower/cart")}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-5">
          <p className="text-xs font-semibold tracking-[0.16em] text-brand-accent uppercase">
            Equipment library
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-brand-ink sm:text-4xl">
            Browse equipment
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-ink/65">
            Find the right gear for your next project. Check availability and
            condition before adding an item to your request.
          </p>
        </div>

        <section
          aria-label="Search and filter equipment"
          className="mb-5 grid gap-3 rounded-2xl border border-white/85 bg-white/45 p-3 shadow-[0_18px_44px_-30px_rgb(15_23_42/0.36),inset_0_1px_0_rgb(255_255_255/0.95)] backdrop-blur-2xl sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.5fr)_repeat(3,minmax(0,1fr))] lg:p-4"
        >
          <label className="relative block">
            <span className="sr-only">Search equipment list</span>
            <Camera
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-brand-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => changeSearch(event.target.value)}
              placeholder="Search equipment..."
              className="h-10 w-full rounded-xl border border-white/85 bg-white/55 pr-3 pl-9 text-sm text-brand-ink shadow-[inset_0_1px_2px_rgb(15_23_42/0.06)] backdrop-blur-xl transition outline-none focus:border-brand-accent focus:ring-4 focus:ring-brand-accent/15"
            />
          </label>

          <label className="block">
            <span className="sr-only">Filter by category</span>
            <select
              value={filters.category}
              onChange={(event) =>
                changeFilter(
                  "category",
                  event.target.value as Filters["category"]
                )
              }
              className="h-10 w-full rounded-xl border border-white/85 bg-white/55 px-3 text-sm text-brand-ink shadow-[inset_0_1px_2px_rgb(15_23_42/0.06)] backdrop-blur-xl transition outline-none focus:border-brand-accent focus:ring-4 focus:ring-brand-accent/15"
            >
              <option value="All">Category: All</option>
              {equipmentCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="sr-only">Filter by status</span>
            <select
              value={filters.status}
              onChange={(event) =>
                changeFilter("status", event.target.value as Filters["status"])
              }
              className="h-10 w-full rounded-xl border border-white/85 bg-white/55 px-3 text-sm text-brand-ink shadow-[inset_0_1px_2px_rgb(15_23_42/0.06)] backdrop-blur-xl transition outline-none focus:border-brand-accent focus:ring-4 focus:ring-brand-accent/15"
            >
              <option value="All">Status: All</option>
              {equipmentStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="sr-only">Filter by condition</span>
            <select
              value={filters.condition}
              onChange={(event) =>
                changeFilter(
                  "condition",
                  event.target.value as Filters["condition"]
                )
              }
              className="h-10 w-full rounded-xl border border-white/85 bg-white/55 px-3 text-sm text-brand-ink shadow-[inset_0_1px_2px_rgb(15_23_42/0.06)] backdrop-blur-xl transition outline-none focus:border-brand-accent focus:ring-4 focus:ring-brand-accent/15"
            >
              <option value="All">Condition: All</option>
              {equipmentConditions.map((condition) => (
                <option key={condition} value={condition}>
                  {condition}
                </option>
              ))}
            </select>
          </label>
        </section>

        <div
          aria-live="polite"
          className="mb-3 flex min-h-6 items-center justify-between gap-3"
        >
          <p className="text-xs font-medium text-brand-ink/60">
            {filteredItems.length > 0
              ? `Showing ${(currentPage - 1) * pageSize + 1}–${Math.min(
                  currentPage * pageSize,
                  filteredItems.length
                )} of ${filteredItems.length} items`
              : "0 equipment items"}
          </p>
          {(search ||
            Object.values(filters).some((filter) => filter !== "All")) && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-brand-accent underline underline-offset-2 hover:text-brand-ink"
            >
              Clear filters
            </button>
          )}
        </div>

        {visibleItems.length > 0 ? (
          <motion.div
            layout
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visibleItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.34,
                  delay: index * 0.045,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <EquipmentCard
                  item={item}
                  onInspect={setSelectedItem}
                  onAddToRequest={setSelectedItem}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-white/90 bg-white/40 px-6 py-12 text-center shadow-[0_16px_40px_-30px_rgb(15_23_42/0.28),inset_0_1px_0_rgb(255_255_255/0.9)] backdrop-blur-2xl">
            <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-brand-blue/70 text-brand-accent">
              <Camera className="size-6" aria-hidden="true" />
            </span>
            <h2 className="font-display text-xl font-semibold text-brand-ink">
              No results found
            </h2>
            <p className="mt-2 max-w-sm text-sm text-brand-ink/65">
              Try a different search or adjust your filters to see available
              equipment.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-full border border-white/85 bg-white/60 px-4 py-2 text-sm font-semibold text-brand-ink shadow-sm backdrop-blur-xl transition hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              Clear search and filters
            </button>
          </div>
        )}

        {pageCount > 1 && (
          <nav
            aria-label="Equipment pages"
            className="mt-7 flex items-center justify-center gap-2"
          >
            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              className="inline-flex size-9 items-center justify-center rounded-full border border-white/85 bg-white/55 text-brand-ink shadow-sm backdrop-blur-xl transition hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map(
              (page) => (
                <button
                  key={page}
                  type="button"
                  aria-current={currentPage === page ? "page" : undefined}
                  onClick={() => setCurrentPage(page)}
                  className={`inline-flex size-9 items-center justify-center rounded-full border text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                    currentPage === page
                      ? "border-white/60 bg-brand-ink/90 text-white shadow-md"
                      : "border-white/85 bg-white/55 text-brand-ink shadow-sm backdrop-blur-xl hover:bg-white/85"
                  }`}
                >
                  {page}
                </button>
              )
            )}
            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage === pageCount}
              onClick={() =>
                setCurrentPage((page) => Math.min(pageCount, page + 1))
              }
              className="inline-flex size-9 items-center justify-center rounded-full border border-brand-slate bg-white text-brand-ink transition hover:bg-brand-blue/50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </nav>
        )}
      </main>

      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            className="fixed right-4 bottom-4 z-40 flex max-w-sm items-start gap-3 rounded-xl border border-white/85 bg-white/75 px-4 py-3 text-sm text-brand-ink shadow-xl shadow-brand-ink/10 backdrop-blur-2xl"
          >
            <p>{notice}</p>
            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => setNotice("")}
              className="text-brand-ink/55 transition hover:rotate-90 hover:text-brand-ink"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            aria-label="Back to top"
            title="Back to top"
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.92 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed right-5 bottom-5 z-30 inline-flex size-12 items-center justify-center rounded-full border border-white/85 bg-white/70 text-brand-ink shadow-[0_10px_28px_rgb(15_23_42/0.18),inset_0_1px_0_rgb(255_255_255/0.95)] backdrop-blur-2xl transition hover:-translate-y-0.5 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            <ArrowUp className="size-5" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      <ProductModal
        key={selectedItem?.id ?? "closed"}
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onAddToRequest={addToRequest}
      />

      <Footer />
    </div>
  )
}
