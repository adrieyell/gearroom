"use client"

import { useEffect, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import {
  Aperture,
  Camera,
  ChevronLeft,
  Check,
  Download,
  LogOut,
  Plus,
  Search,
  UserRound,
  X,
} from "lucide-react"
import {
  endDemoSession,
  getDemoSessionSnapshot,
  getDemoUser,
  subscribeToDemoSession,
} from "@/lib/demo-auth"
import { api } from "@/lib/api"

type StaffSection =
  | "dashboard"
  | "requests"
  | "equipment"
  | "borrowers"
  | "maintenance"
  | "reports"

const navItems: { id: StaffSection; label: string; href: string }[] = [
  { id: "dashboard", label: "Dashboard", href: "/staff" },
  { id: "requests", label: "Requests", href: "/staff/requests" },
  { id: "equipment", label: "Equipment", href: "/staff/equipment" },
  { id: "borrowers", label: "Borrowers", href: "/staff/borrowers" },
  { id: "maintenance", label: "Maintenance", href: "/staff/maintenance" },
  { id: "reports", label: "Reports", href: "/staff/reports" },
]

type RequestRecord = {
  _id: string
  purpose: string
  startDate: string
  endDate: string
  status: "Pending" | "Approved" | "Released" | "Returned" | "Rejected" | "Overdue"
  createdAt: string
  equipment: { _id: string; name: string; assetTag: string; category: string; condition: string; status: string } | null
  user: { _id: string; name: string; email: string; phone?: string } | null
}

type EquipmentRecord = {
  _id: string
  name: string
  assetTag: string
  brand?: string
  model?: string
  description?: string
  category: string
  condition: string
  status: string
  photoUrl?: string
}

type DamageReportRecord = {
  _id: string
  equipment: { _id: string; name: string; assetTag: string } | null
  reportedBy: { name: string; email: string } | null
  description: string
  severity: "minor" | "moderate" | "severe"
  status: "reported" | "in_repair" | "resolved"
  createdAt: string
}

type MaintenanceLogRecord = {
  _id: string
  equipment: { _id: string; name: string; assetTag: string } | null
  issue: string
  actionTaken: string
  cost: number
  dateSent?: string
  dateResolved?: string
  handledBy: { name: string; email: string } | null
  createdAt: string
}

type BorrowerRecord = {
  _id: string
  name: string
  email: string
  phone: string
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

export function StaffPortal({ section }: { section: StaffSection }) {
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
    return <main className="grid min-h-screen place-items-center bg-[#e6f1fb] text-brand-ink">Loading staff portal...</main>
  }
  if (user.role !== "staff" && user.role !== "admin") {
    router.replace("/login")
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
          <div className="flex items-center gap-2">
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
        {user.role === "admin" && (
          <button
            type="button"
            onClick={() => router.push("/admin")}
            className="mb-3 inline-flex h-10 items-center gap-1.5 rounded-full border border-brand-slate/70 bg-white/55 px-4 text-sm font-bold shadow-sm backdrop-blur-xl"
          >
            <ChevronLeft className="size-4" />
            Back to Admin Page
          </button>
        )}
        <nav aria-label="Staff sections" className="mb-5 flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-white/90 bg-white/45 p-1.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.95),0_12px_28px_-22px_rgb(15_23_42/0.35)] backdrop-blur-2xl">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => router.push(item.href)}
              className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${section === item.id ? "text-brand-ink" : "text-brand-ink/75 hover:bg-white/55"}`}
            >
              {section === item.id && <motion.span layoutId="staff-active" className="absolute inset-0 rounded-full border border-white/95 bg-brand-blue/60 ring-1 ring-brand-slate/20" />}
              <span className="relative">{item.label}</span>
            </button>
          ))}
        </nav>

        {section === "dashboard" && <DashboardContent />}
        {section === "requests" && <RequestsContent />}
        {section === "equipment" && <EquipmentContent />}
        {section === "borrowers" && <BorrowersContent />}
        {section === "maintenance" && <MaintenanceContent />}
        {section === "reports" && <ReportsContent />}
      </main>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const style =
    status === "Overdue"
      ? "border-red-300 bg-red-50 text-red-700"
      : status === "Released" || status === "Returned"
        ? "border-emerald-300 bg-emerald-50 text-emerald-700"
        : "border-brand-slate/70 bg-white/65 text-brand-ink"
  return <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${style}`}>{status}</span>
}

