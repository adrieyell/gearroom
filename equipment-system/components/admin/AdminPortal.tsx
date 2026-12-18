"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import {
  Aperture,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  LogOut,
  Search,
  UserRound,
  X,
} from "lucide-react"
import { api } from "@/lib/api"
import {
  endDemoSession,
  getDemoSessionSnapshot,
  getDemoUser,
  subscribeToDemoSession,
} from "@/lib/demo-auth"

type AdminSection = "dashboard" | "users" | "audit"

type EquipmentRecord = {
  _id: string
  name: string
  status: string
}

type RequestRecord = {
  _id: string
  status: string
  equipment: { name: string }
  user: { name: string }
}

type UserRecord = {
  _id: string
  name: string
  email: string
  phone?: string
  role: "borrower" | "staff" | "admin"
  createdAt: string
}

type AuditRecord = {
  _id: string
  createdAt: string
  action: string
  details?: Record<string, unknown>
  user?: { name: string; email: string } | null
}

const glassCard =
  "rounded-2xl border border-white/90 bg-white/55 shadow-[0_18px_44px_-30px_rgb(15_23_42/0.38),inset_0_1px_0_rgb(255_255_255/0.95)] ring-1 ring-brand-slate/20 backdrop-blur-2xl backdrop-saturate-150"

const navItems: { id: AdminSection; label: string; href: string }[] = [
  { id: "dashboard", label: "Admin Dashboard", href: "/admin" },
  { id: "users", label: "Users", href: "/admin/users" },
  { id: "audit", label: "Audit Log", href: "/admin/audit-log" },
]