function RequestPanel({
  request,
  onClose,
  onStatusChange,
}: {
  request: RequestRecord
  onClose: () => void
  onStatusChange: (status: RequestRecord["status"]) => void
}) {
  const stages = ["Pending", "Approved", "Released", "Returned"]
  const current = request.status === "Rejected" || request.status === "Overdue"
    ? 0
    : stages.indexOf(request.status)

  async function updateStatus(status: RequestRecord["status"]) {
    await api(`/requests/${request._id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    })
    onStatusChange(status)
  }

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })

  return (
    <motion.aside
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", stiffness: 330, damping: 32 }}
      className="fixed right-0 top-0 z-50 h-full w-full max-w-md border-l border-white/90 bg-white/75 p-5 shadow-[-24px_0_60px_-30px_rgb(15_23_42/0.38)] backdrop-blur-3xl"
    >
      <div className="flex items-center justify-between border-b border-brand-slate/50 pb-4">
        <div>
          <p className="text-xs font-bold text-brand-accent">REQUEST DETAILS</p>
          <h2 className="mt-1 font-display text-2xl font-semibold">#{request._id.slice(-6).toUpperCase()}</h2>
        </div>
        <button type="button" aria-label="Close request details" onClick={onClose} className="inline-flex size-10 items-center justify-center rounded-full border border-white/90 bg-white/55">
          <X className="size-5" />
        </button>
      </div>

      <div className="mt-5 flex items-center">
        {stages.map((stage, index) => (
          <div key={stage} className="flex flex-1 items-center last:flex-none">
            <div className={`flex size-8 items-center justify-center rounded-full border text-xs font-bold ${index <= current ? "border-emerald-400 bg-emerald-100 text-emerald-800" : "border-brand-slate bg-white/65"}`}>
              {index < current ? <Check className="size-4" /> : index + 1}
            </div>
            {index < stages.length - 1 && <div className={`h-1 flex-1 ${index < current ? "bg-emerald-400" : "bg-brand-slate/55"}`} />}
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-4 text-[9px] font-bold text-brand-ink/55">
        {stages.map((stage) => <span key={stage}>{stage}</span>)}
      </div>

      <section className={`${glassCard} mt-5 p-4`}>
        <p className="text-xs font-bold tracking-[0.08em] text-brand-ink/55">ITEMS</p>
        <div className="mt-3 flex items-center gap-3">
          <span className="inline-flex size-12 items-center justify-center rounded-xl border border-white/85 bg-brand-blue/45"><Camera className="size-7" /></span>
          <div><p className="text-sm font-bold">{request.equipment?.name ?? "Equipment unavailable"}</p><p className="text-xs text-brand-ink/55">{request.equipment?.assetTag ?? "Deleted or missing"}</p></div>
        </div>
      </section>

      <div className={`${glassCard} mt-4 grid grid-cols-2 gap-4 p-4 text-sm`}>
        <div><p className="text-[10px] font-bold text-brand-ink/50">BORROW</p><p className="mt-1 font-semibold">{formatDate(request.startDate)}</p></div>
        <div><p className="text-[10px] font-bold text-brand-ink/50">RETURN</p><p className="mt-1 font-semibold">{formatDate(request.endDate)}</p></div>
        <div className="col-span-2"><p className="text-[10px] font-bold text-brand-ink/50">PURPOSE</p><p className="mt-1">{request.purpose || "No purpose provided."}</p></div>
      </div>

      <section className={`${glassCard} mt-4 p-4`}>
        <p className="text-xs font-bold tracking-[0.08em] text-brand-ink/55">BORROWER</p>
        <p className="mt-2 text-sm font-bold">{request.user?.name ?? "User unavailable"}</p>
        <p className="text-xs text-brand-ink/55">{request.user?.email ?? "Deleted or missing"}</p>
      </section>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {request.status === "Pending" && <><button type="button" onClick={() => void updateStatus("Rejected")} className="rounded-full border border-red-300 bg-white/55 py-3 text-sm font-bold text-red-600">Reject</button><button type="button" onClick={() => void updateStatus("Approved")} className="rounded-full border border-white/70 bg-brand-amber py-3 text-sm font-bold">Approve</button></>}
        {request.status === "Approved" && <button type="button" onClick={() => void updateStatus("Released")} className="col-span-2 rounded-full border border-white/70 bg-brand-amber py-3 text-sm font-bold">Release equipment</button>}
        {request.status === "Released" && <button type="button" onClick={() => void updateStatus("Returned")} className="col-span-2 rounded-full border border-white/70 bg-brand-amber py-3 text-sm font-bold">Receive return</button>}
      </div>
    </motion.aside>
  )
}

function EquipmentContent() {
  const [tab, setTab] = useState<"equipment" | "categories">("equipment")
  const [equipment, setEquipment] = useState<EquipmentRecord[]>([])
  const [selected, setSelected] = useState<EquipmentRecord | null>(null)
  const [adding, setAdding] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: "",
    brand: "",
    model: "",
    assetTag: "",
    category: "Camera",
    condition: "Good",
    status: "Available",
    description: "",
    photoUrl: "",
  })

  useEffect(() => {
    async function loadEquipment() {
      try {
        setEquipment(await api<EquipmentRecord[]>("/equipment"))
      } catch {
        setEquipment([])
      }
    }
    void loadEquipment()
    const interval = window.setInterval(() => void loadEquipment(), 10000)
    return () => window.clearInterval(interval)
  }, [])

  async function reloadEquipment() {
    setEquipment(await api<EquipmentRecord[]>("/equipment"))
  }

  async function addEquipment(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    try {
      await api("/equipment", { method: "POST", body: JSON.stringify(form) })
      await reloadEquipment()
      setAdding(false)
      setForm({ name: "", brand: "", model: "", assetTag: "", category: "Camera", condition: "Good", status: "Available", description: "", photoUrl: "" })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-white/90 bg-white/45 p-1">
          <button type="button" onClick={() => setTab("equipment")} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === "equipment" ? "border border-white/90 bg-brand-blue/55" : ""}`}>Equipment</button>
          <button type="button" onClick={() => setTab("categories")} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === "categories" ? "border border-white/90 bg-brand-blue/55" : ""}`}>Categories</button>
        </div>
        <button type="button" onClick={() => setAdding(true)} className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-brand-amber px-4 py-2.5 text-sm font-bold"><Plus className="size-4" />Add Equipment</button>
      </div>
      {tab === "equipment" ? (
        <div className={`${glassCard} overflow-hidden`}>
          <div className="overflow-x-auto"><table className="w-full min-w-[760px] border-collapse text-left">
            <thead><tr className="border-b border-brand-slate/60 bg-brand-blue/35">{["Photo", "Tag", "Name", "Category", "Condition", "Status"].map((h) => <th key={h} className="px-4 py-3 text-sm">{h}</th>)}</tr></thead>
            <tbody>{equipment.map((item) => {
              const Icon = item.category === "Camera" ? Camera : Aperture
              return <tr key={item._id} onClick={() => setSelected(item)} className="cursor-pointer border-b border-brand-slate/45 last:border-0 hover:bg-white/60"><td className="px-4 py-3"><span className="inline-flex size-12 items-center justify-center rounded-xl border border-brand-slate/50 bg-brand-blue/35"><Icon className="size-6" /></span></td><td className="px-4 py-3 font-bold">{item.assetTag}</td><td className="px-4 py-3 font-bold">{item.name}</td><td className="px-4 py-3">{item.category}</td><td className="px-4 py-3">{item.condition}</td><td className="px-4 py-3"><StatusBadge status={item.status} /></td></tr>
            })}</tbody>
          </table></div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{["Camera", "Lenses", "Lighting", "Support"].map((category) => <div key={category} className={`${glassCard} p-5`}><p className="font-display text-lg font-semibold">{category}</p><p className="mt-2 text-sm text-brand-ink/55">Equipment category</p></div>)}</div>
      )}
      <AnimatePresence>
        {selected && <EquipmentPanel item={selected} onClose={() => setSelected(null)} onSaved={async () => { setSelected(null); await reloadEquipment() }} onDeleted={async () => { setSelected(null); await reloadEquipment() }} />}
        {adding && (
          <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-y-auto border-l border-white/90 bg-white/80 p-5 backdrop-blur-3xl">
            <div className="flex items-center justify-between border-b border-brand-slate/50 pb-4">
              <div><p className="text-xs font-bold text-brand-accent">NEW ASSET</p><h2 className="mt-1 font-display text-xl font-semibold">Add Equipment</h2></div>
              <button type="button" onClick={() => setAdding(false)} className="inline-flex size-10 items-center justify-center rounded-full border border-white/90 bg-white/55"><X className="size-5" /></button>
            </div>
            <form onSubmit={addEquipment} className="mt-5 grid grid-cols-2 gap-4">
              {[
                ["name", "Equipment name"],
                ["assetTag", "Asset tag"],
                ["brand", "Brand"],
                ["model", "Model"],
              ].map(([field, label]) => (
                <label key={field} className={field === "name" ? "col-span-2 text-xs font-bold" : "text-xs font-bold"}>
                  {label}
                  <input required={field === "name" || field === "assetTag"} value={form[field as keyof typeof form]} onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-brand-slate/60 bg-white/55 px-3 font-normal" />
                </label>
              ))}
              <label className="text-xs font-bold">Category<select value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-brand-slate/60 bg-white/55 px-3 font-normal"><option>Camera</option><option>Lenses</option><option>Lighting</option><option>Support</option></select></label>
              <label className="text-xs font-bold">Condition<select value={form.condition} onChange={(event) => setForm((current) => ({ ...current, condition: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-brand-slate/60 bg-white/55 px-3 font-normal"><option>Mint</option><option>Excellent</option><option>Good</option><option>Fair</option></select></label>
              <label className="col-span-2 text-xs font-bold">
                Equipment photo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (!file) return
                    if (file.size > 2 * 1024 * 1024) {
                      window.alert("Please choose an image smaller than 2 MB.")
                      event.target.value = ""
                      return
                    }
                    const reader = new FileReader()
                    reader.onload = () => setForm((current) => ({ ...current, photoUrl: String(reader.result ?? "") }))
                    reader.readAsDataURL(file)
                  }}
                  className="mt-1 block w-full rounded-xl border border-brand-slate/60 bg-white/55 px-3 py-2 text-xs font-normal file:mr-3 file:rounded-full file:border-0 file:bg-brand-blue/60 file:px-3 file:py-1.5 file:text-xs file:font-bold"
                />
              </label>
              {form.photoUrl && <img src={form.photoUrl} alt="Equipment preview" className="col-span-2 h-40 w-full rounded-xl object-cover" />}
              <label className="col-span-2 text-xs font-bold">Description<textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} className="mt-1 min-h-24 w-full rounded-xl border border-brand-slate/60 bg-white/55 p-3 font-normal" /></label>
              <button disabled={saving} type="submit" className="col-span-2 rounded-full border border-white/70 bg-brand-amber py-3 text-sm font-bold disabled:opacity-60">{saving ? "Saving..." : "Add Equipment"}</button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}

function DashboardContent() {
  const router = useRouter()
  const [requests, setRequests] = useState<RequestRecord[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([])
  useEffect(() => {
    async function loadRequests() {
      try {
        setRequests(await api<RequestRecord[]>("/requests"))
        try {
          setAuditLogs(await api<AuditRecord[]>("/audit-logs"))
        } catch {
          setAuditLogs([])
        }
      } catch {
        setRequests([])
      }
    }
    void loadRequests()
    const interval = window.setInterval(() => void loadRequests(), 10000)
    return () => window.clearInterval(interval)
  }, [])
  const pending = requests.filter((request) => request.status === "Pending").length
  const approved = requests.filter((request) => request.status === "Approved").length
  const overdue = requests.filter((request) => request.status === "Overdue").length
  const released = requests.filter((request) => request.status === "Released").length
  const metrics = [
    { label: "PENDING", value: pending, tone: "", action: "Click to review →", tab: "requests" },
    { label: "TO RELEASE", value: approved, tone: "", action: "Scheduled pickups →", tab: "requests" },
    { label: "DUE BACK TODAY", value: released, tone: "border-amber-400/60", action: "Expected returns →", tab: "requests" },
    { label: "OVERDUE", value: overdue, tone: "border-red-400/80 text-red-600", action: "Action needed →", tab: "requests" },
  ]

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
      <section className="grid gap-4 sm:grid-cols-2">
        {metrics.map((metric) => (
          <button
            key={metric.label}
            type="button"
            onClick={() => router.push(`/staff/${metric.tab}`)}
            className={`${glassCard} ${metric.tone} min-h-28 p-5 text-left transition duration-300 hover:-translate-y-1 hover:bg-white/75`}
          >
            <p className="text-xs font-bold tracking-[0.12em]">{metric.label}</p>
            <p className="mt-2 font-display text-3xl font-semibold">{metric.value}</p>
            <p className="mt-1 text-xs text-brand-ink/55">{metric.action}</p>
          </button>
        ))}
      </section>

      <aside className="grid gap-4">
        <DashboardPanel title={`Needs action (${requests.filter((request) => request.status === "Pending").length})`} action="QUICK DISPATCH">
          {requests.filter((request) => request.status === "Pending").length ? requests.filter((request) => request.status === "Pending").slice(0, 3).map((request) => (
            <button key={request._id} type="button" className="flex items-center justify-between gap-3 rounded-xl border border-brand-slate/55 bg-white/45 px-3 py-2 text-left hover:bg-white/75">
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold">#{request._id.slice(-6).toUpperCase()} · {request.user?.name ?? "Unknown user"}</span>
                <span className="block truncate text-[11px] text-brand-ink/55">{request.equipment?.name ?? "Equipment unavailable"}</span>
              </span>
              <span className="rounded-full bg-brand-amber px-3 py-1 text-[10px] font-bold">Approve</span>
            </button>
          )) : (
            <div className="rounded-xl border border-dashed border-brand-slate/55 bg-white/35 px-3 py-4 text-center text-xs text-brand-ink/55">
              No pending requests.
            </div>
          )}
        </DashboardPanel>
        <DashboardPanel title="Recent activity">
          {auditLogs.length ? auditLogs.slice(0, 4).map((log) => (
            <div key={log._id} className="rounded-xl border border-brand-slate/55 bg-brand-blue/25 px-3 py-2 text-xs leading-relaxed">
              <strong>{log.user?.name || "System"}</strong>
              {" — "}
              {log.action.replaceAll("_", " ").toLowerCase()}
              <span className="ml-1 text-brand-ink/45">
                {new Date(log.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          )) : (
            <div className="rounded-xl border border-dashed border-brand-slate/55 bg-white/35 px-3 py-4 text-center text-xs text-brand-ink/55">
              No recent system activity.
            </div>
          )}
        </DashboardPanel>
      </aside>
    </div>
  )
}

function DashboardPanel({ title, action, children }: { title: string; action?: string; children: ReactNode }) {
  return (
    <section className={`${glassCard} p-4`}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold">{title}</h2>
        {action && <span className="text-[10px] font-bold tracking-[0.08em] text-brand-ink/45">{action}</span>}
      </div>
      <div className="space-y-2">{children}</div>
    </section>
  )
}

function RequestsContent() {
  const [tab, setTab] = useState("pending")
  const [search, setSearch] = useState("")
  const [requests, setRequests] = useState<RequestRecord[]>([])
  const [selected, setSelected] = useState<RequestRecord | null>(null)

  useEffect(() => {
    async function loadRequests() {
      try {
        setRequests(await api<RequestRecord[]>("/requests"))
      } catch {
        setRequests([])
      }
    }
    void loadRequests()
    const interval = window.setInterval(() => void loadRequests(), 10000)
    return () => window.clearInterval(interval)
  }, [])
  const tabs = [
    ["pending", "PENDING"],
    ["release", "TO RELEASE"],
    ["out", "OUT NOW"],
    ["overdue", "OVERDUE"],
    ["all", "ALL"],
  ] as const
  const counts: Record<string, number> = {
    pending: requests.filter((request) => request.status === "Pending").length,
    release: requests.filter((request) => request.status === "Approved").length,
    out: requests.filter((request) => request.status === "Released").length,
    overdue: requests.filter((request) => request.status === "Overdue").length,
    all: requests.length,
  }
  const tabStatus: Record<string, RequestRecord["status"] | undefined> = {
    pending: "Pending",
    release: "Approved",
    out: "Released",
    overdue: "Overdue",
  }
  const visible = requests.filter((request) => {
    const matchesTab = tab === "all" || request.status === tabStatus[tab]
    const text = `#${request._id} ${request.user?.name ?? ""} ${request.equipment?.name ?? ""}`.toLowerCase()
    return matchesTab && text.includes(search.toLowerCase())
  })

  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={`${glassCard} min-h-24 p-4 text-left transition ${tab === id ? "ring-2 ring-brand-ink/75" : "hover:-translate-y-0.5"} ${id === "overdue" ? "text-red-600" : ""}`}>
            <p className="text-xs font-bold">{label}</p>
            <p className="mt-2 font-display text-2xl font-semibold">{counts[id]}</p>
          </button>
        ))}
      </div>

      <div className={`${glassCard} mb-4 flex flex-col gap-3 p-3 sm:flex-row`}>
        <label className="relative flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search request # or borrower..." className="h-11 w-full rounded-xl border border-brand-slate/60 bg-white/55 pl-9 pr-3 text-sm outline-none focus:ring-4 focus:ring-brand-accent/15" />
        </label>
        <input type="date" aria-label="Filter by date" className="h-11 rounded-xl border border-brand-slate/60 bg-white/55 px-3 text-sm" />
      </div>

      <div className={`${glassCard} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead><tr className="border-b border-brand-slate/60 bg-brand-blue/35 text-sm">{["Request #", "Borrower", "Items", "Date", "Status", "Action"].map((heading) => <th key={heading} className="px-4 py-3">{heading}</th>)}</tr></thead>
            <tbody>
              {visible.map((request) => (
                <tr key={request._id} onClick={() => setSelected(request)} className="cursor-pointer border-b border-brand-slate/45 text-sm last:border-0 hover:bg-white/60">
                  <td className="px-4 py-4 font-bold">#{request._id.slice(-6).toUpperCase()}</td>
                  <td className="px-4 py-4 font-semibold">{request.user?.name ?? "Unknown user"}</td>
                  <td className="px-4 py-4">{request.equipment?.name ?? "Equipment unavailable"}</td>
                  <td className="px-4 py-4">{new Date(request.startDate).toLocaleDateString()}</td>
                  <td className="px-4 py-4"><StatusBadge status={request.status} /></td>
                  <td className="px-4 py-4"><button type="button" onClick={(event) => { event.stopPropagation(); setSelected(request) }} className="rounded-full bg-brand-amber px-4 py-2 text-xs font-bold">{request.status === "Pending" ? "Approve" : request.status === "Approved" ? "Release" : request.status === "Released" ? "Receive" : "View"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <RequestPanel
            request={selected}
            onClose={() => setSelected(null)}
            onStatusChange={(status) => {
              setRequests((current) =>
                current.map((request) =>
                  request._id === selected._id ? { ...request, status } : request
                )
              )
              setSelected((current) => current ? { ...current, status } : null)
            }}
          />
        )}
      </AnimatePresence>
    </>
  )
}

function EquipmentPanel({
  item,
  onClose,
  onSaved,
  onDeleted,
}: {
  item: EquipmentRecord
  onClose: () => void
  onSaved: (item: EquipmentRecord) => void
  onDeleted: () => void
}) {
  const [form, setForm] = useState({ ...item })
  const [saving, setSaving] = useState(false)

  async function saveChanges() {
    setSaving(true)
    try {
      const saved = await api<EquipmentRecord>(`/equipment/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify(form),
      })
      onSaved(saved)
    } finally {
      setSaving(false)
    }
  }

  async function deleteEquipment() {
    if (!window.confirm(`Delete ${item.name}?`)) return
    setSaving(true)
    try {
      await api(`/equipment/${item._id}`, { method: "DELETE" })
      onDeleted()
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 330, damping: 32 }} className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-y-auto border-l border-white/90 bg-white/75 p-5 shadow-[-24px_0_60px_-30px_rgb(15_23_42/0.38)] backdrop-blur-3xl">
      <div className="flex items-center justify-between border-b border-brand-slate/50 pb-4">
        <div><p className="text-xs font-bold text-brand-accent">EDIT EQUIPMENT</p><h2 className="mt-1 font-display text-xl font-semibold">{item.name}</h2></div>
        <button type="button" onClick={onClose} className="inline-flex size-10 items-center justify-center rounded-full border border-white/90 bg-white/55"><X className="size-5" /></button>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-4">
        <label className="col-span-2 text-xs font-bold">Equipment name<input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-white/90 bg-white/55 px-3 font-normal" /></label>
        <label className="text-xs font-bold">Asset tag<input value={form.assetTag} onChange={(event) => setForm((current) => ({ ...current, assetTag: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-white/90 bg-white/55 px-3 font-normal" /></label>
        <label className="text-xs font-bold">Category<select value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-white/90 bg-white/55 px-3 font-normal"><option>Camera</option><option>Lenses</option><option>Lighting</option><option>Support</option></select></label>
        <label className="text-xs font-bold">Condition<select value={form.condition} onChange={(event) => setForm((current) => ({ ...current, condition: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-white/90 bg-white/55 px-3 font-normal"><option>Mint</option><option>Excellent</option><option>Good</option><option>Fair</option></select></label>
        <label className="text-xs font-bold">Status<select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-white/90 bg-white/55 px-3 font-normal"><option>Available</option><option>Checked Out</option><option>Reserved</option><option>Maintenance</option></select></label>
        <label className="col-span-2 text-xs font-bold">
          Equipment photo
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (!file) return
              if (file.size > 2 * 1024 * 1024) {
                window.alert("Please choose an image smaller than 2 MB.")
                event.target.value = ""
                return
              }
              const reader = new FileReader()
              reader.onload = () => setForm((current) => ({ ...current, photoUrl: String(reader.result ?? "") }))
              reader.readAsDataURL(file)
            }}
            className="mt-1 block w-full rounded-xl border border-white/90 bg-white/55 px-3 py-2 text-xs font-normal file:mr-3 file:rounded-full file:border-0 file:bg-brand-blue/60 file:px-3 file:py-1.5 file:text-xs file:font-bold"
          />
        </label>
        {form.photoUrl && <img src={form.photoUrl} alt="Equipment preview" className="col-span-2 h-40 w-full rounded-xl object-cover" />}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button type="button" disabled={saving} onClick={deleteEquipment} className="rounded-full border border-red-300 bg-red-50 py-3 text-sm font-bold text-red-700 disabled:opacity-60">Delete</button>
        <button type="button" disabled={saving} onClick={saveChanges} className="rounded-full border border-white/70 bg-brand-amber py-3 text-sm font-bold disabled:opacity-60">{saving ? "Saving..." : "Save changes"}</button>
      </div>
    </motion.aside>
  )
}

function BorrowersContent() {
  const [borrowers, setBorrowers] = useState<BorrowerRecord[]>([])
  const [requests, setRequests] = useState<RequestRecord[]>([])
  const [selected, setSelected] = useState<BorrowerRecord | null>(null)
  const [tab, setTab] = useState("Current")

  useEffect(() => {
    async function loadBorrowerData() {
      try {
        const [users, loanRequests] = await Promise.all([
          api<BorrowerRecord[]>("/users"),
          api<RequestRecord[]>("/requests"),
        ])
        setBorrowers(users)
        setRequests(loanRequests)
      } catch {
        setBorrowers([])
        setRequests([])
      }
    }
    void loadBorrowerData()
    const interval = window.setInterval(() => void loadBorrowerData(), 10000)
    return () => window.clearInterval(interval)
  }, [])

  function borrowerStats(borrower: BorrowerRecord) {
    const borrowerRequests = requests.filter((request) => request.user?._id === borrower._id)
    return {
      active: borrowerRequests.filter((request) => ["Pending", "Approved", "Released", "Overdue"].includes(request.status)).length,
      overdue: borrowerRequests.filter((request) => request.status === "Overdue").length,
      total: borrowerRequests.length,
    }
  }
  return (
    <>
      <div className={`${glassCard} overflow-hidden`}>
        <div className="overflow-x-auto"><table className="w-full min-w-[720px] border-collapse text-left">
          <thead><tr className="border-b border-brand-slate/60 bg-brand-blue/35">{["Name", "Email", "Phone", "Active Loans", "Overdue Count"].map((heading) => <th key={heading} className="px-4 py-3 text-sm">{heading}</th>)}</tr></thead>
          <tbody>{borrowers.map((borrower) => {
            const stats = borrowerStats(borrower)
            return <tr key={borrower.email} onClick={() => setSelected(borrower)} className="cursor-pointer border-b border-brand-slate/45 last:border-0 hover:bg-white/60"><td className="px-4 py-4 font-bold">{borrower.name}</td><td className="px-4 py-4 text-sm">{borrower.email}</td><td className="px-4 py-4 text-sm">{borrower.phone || "Not provided"}</td><td className="px-4 py-4 text-center font-bold">{stats.active}</td><td className="px-4 py-4"><span className={`mx-auto flex size-9 items-center justify-center rounded-full border-2 font-bold ${stats.overdue ? "border-red-500 bg-red-50 text-red-600" : "border-emerald-500 bg-emerald-50 text-emerald-700"}`}>{stats.overdue}</span></td></tr>
          })}</tbody>
        </table></div>
      </div>
      <AnimatePresence>{selected && (
        <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-y-auto border-l border-white/90 bg-white/75 p-5 shadow-[-24px_0_60px_-30px_rgb(15_23_42/0.38)] backdrop-blur-3xl">
          <div className="flex items-center justify-between"><div><p className="text-xs font-bold text-brand-accent">BORROWER PROFILE</p><h2 className="mt-1 font-display text-2xl font-semibold">{selected.name}</h2></div><button type="button" onClick={() => setSelected(null)} className="inline-flex size-10 items-center justify-center rounded-full border border-white/90 bg-white/55"><X className="size-5" /></button></div>
          <div className={`${glassCard} mt-5 grid grid-cols-2 gap-4 p-4 text-sm`}><p><span className="block text-[10px] font-bold text-brand-ink/50">EMAIL</span>{selected.email}</p><p><span className="block text-[10px] font-bold text-brand-ink/50">PHONE</span>{selected.phone || "Not provided"}</p><p><span className="block text-[10px] font-bold text-brand-ink/50">MEMBER SINCE</span>{new Date(selected.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p></div>
          {(() => {
            const stats = borrowerStats(selected)
            return <div className="mt-4 grid grid-cols-2 gap-3">{[["Total loans", stats.total], ["Active", stats.active], ["Overdue", stats.overdue], ["Damage incidents", 0]].map(([label, value]) => <div key={String(label)} className={`${glassCard} p-4`}><p className="text-xs font-bold text-brand-ink/55">{label}</p><p className="mt-2 font-display text-2xl font-semibold">{value}</p></div>)}</div>
          })()}
          <div className="mt-5 inline-flex rounded-full border border-white/90 bg-white/45 p-1">{["Current", "History", "Damage"].map((name) => <button key={name} type="button" onClick={() => setTab(name)} className={`rounded-full px-4 py-2 text-xs font-bold ${tab === name ? "bg-brand-blue/60" : ""}`}>{name}</button>)}</div>
          <div className={`${glassCard} mt-3 p-4 text-sm`}><p className="font-bold">{tab} loans</p><p className="mt-2 text-brand-ink/55">No matching records are available.</p></div>
        </motion.aside>
      )}</AnimatePresence>
    </>
  )
}

function MaintenanceContent() {
  const [tab, setTab] = useState("Damage Reports")
  const [equipment, setEquipment] = useState<EquipmentRecord[]>([])
  const [reports, setReports] = useState<DamageReportRecord[]>([])
  const [logs, setLogs] = useState<MaintenanceLogRecord[]>([])
  const [selectedReport, setSelectedReport] = useState<DamageReportRecord | null>(null)
  const [adding, setAdding] = useState(false)
  const [saving, setSaving] = useState(false)
  const [damageForm, setDamageForm] = useState({ equipmentId: "", description: "", severity: "minor" })
  const [maintenanceForm, setMaintenanceForm] = useState({ equipmentId: "", issue: "", actionTaken: "", cost: "0", dateSent: "", dateResolved: "" })

  async function reload() {
    const [equipmentItems, damageReports, maintenanceLogs] = await Promise.all([
      api<EquipmentRecord[]>("/equipment"),
      api<DamageReportRecord[]>("/damage-reports"),
      api<MaintenanceLogRecord[]>("/maintenance-logs"),
    ])
    setEquipment(equipmentItems)
    setReports(damageReports)
    setLogs(maintenanceLogs)
  }

  useEffect(() => {
    void reload().catch(() => {})
    const interval = window.setInterval(() => void reload().catch(() => {}), 10000)
    return () => window.clearInterval(interval)
  }, [])

  async function submitEntry(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    try {
      if (tab === "Damage Reports") {
        await api("/damage-reports", { method: "POST", body: JSON.stringify(damageForm) })
        setDamageForm({ equipmentId: "", description: "", severity: "minor" })
      } else {
        await api("/maintenance-logs", {
          method: "POST",
          body: JSON.stringify({
            ...maintenanceForm,
            cost: Number(maintenanceForm.cost),
          }),
        })
        setMaintenanceForm({ equipmentId: "", issue: "", actionTaken: "", cost: "0", dateSent: "", dateResolved: "" })
      }
      setAdding(false)
      await reload()
    } finally {
      setSaving(false)
    }
  }

  async function resolveReport(report: DamageReportRecord) {
    await api(`/damage-reports/${report._id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: report.status === "reported" ? "in_repair" : "resolved" }),
    })
    await reload()
    setSelectedReport(null)
  }

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex w-fit rounded-full border border-white/90 bg-white/45 p-1">{["Damage Reports", "Maintenance Log"].map((name) => <button key={name} type="button" onClick={() => setTab(name)} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === name ? "border border-brand-slate/70 bg-white/65" : ""}`}>{name}</button>)}</div>
        <button type="button" onClick={() => setAdding(true)} className="inline-flex w-fit items-center gap-2 rounded-full border border-white/70 bg-brand-amber px-4 py-2.5 text-sm font-bold"><Plus className="size-4" />{tab === "Damage Reports" ? "New Damage Report" : "Add Entry"}</button>
      </div>
      {tab === "Damage Reports" ? (
        reports.length ? (
          <div className={`${glassCard} overflow-hidden`}>
            {reports.map((report) => (
              <button key={report._id} type="button" onClick={() => setSelectedReport(report)} className="flex w-full items-center justify-between gap-4 border-b border-brand-slate/40 px-5 py-4 text-left last:border-0 hover:bg-white/55">
                <span><span className="block font-bold">{report.equipment?.name || "Unknown equipment"}</span><span className="mt-1 block text-xs text-brand-ink/55">{report.description}</span></span>
                <span className="shrink-0 rounded-full border border-brand-slate/60 bg-white/55 px-3 py-1 text-xs font-bold capitalize">{report.status.replace("_", " ")}</span>
              </button>
            ))}
          </div>
        ) : <div className={`${glassCard} grid min-h-52 place-items-center p-6 text-center`}><div><p className="font-display text-lg font-semibold">{tab}</p><p className="mt-2 text-sm text-brand-ink/55">No damage reports are currently available.</p></div></div>
      ) : (
        logs.length ? (
          <div className={`${glassCard} overflow-hidden`}>
            {logs.map((log) => (
              <div key={log._id} className="border-b border-brand-slate/40 px-5 py-4 last:border-0">
                <div className="flex items-center justify-between gap-3"><p className="font-bold">{log.equipment?.name || "Unknown equipment"}</p><p className="text-sm font-bold">₱{Number(log.cost).toFixed(2)}</p></div>
                <p className="mt-1 text-sm">{log.issue}</p>
                {log.actionTaken && <p className="mt-1 text-xs text-brand-ink/55">{log.actionTaken}</p>}
              </div>
            ))}
          </div>
        ) : <div className={`${glassCard} grid min-h-52 place-items-center p-6 text-center`}><div><p className="font-display text-lg font-semibold">{tab}</p><p className="mt-2 text-sm text-brand-ink/55">No maintenance logs are currently available.</p></div></div>
      )}
      <AnimatePresence>
        {selectedReport && (
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            className="fixed right-0 top-0 z-50 h-full w-full max-w-md border-l border-white/90 bg-white/75 p-5 backdrop-blur-3xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">{selectedReport.equipment?.name ?? "Equipment unavailable"}</h2>
              <button type="button" onClick={() => setSelectedReport(null)} className="inline-flex size-10 items-center justify-center rounded-full border border-white/90 bg-white/55"><X className="size-5" /></button>
            </div>
            <div className={`${glassCard} mt-5 grid grid-cols-3 gap-2 p-4`}>
              {["Reported", "In Repair", "Resolved"].map((stage, index) => (
                <div key={stage} className={`text-center text-xs font-bold ${selectedReport.status === ["reported", "in_repair", "resolved"][index] ? "text-amber-700" : "text-brand-ink/55"}`}>
                  <span className={`mx-auto mb-2 flex size-8 items-center justify-center rounded-full border ${selectedReport.status === ["reported", "in_repair", "resolved"][index] ? "border-amber-400 bg-amber-100" : "border-brand-slate bg-white/60"}`}>{index + 1}</span>
                  {stage}
                </div>
              ))}
            </div>
            <div className={`${glassCard} mt-4 p-4`}>
              <p className="text-xs font-bold text-brand-ink/55">DESCRIPTION</p>
              <p className="mt-2 text-sm">{selectedReport.description}</p>
              <p className="mt-3 text-xs font-bold capitalize">Severity: {selectedReport.severity}</p>
            </div>
            {selectedReport.status !== "resolved" && <button type="button" onClick={() => void resolveReport(selectedReport)} className="mt-5 w-full rounded-full border border-white/70 bg-brand-amber py-3 text-sm font-bold">{selectedReport.status === "reported" ? "Move to In Repair" : "Mark Resolved"}</button>}
          </motion.aside>
        )}
        {adding && (
          <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-y-auto border-l border-white/90 bg-white/80 p-5 backdrop-blur-3xl">
            <div className="flex items-center justify-between border-b border-brand-slate/50 pb-4"><div><p className="text-xs font-bold text-brand-accent">NEW RECORD</p><h2 className="mt-1 font-display text-xl font-semibold">{tab === "Damage Reports" ? "Damage Report" : "Maintenance Entry"}</h2></div><button type="button" onClick={() => setAdding(false)} className="inline-flex size-10 items-center justify-center rounded-full border border-white/90 bg-white/55"><X className="size-5" /></button></div>
            <form onSubmit={submitEntry} className="mt-5 grid gap-4">
              <label className="text-xs font-bold">Equipment<select required value={tab === "Damage Reports" ? damageForm.equipmentId : maintenanceForm.equipmentId} onChange={(event) => tab === "Damage Reports" ? setDamageForm((current) => ({ ...current, equipmentId: event.target.value })) : setMaintenanceForm((current) => ({ ...current, equipmentId: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-brand-slate/60 bg-white/55 px-3 font-normal"><option value="">Select equipment</option>{equipment.map((item) => <option key={item._id} value={item._id}>{item.name} — {item.assetTag}</option>)}</select></label>
              {tab === "Damage Reports" ? (
                <>
                  <label className="text-xs font-bold">Severity<select value={damageForm.severity} onChange={(event) => setDamageForm((current) => ({ ...current, severity: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-brand-slate/60 bg-white/55 px-3 font-normal"><option value="minor">Minor</option><option value="moderate">Moderate</option><option value="severe">Severe</option></select></label>
                  <label className="text-xs font-bold">Description<textarea required value={damageForm.description} onChange={(event) => setDamageForm((current) => ({ ...current, description: event.target.value }))} className="mt-1 min-h-28 w-full rounded-xl border border-brand-slate/60 bg-white/55 p-3 font-normal" /></label>
                </>
              ) : (
                <>
                  <label className="text-xs font-bold">Issue<input required value={maintenanceForm.issue} onChange={(event) => setMaintenanceForm((current) => ({ ...current, issue: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-brand-slate/60 bg-white/55 px-3 font-normal" /></label>
                  <label className="text-xs font-bold">Action taken<textarea value={maintenanceForm.actionTaken} onChange={(event) => setMaintenanceForm((current) => ({ ...current, actionTaken: event.target.value }))} className="mt-1 min-h-20 w-full rounded-xl border border-brand-slate/60 bg-white/55 p-3 font-normal" /></label>
                  <label className="text-xs font-bold">Cost<input type="number" min="0" step="0.01" value={maintenanceForm.cost} onChange={(event) => setMaintenanceForm((current) => ({ ...current, cost: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-brand-slate/60 bg-white/55 px-3 font-normal" /></label>
                  <div className="grid grid-cols-2 gap-3"><label className="text-xs font-bold">Date sent<input type="date" value={maintenanceForm.dateSent} onChange={(event) => setMaintenanceForm((current) => ({ ...current, dateSent: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-brand-slate/60 bg-white/55 px-3 font-normal" /></label><label className="text-xs font-bold">Date resolved<input type="date" value={maintenanceForm.dateResolved} onChange={(event) => setMaintenanceForm((current) => ({ ...current, dateResolved: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border border-brand-slate/60 bg-white/55 px-3 font-normal" /></label></div>
                </>
              )}
              <button disabled={saving} type="submit" className="rounded-full border border-white/70 bg-brand-amber py-3 text-sm font-bold disabled:opacity-60">{saving ? "Saving..." : "Save Record"}</button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}

function ReportsContent() {
  const [equipment, setEquipment] = useState<EquipmentRecord[]>([])
  const [requests, setRequests] = useState<RequestRecord[]>([])

  useEffect(() => {
    async function loadReportData() {
      try {
        const [equipmentItems, loanRequests] = await Promise.all([
          api<EquipmentRecord[]>("/equipment"),
          api<RequestRecord[]>("/requests"),
        ])
        setEquipment(equipmentItems)
        setRequests(loanRequests)
      } catch {
        setEquipment([])
        setRequests([])
      }
    }
    void loadReportData()
    const interval = window.setInterval(() => void loadReportData(), 10000)
    return () => window.clearInterval(interval)
  }, [])

  const available = equipment.filter((item) => item.status === "Available").length
  const checkedOut = equipment.filter((item) => item.status === "Checked Out").length
  const cards = [
    { title: "Inventory", value: String(equipment.length), label: "Total Assets", rows: [["Available", String(available)], ["Checked Out", String(checkedOut)], ["Other status", String(equipment.length - available - checkedOut)]] },
    { title: "Loans Per Month", value: String(requests.length), label: "Total Requests", chart: true },
    { title: "Damage History", value: "0", label: "Incidents YTD", rows: [["Resolved", "0"], ["In Repair", "0"]] },
  ]
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {cards.map((card) => (
        <section key={card.title} className={`${glassCard} min-h-72 p-5`}>
          <div className="flex items-start justify-between"><h2 className="max-w-36 font-display text-2xl font-semibold leading-tight">{card.title}</h2><button type="button" className="inline-flex items-center gap-1 rounded-full border border-brand-slate/70 bg-white/55 px-3 py-1.5 text-xs font-bold"><Download className="size-3" />Export</button></div>
          <p className="mt-5 font-display text-4xl font-bold">{card.value} <span className="font-sans text-sm font-medium text-brand-ink/55">{card.label}</span></p>
          {card.chart ? (
            <div className="mt-5 flex h-28 items-end gap-3">{[30, 58, 45, 92].map((height, index) => <div key={index} className={`flex-1 rounded-t-md ${index === 3 ? "bg-brand-amber" : "bg-brand-slate/75"}`} style={{ height: `${height}%` }} />)}</div>
          ) : (
            <div className="mt-5 space-y-2">{card.rows?.map(([label, value]) => <div key={label} className="flex justify-between border-b border-brand-slate/35 pb-2 text-sm"><span>{label}</span><strong>{value}</strong></div>)}</div>
          )}
        </section>
      ))}
    </div>
  )
}