export function AdminPortal({ section }: { section: AdminSection }) {
  const router = useRouter()
  const demoEmail = useSyncExternalStore(
    subscribeToDemoSession,
    getDemoSessionSnapshot,
    () => undefined
  )
  const user = demoEmail ? getDemoUser(demoEmail) : null
  const [profileOpen, setProfileOpen] = useState(false)

  useEffect(() => {
    if (demoEmail === null) router.replace("/login")
  }, [demoEmail, router])

  function logout() {
    endDemoSession()
    router.replace("/login")
  }

  if (demoEmail === undefined || !user) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#e6f1fb] text-brand-ink">
        Loading admin portal...
      </main>
    )
  }
  if (user.role !== "admin") {
    router.replace(user.role === "staff" ? "/staff" : "/login")
    return <main className="grid min-h-screen place-items-center bg-[#e6f1fb] text-brand-ink">Redirecting...</main>
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_12%_8%,rgba(255,255,255,0.95),transparent_22%),linear-gradient(135deg,#edf7ff_0%,#dfeafa_55%,#edf5ff_100%)] text-brand-ink">
      <header className="sticky top-0 z-30 border-b border-white/85 bg-white/65 backdrop-blur-2xl backdrop-saturate-150">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <button type="button" onClick={() => router.push("/")} className="flex items-center gap-2.5">
            <Aperture className="size-8" />
            <span className="hidden font-display text-sm tracking-wide uppercase sm:block">Gear Room</span>
          </button>
          <div className="flex min-w-0 items-center gap-2">
            <div className="relative">
              <button type="button" onClick={() => setProfileOpen((open) => !open)} className="inline-flex h-10 items-center gap-2 rounded-full border border-white/90 bg-white/55 px-3 text-sm font-bold shadow-sm backdrop-blur-xl">
                <UserRound className="size-4" />
                {user.name}
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute right-0 mt-2 w-44 rounded-xl border border-white/90 bg-white/80 p-2 shadow-xl backdrop-blur-2xl">
                    <button type="button" onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-700 hover:bg-red-50">
                      <LogOut className="size-4" /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <nav aria-label="Admin sections" className="mb-5 flex items-center rounded-2xl border border-white/90 bg-white/45 p-1.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.95),0_12px_28px_-22px_rgb(15_23_42/0.35)] backdrop-blur-2xl">
          <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => router.push(item.href)}
                className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${section === item.id ? "text-brand-ink" : "text-brand-ink/75 hover:bg-white/55"}`}
              >
                {section === item.id && <motion.span layoutId="admin-active" className="absolute inset-0 rounded-full border border-white/95 bg-brand-blue/60 ring-1 ring-brand-slate/20" />}
                <span className="relative">{item.label}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => router.push("/staff")} className="ml-2 hidden shrink-0 items-center gap-1.5 rounded-full border border-brand-slate/70 bg-white/55 px-4 py-2 text-sm font-bold sm:inline-flex">
            Open Staff Pages <ChevronRight className="size-4" />
          </button>
        </nav>

        {section === "dashboard" && <DashboardContent />}
        {section === "users" && <UsersContent />}
        {section === "audit" && <AuditContent />}
      </main>
    </div>
  )
}

function DashboardContent() {
  const router = useRouter()
  const [equipment, setEquipment] = useState<EquipmentRecord[]>([])
  const [requests, setRequests] = useState<RequestRecord[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([])

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [equipmentItems, loanRequests] = await Promise.all([
          api<EquipmentRecord[]>("/equipment"),
          api<RequestRecord[]>("/requests"),
        ])
        setEquipment(equipmentItems)
        setRequests(loanRequests)
        try {
          setAuditLogs(await api<AuditRecord[]>("/audit-logs"))
        } catch {
          setAuditLogs([])
        }
      } catch {
        setEquipment([])
        setRequests([])
      }
    }
    void loadDashboardData()
    const interval = window.setInterval(() => void loadDashboardData(), 10000)
    return () => window.clearInterval(interval)
  }, [])

  const available = equipment.filter((item) => item.status === "Available").length
  const borrowed = equipment.filter((item) => item.status === "Checked Out").length
  const overdue = requests.filter((item) => item.status === "Overdue").length
  const maintenance = equipment.filter((item) => item.status === "Maintenance").length
  const reserved = equipment.filter((item) => item.status === "Reserved").length
  const grouped = new Map<string, number>()
  requests.forEach((request) => {
    const name = request.equipment?.name || "Unknown equipment"
    grouped.set(name, (grouped.get(name) ?? 0) + 1)
  })
  const mostBorrowed = [...grouped.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3)
  const statusCounts = [
    { label: "Available", value: available, color: "#86efac" },
    { label: "Borrowed", value: borrowed, color: "#38bdf8" },
    { label: "Reserved", value: reserved, color: "#94a3b8" },
    { label: "Maintenance", value: maintenance, color: "#f59e0b" },
  ]
  const statusTotal = statusCounts.reduce((total, status) => total + status.value, 0)
  let statusStop = 0
  const pieSegments = statusCounts
    .filter((status) => status.value > 0)
    .map((status) => {
      const start = statusStop
      statusStop += statusTotal ? (status.value / statusTotal) * 100 : 0
      return `${status.color} ${start}% ${statusStop}%`
    })
    .join(", ")

  const metrics = [
    { label: "TOTAL", value: equipment.length, tone: "border-brand-slate/80" },
    { label: "AVAILABLE", value: available, tone: "border-emerald-400/80 text-emerald-600" },
    { label: "BORROWED", value: borrowed, tone: "border-brand-slate/80" },
    { label: "OVERDUE", value: overdue, tone: "border-red-400/80 text-red-600" },
    { label: "UNDER MAINTENANCE", value: maintenance, tone: "border-amber-500/80 text-amber-800" },
  ]

  return (
    <div className="grid gap-4">
      <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {metrics.map((metric) => (
          <div key={metric.label} className={`${glassCard} ${metric.tone} min-h-24 p-4`}>
            <p className="text-[11px] font-bold leading-tight">{metric.label}</p>
            <p className="mt-2 font-display text-3xl font-semibold">{metric.value}</p>
          </div>
        ))}
      </section>

      <section className={`${glassCard} p-5`}>
        <h2 className="font-display text-lg font-semibold">Most Borrowed</h2>
        <div className="mt-4 space-y-4">
          {mostBorrowed.length ? mostBorrowed.map(([name, count], index) => {
            const maxCount = mostBorrowed[0][1]
            const width = Math.max(12, (count / maxCount) * 100)
            const colors = ["bg-amber-400", "bg-slate-500", "bg-brand-slate"]
            return (
              <div key={`${name}-${index}`}>
                <div className="mb-1.5 flex items-center justify-between gap-4 text-sm">
                  <span className="truncate font-bold">{name}</span>
                  <span className="shrink-0 text-xs font-bold">{count} Loans</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-brand-slate/35">
                  <div className={`h-full rounded-full ${colors[index]}`} style={{ width: `${width}%` }} />
                </div>
              </div>
            )
          }) : (
            <p className="rounded-xl border border-dashed border-brand-slate/50 bg-white/35 py-8 text-center text-sm text-brand-ink/55">
              No borrow activity yet.
            </p>
          )}
        </div>
      </section>

      <section className={`${glassCard} grid min-h-44 gap-5 p-5 md:grid-cols-[1fr_240px]`}>
        <div>
          <h2 className="font-display text-lg font-semibold">Equipment by Status</h2>
          <div className="mt-5 grid gap-3 text-sm">
            {[
              ["Available", available, "bg-emerald-300"],
              ["Borrowed", borrowed, "bg-sky-700"],
              ["Reserved", reserved, "bg-slate-400"],
              ["Maintenance", maintenance, "bg-amber-700"],
            ].map(([label, value, dot]) => (
              <div key={String(label)} className="flex items-center gap-3">
                <span className={`size-3.5 rounded-full ${dot}`} />
                <span className="font-bold">{label} ({statusTotal ? Math.round((Number(value) / statusTotal) * 100) : 0}%)</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative mx-auto flex size-40 items-center justify-center">
          <div
            className="absolute inset-0 rounded-full shadow-[0_18px_36px_-22px_rgb(15_23_42/0.5),inset_0_0_0_1px_rgb(255_255_255/0.9)] ring-8 ring-white/60"
            style={{
              background: statusTotal
                ? `conic-gradient(${pieSegments})`
                : "conic-gradient(#dbe4ec 0 100%)",
            }}
            aria-label="Equipment status pie chart"
          />
          <div className="relative flex size-20 items-center justify-center rounded-full border border-white/80 bg-white/75 shadow-inner backdrop-blur-xl">
            <div className="text-center">
              <p className="font-display text-2xl font-semibold">{statusTotal}</p>
              <p className="text-[9px] font-bold tracking-wide text-brand-ink/55">TOTAL</p>
            </div>
          </div>
        </div>
      </section>

      <section className={`${glassCard} p-4`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xs font-bold tracking-[0.08em] text-brand-ink/65">RECENT SYSTEM ACTIVITY</h2>
          <button type="button" onClick={() => router.push("/admin/audit-log")} className="shrink-0 rounded-full border border-brand-slate/70 bg-white/55 px-3 py-1.5 text-xs font-bold">
            View Audit Log
          </button>
        </div>
        {auditLogs.length ? (
          <ul className="mt-2 space-y-1 text-xs">
            {auditLogs.slice(0, 4).map((log) => (
              <li key={log._id} className="rounded-lg border border-brand-slate/35 bg-white/35 px-3 py-2">
                <span className="mr-1.5 text-brand-accent">•</span>
                <strong>{log.user?.name || "System"}</strong>
                {" — "}
                {log.action.replaceAll("_", " ").toLowerCase()}
                <span className="ml-1 text-brand-ink/45">
                  {new Date(log.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 rounded-lg border border-dashed border-brand-slate/50 bg-white/35 px-3 py-4 text-center text-xs text-brand-ink/55">
            No system activity yet.
          </p>
        )}
      </section>
    </div>
  )
}

function UsersContent() {
  const [users, setUsers] = useState<UserRecord[]>([])
  const [search, setSearch] = useState("")

  useEffect(() => {
    async function loadUsers() {
      try {
        setUsers(await api<UserRecord[]>("/users?all=true"))
      } catch {
        setUsers([])
      }
    }
    void loadUsers()
    const interval = window.setInterval(() => void loadUsers(), 10000)
    return () => window.clearInterval(interval)
  }, [])

  const visible = users.filter((user) =>
    `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase())
  )

  async function changeRole(user: UserRecord, role: UserRecord["role"]) {
    await api<{ user: { role: UserRecord["role"] } }>(`/users/${user._id}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    })
    setUsers((current) => current.map((item) => item._id === user._id ? { ...item, role } : item))
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-3xl font-semibold">User Management</h1>
        <button type="button" className="inline-flex w-fit items-center gap-2 rounded-full border border-white/70 bg-brand-amber px-4 py-2.5 text-sm font-bold">+ Add User</button>
      </div>
      <div className={`${glassCard} p-3`}>
        <label className="relative">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Filter by name or email..." className="h-11 w-full rounded-xl border border-brand-slate/70 bg-white/55 pl-9 pr-3 text-sm outline-none" />
        </label>
      </div>
      <div className={`${glassCard}`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead><tr className="border-b border-brand-slate/60 bg-brand-blue/25">{["User", "Email", "Phone", "Role", "Joined"].map((header) => <th key={header} className="px-4 py-3 text-xs font-bold text-brand-ink/65">{header}</th>)}</tr></thead>
            <tbody>
              {visible.map((user) => (
                <tr key={user._id} className="border-b border-brand-slate/40 last:border-0 hover:bg-white/55">
                  <td className="px-4 py-3 text-sm font-bold">{user.name}</td>
                  <td className="px-4 py-3 text-sm">{user.email}</td>
                  <td className="px-4 py-3 text-sm">{user.phone || "—"}</td>
                  <td className="px-4 py-3">
                    <select
                      value={user.role}
                      onChange={(event) => void changeRole(user, event.target.value as UserRecord["role"])}
                      className="rounded-full border border-brand-slate/60 bg-white/55 px-3 py-1 text-xs font-bold outline-none"
                    >
                      <option value="borrower">Borrower</option>
                      <option value="staff">Staff</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-sm">{new Date(user.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!visible.length && <p className="p-8 text-center text-sm text-brand-ink/55">No users found.</p>}
      </div>
    </div>
  )
}

function AuditContent() {
  const [search, setSearch] = useState("")
  const [action, setAction] = useState("All")
  const [date, setDate] = useState("")
  const [rows, setRows] = useState<Array<{
    _id: string
    createdAt: string
    user?: { name: string; email: string }
    action: string
    details?: Record<string, unknown>
  }>>([])

  useEffect(() => {
    async function loadAuditLogs() {
      try {
        setRows(await api<typeof rows>("/audit-logs"))
      } catch {
        setRows([])
      }
    }
    void loadAuditLogs()
    const interval = window.setInterval(() => void loadAuditLogs(), 10000)
    return () => window.clearInterval(interval)
  }, [])

  const visible = rows.filter((row) =>
    `${row.user?.name ?? "System"} ${row.action} ${JSON.stringify(row.details ?? {})}`.toLowerCase().includes(search.toLowerCase()) &&
    (action === "All" || row.action === action) &&
    (!date || (() => {
      const recordDate = new Date(row.createdAt)
      const year = recordDate.getFullYear()
      const month = String(recordDate.getMonth() + 1).padStart(2, "0")
      const day = String(recordDate.getDate()).padStart(2, "0")
      return `${year}-${month}-${day}` === date
    })())
  )

  return (
    <div className="grid gap-4">
      <h1 className="font-display text-3xl font-semibold">Security &amp; Audit Log</h1>
      <div className={`${glassCard} grid gap-3 p-3 md:grid-cols-[1fr_220px_220px]`}>
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Filter by user..." className="h-11 rounded-xl border border-brand-slate/70 bg-white/55 px-4 text-sm outline-none" />
        <label className="relative">
          <select value={action} onChange={(event) => setAction(event.target.value)} className="h-11 w-full appearance-none rounded-xl border border-brand-slate/70 bg-white/55 px-4 pr-10 text-sm font-bold outline-none">
            <option>All</option>
            <option>UPDATE_ROLE</option>
            <option>LOGIN</option>
            <option>FAILED_LOGIN</option>
            <option>CREATE_EQUIPMENT</option>
            <option>UPDATE_EQUIPMENT</option>
            <option>DELETE_EQUIPMENT</option>
            <option>CREATE_DAMAGE_REPORT</option>
            <option>UPDATE_DAMAGE_REPORT</option>
            <option>CREATE_MAINTENANCE_LOG</option>
            <option>UPDATE_REQUEST_APPROVED</option>
            <option>UPDATE_REQUEST_RELEASED</option>
            <option>UPDATE_REQUEST_RETURNED</option>
            <option>UPDATE_REQUEST_REJECTED</option>
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
        </label>
        <label className="relative">
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="h-11 w-full rounded-xl border border-brand-slate/70 bg-white/55 px-4 pr-10 text-sm outline-none"
          />
          <CalendarDays className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
        </label>
      </div>
      <div className={`${glassCard} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead><tr className="border-b border-brand-slate/60 bg-brand-blue/25">{["Time", "User", "Action", "Record", "IP Address"].map((header) => <th key={header} className="px-4 py-3 text-sm font-bold">{header}</th>)}</tr></thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row._id} className="border-b border-brand-slate/40 last:border-0">
                  <td className="px-4 py-4 text-xs leading-relaxed">{new Date(row.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-4 text-sm font-bold">{row.user?.name || "System"}</td>
                  <td className="px-4 py-4"><span className="rounded-full border border-brand-slate/60 bg-white/55 px-3 py-1 text-xs font-bold">{row.action}</span></td>
                  <td className="px-4 py-4 text-xs text-brand-ink/65">{JSON.stringify(row.details ?? {}).replace(/[{}"]/g, "")}</td>
                  <td className="px-4 py-4 text-sm">—</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
