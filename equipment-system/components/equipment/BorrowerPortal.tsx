"use client"

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Clock3,
  Eye,
  EyeOff,
  PackageCheck,
  Pencil,
  UserRound,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { EquipmentNavbar } from "@/components/equipment/EquipmentNavbar"
import {
  endDemoSession,
  getDemoSessionSnapshot,
  getDemoUser,
  subscribeToDemoSession,
  type DemoUser,
} from "@/lib/demo-auth"
import { api } from "@/lib/api"

type BorrowerSection = "dashboard" | "profile" | "requests"
type RequestGroup = "Current" | "Pending" | "History" | "Overdue"

type BorrowerProfile = {
  name: string
  phone: string
}

type BorrowerRequest = {
  id: string
  item: string
  assetTag: string
  group: Exclude<RequestGroup, "Overdue">
  status: string
  detail: string
}

const requestGroups: RequestGroup[] = [
  "Current",
  "Pending",
  "History",
  "Overdue",
]

const borrowerRequests: BorrowerRequest[] = [
  {
    id: "REQ-001",
    item: "FE 24-70mm f/2.8 GM II",
    assetTag: "LEN-001",
    group: "Current",
    status: "Released",
    detail: "Due Dec 18, 2026",
  },
  {
    id: "REQ-003",
    item: "Sony Alpha 7 IV Body",
    assetTag: "CAM-002",
    group: "Current",
    status: "Released",
    detail: "Due Dec 20, 2026",
  },
  {
    id: "REQ-002",
    item: "FE 24-70mm f/2.8 GM II",
    assetTag: "LEN-001",
    group: "Pending",
    status: "Approved",
    detail: "Ready for pickup",
  },
  {
    id: "REQ-004",
    item: "Canon EOS R6 Mark II Body",
    assetTag: "CAM-004",
    group: "Pending",
    status: "Pending",
    detail: "Awaiting staff approval",
  },
  {
    id: "REQ-005",
    item: "Manfrotto Befree Advanced Tripod",
    assetTag: "SUP-006",
    group: "History",
    status: "Returned",
    detail: "Returned Nov 28, 2026",
  },
  {
    id: "REQ-006",
    item: "Godox AD600Pro Flash Kit",
    assetTag: "LGT-005",
    group: "History",
    status: "Rejected",
    detail: "Request closed Nov 12, 2026",
  },
]

const profileStorageKey = (email: string) =>
  `photography-equipment-borrower-profile:${encodeURIComponent(email.toLowerCase())}`
const profileStorageEvent = "photography-equipment-borrower-profile-change"
const profileStorageUnavailable = "__profile_storage_unavailable__"

function subscribeToBorrowerProfile(
  email: string | undefined,
  onChange: () => void
) {
  if (!email) return () => {}

  const key = profileStorageKey(email)
  function handleStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) onChange()
  }

  window.addEventListener("storage", handleStorage)
  window.addEventListener(profileStorageEvent, onChange)
  return () => {
    window.removeEventListener("storage", handleStorage)
    window.removeEventListener(profileStorageEvent, onChange)
  }
}

function getBorrowerProfileSnapshot(email: string | undefined) {
  if (!email) return null

  try {
    return window.localStorage.getItem(profileStorageKey(email))
  } catch {
    return profileStorageUnavailable
  }
}

function resolveBorrowerProfile(
  snapshot: string | null,
  fallbackName: string
): { profile: BorrowerProfile; error: string | null } {
  const fallbackProfile = { name: fallbackName, phone: "" }
  if (snapshot === null) return { profile: fallbackProfile, error: null }
  if (snapshot === profileStorageUnavailable) {
    return {
      profile: fallbackProfile,
      error: "Unable to read saved profile data from this browser.",
    }
  }

  try {
    const parsed: unknown = JSON.parse(snapshot)
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("name" in parsed) ||
      typeof parsed.name !== "string" ||
      !("phone" in parsed) ||
      typeof parsed.phone !== "string"
    ) {
      throw new Error("Saved borrower profile has an invalid format.")
    }

    return { profile: { name: parsed.name, phone: parsed.phone }, error: null }
  } catch (error) {
    return {
      profile: fallbackProfile,
      error:
        error instanceof Error
          ? error.message
          : "Unable to read saved borrower profile data.",
    }
  }
}

const fieldClassName =
  "h-11 w-full rounded-xl border border-brand-slate/75 bg-white/50 px-3 text-sm text-brand-ink shadow-[inset_0_1px_2px_rgb(15_23_42/0.04),inset_0_1px_0_rgb(255_255_255/0.75)] backdrop-blur-md outline-none transition-[background-color,border-color,box-shadow] duration-200 placeholder:text-brand-muted focus:border-brand-accent focus:bg-white/80 focus:ring-4 focus:ring-brand-accent/15 read-only:bg-white/35 read-only:focus:border-brand-slate/75 read-only:focus:ring-0"

const primaryButtonClassName =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/70 bg-brand-amber px-5 py-2 text-sm font-semibold text-brand-ink shadow-[0_8px_20px_-10px_rgb(255_138_0/0.65),inset_0_1px_0_rgb(255_255_255/0.55)] transition-[transform,filter,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"

const secondaryButtonClassName =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/85 bg-white/45 px-4 py-2 text-sm font-semibold text-brand-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.85),0_5px_16px_rgb(15_23_42/0.08)] ring-1 ring-brand-slate/25 backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow,transform] duration-300 ease-out hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"

const glassCardSurfaceClassName =
  "bg-white/45 shadow-[0_18px_44px_-30px_rgb(15_23_42/0.34),inset_0_1px_0_rgb(255_255_255/0.88)] ring-1 ring-brand-slate/25 backdrop-blur-xl backdrop-saturate-150"

const glassTransitionClassName =
  "transition-[background-color,box-shadow,transform] duration-300 ease-out"

function getGroupCount(group: RequestGroup) {
  if (group === "Overdue") return 0
  return borrowerRequests.filter((request) => request.group === group).length
}

function PortalNavigation({
  activeSection,
  user,
  profileName,
}: {
  activeSection: BorrowerSection
  user: DemoUser
  profileName: string
}) {
  const tabs: { section: BorrowerSection; label: string; href: string }[] = [
    { section: "dashboard", label: "Dashboard", href: "/borrower" },
    { section: "profile", label: "Profile", href: "/borrower/profile" },
    { section: "requests", label: "My Requests", href: "/borrower/requests" },
  ]

  return (
    <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
      <Link
        href="/equipment"
        className={`${secondaryButtonClassName} min-h-9 px-4 text-xs`}
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to equipment
      </Link>
      <nav
        aria-label="Borrower portal"
        className="inline-flex max-w-full items-center gap-1 rounded-full border border-white/80 bg-white/40 p-1 shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_5px_16px_rgb(15_23_42/0.08)] ring-1 ring-brand-slate/25 backdrop-blur-xl backdrop-saturate-150"
      >
        {tabs.map((tab) => (
          <Link
            key={tab.section}
            href={tab.href}
            aria-current={activeSection === tab.section ? "page" : undefined}
            className={`relative rounded-full px-3 py-2 text-center text-xs font-semibold transition-colors duration-300 sm:min-w-24 sm:px-4 ${
              activeSection === tab.section
                ? "text-brand-ink"
                : "text-brand-ink/70 hover:bg-white/55 hover:text-brand-ink"
            }`}
          >
            {activeSection === tab.section && (
              <motion.span
                layoutId="borrower-active-tab"
                aria-hidden="true"
                transition={{ type: "spring", stiffness: 380, damping: 34 }}
                className="absolute inset-0 rounded-full border border-white/90 bg-brand-blue/70 shadow-[inset_0_1px_0_rgb(255_255_255/0.85),0_2px_8px_rgb(15_23_42/0.08)]"
              />
            )}
            <span className="relative">{tab.label}</span>
          </Link>
        ))}
      </nav>
      <span className="sr-only">
        Signed in as {profileName || user.name} ({user.email})
      </span>
    </div>
  )
}

function MetricCard({
  title,
  value,
  icon: Icon,
  alert = false,
}: {
  title: string
  value: number
  icon: LucideIcon
  alert?: boolean
}) {
  return (
    <div
      className={`flex min-h-20 items-center justify-between gap-4 rounded-2xl border px-4 py-3 ${glassCardSurfaceClassName} ${glassTransitionClassName} hover:bg-white/55 ${
        alert
          ? "border-red-300/85 text-red-600"
          : "border-white/85 text-brand-ink"
      }`}
    >
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 text-2xl leading-none font-bold">{value}</p>
      </div>
      <span
        className={`inline-flex size-11 shrink-0 items-center justify-center rounded-xl border bg-white/45 ring-1 ring-white/50 backdrop-blur-md ${
          alert ? "border-red-300/80" : "border-white/80"
        }`}
      >
        <Icon className="size-6" aria-hidden="true" />
      </span>
    </div>
  )
}

function RequestStatus({ status }: { status: string }) {
  const ready = status === "Approved" || status === "Released"
  const negative = status === "Rejected"

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-semibold ${
        negative
          ? "border-red-200 bg-red-50 text-red-700"
          : ready
            ? "border-sky-200 bg-sky-100 text-sky-900"
            : "border-brand-slate/80 bg-white/70 text-brand-ink/75"
      }`}
    >
      {status}
    </span>
  )
}

function EquipmentRequestCard({ request }: { request: BorrowerRequest | null }) {
  if (!request) {
    return (
      <div className="rounded-2xl border border-dashed border-brand-slate/60 bg-white/35 p-5 text-sm text-brand-ink/55">
        No matching request yet.
      </div>
    )
  }
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-white/80 bg-white/40 p-3 shadow-[inset_0_1px_0_rgb(255_255_255/0.88)] ring-1 ring-brand-slate/25 backdrop-blur-lg backdrop-saturate-150 sm:flex-row sm:items-center sm:gap-4 sm:p-4">
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl border border-white/85 bg-brand-blue/45 text-brand-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.8)] ring-1 ring-brand-slate/20 backdrop-blur-md">
        <Camera className="size-7" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-brand-ink">{request.item}</h3>
          <RequestStatus status={request.status} />
        </div>
        <p className="mt-1 text-sm text-brand-ink/70">
          Request #{request.id} <span aria-hidden="true">·</span>{" "}
          {request.detail}
        </p>
        <p className="mt-1 text-xs text-brand-ink/50">{request.assetTag}</p>
      </div>
      {request.group === "Current" && (
        <span className="inline-flex min-h-9 items-center justify-center rounded-full border border-brand-slate/80 bg-brand-blue/75 px-4 text-sm font-semibold text-brand-ink sm:min-w-36">
          Due in {request.id === "REQ-001" ? "5" : "7"} days
        </span>
      )}
    </article>
  )
}

function PasswordField({
  label,
  name,
  autoComplete,
  minLength,
}: {
  label: string
  name: string
  autoComplete: "current-password" | "new-password"
  minLength?: number
}) {
  const [visible, setVisible] = useState(false)

  return (
    <label className="block space-y-1.5 text-xs font-semibold text-brand-ink">
      {label}
      <span className="relative block">
        <input
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          minLength={minLength}
          required
          className={`${fieldClassName} pr-11`}
        />
        <button
          type="button"
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()} password`}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
          className="absolute inset-y-0 right-1 inline-flex w-9 items-center justify-center rounded-full text-brand-ink/60 transition-colors duration-200 hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
        </button>
      </span>
    </label>
  )
}

function DashboardContent({ profile, requests }: { profile: BorrowerProfile; requests: BorrowerRequest[] }) {
  const nextDue = requests.find((request) => request.group === "Current") ?? null
  const latestRequest = requests.find((request) => request.group === "Pending") ?? requests[0] ?? null

  return (
    <>
      <section
        aria-label="Borrower dashboard summary"
        className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(270px,0.85fr)]"
      >
        <div
          className={`relative flex min-h-64 flex-col justify-center overflow-hidden rounded-3xl border border-white/85 ${glassCardSurfaceClassName} ${glassTransitionClassName} p-6 sm:p-8`}
        >
          <span className="mb-4 inline-flex w-fit items-center rounded-full border border-brand-slate/80 bg-brand-blue/65 px-3 py-1 text-[11px] font-bold tracking-[0.08em] text-brand-ink uppercase">
            Borrower portal
          </span>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-brand-ink sm:text-5xl">
            Hi, {profile.name.split(/\s+/)[0] || "there"}!
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-ink/70">
            Have a productive shoot day. Track your active checkouts and
            requests below.
          </p>
          <Link
            href="/equipment"
            className={`${primaryButtonClassName} mt-5 w-fit`}
          >
            <Camera className="size-4" aria-hidden="true" />
            Browse equipment
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <div className="mt-6 flex w-fit items-center gap-3 rounded-2xl border border-white/85 bg-brand-blue/40 px-4 py-3 shadow-[inset_0_1px_0_rgb(255_255_255/0.8)] ring-1 ring-brand-slate/25 backdrop-blur-xl sm:absolute sm:top-1/2 sm:right-6 sm:mt-0 sm:-translate-y-1/2 sm:flex-col sm:gap-1 sm:px-5 sm:py-4">
            <p className="text-[10px] font-bold tracking-[0.12em] text-brand-ink/75 uppercase">
              Next return
            </p>
            <span className="flex size-12 items-center justify-center rounded-full border-2 border-dashed border-brand-ink/70 text-2xl font-bold text-brand-ink">
              5
            </span>
            <p className="text-xs font-semibold text-brand-ink">Days left</p>
            <p className="text-xs text-brand-ink/65">Due: Dec 18</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <MetricCard title="Active Loans" value={requests.filter((request) => request.status === "Released").length} icon={Camera} />
          <MetricCard title="Pending" value={requests.filter((request) => ["Pending", "Approved"].includes(request.status)).length} icon={Clock3} />
          <MetricCard title="Overdue" value={requests.filter((request) => request.status === "Overdue").length} icon={AlertTriangle} alert />
        </div>
      </section>

      <section
        aria-label="Loan and request highlights"
        className="mt-5 grid gap-4 lg:grid-cols-2"
      >
        <article
          className={`rounded-2xl border border-white/85 ${glassCardSurfaceClassName} ${glassTransitionClassName} p-4 sm:p-5`}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-brand-ink">
              Next due
            </h2>
            <span className="rounded-full border border-brand-amber/80 bg-amber-100 px-3 py-1 text-xs font-semibold text-brand-ink">
              Due in 5 days
            </span>
          </div>
          <EquipmentRequestCard request={nextDue} />
        </article>

        <article
          className={`rounded-2xl border border-white/85 ${glassCardSurfaceClassName} ${glassTransitionClassName} p-4 sm:p-5`}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-brand-ink">
              Latest request status
            </h2>
            {latestRequest && <RequestStatus status={latestRequest.status} />}
          </div>
          <EquipmentRequestCard request={latestRequest} />
        </article>
      </section>
    </>
  )
}

function ProfileContent({
  user,
  profile,
  onProfileSave,
  notice,
  setNotice,
}: {
  user: DemoUser
  profile: BorrowerProfile
  onProfileSave: (profile: BorrowerProfile) => void
  notice: { kind: "success" | "error" | "info"; message: string } | null
  setNotice: (
    notice: { kind: "success" | "error" | "info"; message: string } | null
  ) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(profile)

  function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onProfileSave(draft)
  }

  function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const currentPassword = String(formData.get("currentPassword") ?? "")
    const newPassword = String(formData.get("newPassword") ?? "")
    const confirmPassword = String(formData.get("confirmPassword") ?? "")

    if (!currentPassword || newPassword.length < 8) {
      setNotice({
        kind: "error",
        message:
          "Enter your current password and a new password of at least 8 characters.",
      })
      return
    }

    if (newPassword !== confirmPassword) {
      setNotice({ kind: "error", message: "The new passwords do not match." })
      return
    }

    setNotice({
      kind: "info",
      message:
        "Password updates are not connected in this demo; no password was changed.",
    })
  }

  return (
    <>
      <div className="mb-5">
        <p className="text-xs font-semibold tracking-[0.16em] text-brand-accent uppercase">
          Account
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-brand-ink sm:text-4xl">
          My Profile
        </h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section
          className={`rounded-3xl border border-white/85 ${glassCardSurfaceClassName} p-5 sm:p-6`}
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-brand-ink">
              Personal Info
            </h2>
            {!editing ? (
              <button
                type="button"
                onClick={() => {
                  setDraft(profile)
                  setEditing(true)
                  setNotice(null)
                }}
                className={secondaryButtonClassName}
              >
                <Pencil className="size-4" aria-hidden="true" />
                Edit
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDraft(profile)
                  setEditing(false)
                }}
                className={secondaryButtonClassName}
              >
                Cancel
              </button>
            )}
          </div>

          <form className="space-y-4" onSubmit={submitProfile}>
            <label className="block space-y-1.5 text-xs font-semibold text-brand-ink">
              Name
              <input
                type="text"
                required
                minLength={2}
                value={draft.name}
                readOnly={!editing}
                onChange={(event) =>
                  setDraft({ ...draft, name: event.target.value })
                }
                className={fieldClassName}
              />
            </label>
            <label className="block space-y-1.5 text-xs font-semibold text-brand-ink">
              Email
              <input
                type="email"
                value={user.email}
                readOnly
                className={fieldClassName}
              />
            </label>
            <label className="block space-y-1.5 text-xs font-semibold text-brand-ink">
              Phone
              <input
                type="tel"
                value={draft.phone}
                readOnly={!editing}
                placeholder="Add a phone number"
                onChange={(event) =>
                  setDraft({ ...draft, phone: event.target.value })
                }
                className={fieldClassName}
              />
            </label>
            <label className="block space-y-1.5 text-xs font-semibold text-brand-ink">
              Member since
              <input
                type="text"
                value="January 10, 2024"
                readOnly
                className={fieldClassName}
              />
            </label>
            {editing && (
              <button
                type="submit"
                className={`${primaryButtonClassName} w-full`}
              >
                <Check className="size-4" aria-hidden="true" />
                Save profile
              </button>
            )}
          </form>
        </section>

        <section
          className={`rounded-3xl border border-white/85 ${glassCardSurfaceClassName} p-5 sm:p-6`}
        >
          <div className="mb-5 flex items-center gap-3">
            <span className="inline-flex size-10 items-center justify-center rounded-xl border border-brand-slate/80 bg-brand-blue/70">
              <UserRound className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-brand-ink">
                Change Password
              </h2>
              <p className="text-xs text-brand-ink/60">
                Password changes are unavailable in demo mode.
              </p>
            </div>
          </div>
          <form className="space-y-4" onSubmit={submitPassword}>
            <PasswordField
              label="Current"
              name="currentPassword"
              autoComplete="current-password"
            />
            <PasswordField
              label="New"
              name="newPassword"
              autoComplete="new-password"
              minLength={8}
            />
            <PasswordField
              label="Confirm"
              name="confirmPassword"
              autoComplete="new-password"
              minLength={8}
            />
            <button
              type="submit"
              className={`${primaryButtonClassName} w-full`}
            >
              Save
            </button>
          </form>
        </section>
      </div>

      {notice && (
        <p
          role={notice.kind === "error" ? "alert" : "status"}
          className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
            notice.kind === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : notice.kind === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-sky-200 bg-sky-50 text-sky-900"
          }`}
        >
          {notice.message}
        </p>
      )}
    </>
  )
}

function RequestsContent({ requests }: { requests: BorrowerRequest[] }) {
  const [selectedGroup, setSelectedGroup] = useState<RequestGroup>("Current")
  const filteredRequests = requests.filter(
    (request) => request.group === selectedGroup
  )

  return (
    <>
      <div className="mb-5">
        <p className="text-xs font-semibold tracking-[0.16em] text-brand-accent uppercase">
          Borrowing activity
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-brand-ink sm:text-4xl">
          My Requests
        </h1>
      </div>

      <section
        aria-label="Request categories"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {requestGroups.map((group) => {
          const overdue = group === "Overdue"
          const active = selectedGroup === group

          return (
            <button
              key={group}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedGroup(group)}
              className={`flex min-h-20 items-center justify-between gap-3 rounded-2xl border bg-white/45 px-4 py-3 text-left shadow-[0_12px_30px_-24px_rgb(15_23_42/0.35),inset_0_1px_0_rgb(255_255_255/0.9)] ring-1 ring-brand-slate/25 backdrop-blur-xl backdrop-saturate-150 ${glassTransitionClassName} hover:-translate-y-0.5 hover:bg-white/60 ${
                overdue
                  ? "border-red-300/90 text-red-600"
                  : active
                    ? "border-brand-ink/60 text-brand-ink"
                    : "border-white/85 text-brand-ink"
              }`}
            >
              <span>
                <span className="block font-display text-lg font-semibold">
                  {group}
                </span>
                <span className="mt-1 block text-xs text-brand-ink/60">
                  {group === "Current"
                    ? "Released items in hand"
                    : group === "Pending"
                      ? "Pending and approved"
                      : group === "History"
                        ? "Returned, rejected, and cancelled"
                        : "Late items with days overdue"}
                </span>
              </span>
              <span
                className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  overdue ? "bg-red-100" : "bg-brand-blue/75"
                }`}
              >
                {getGroupCount(group)}
              </span>
            </button>
          )
        })}
      </section>

      <section className="mt-7" aria-live="polite">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-brand-ink">
            {selectedGroup === "Current"
              ? "Current Loans (Released)"
              : selectedGroup}
          </h2>
          <span className="text-xs font-medium text-brand-ink/55">
            {filteredRequests.length}{" "}
            {filteredRequests.length === 1 ? "request" : "requests"}
          </span>
        </div>
        {filteredRequests.length > 0 ? (
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filteredRequests.map((request) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <EquipmentRequestCard request={request} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/90 bg-white/35 px-5 py-10 text-center shadow-[inset_0_1px_0_rgb(255_255_255/0.8)] ring-1 ring-brand-slate/25 backdrop-blur-xl">
            <PackageCheck
              className="mx-auto size-8 text-brand-accent"
              aria-hidden="true"
            />
            <p className="mt-3 font-semibold text-brand-ink">
              No overdue requests
            </p>
            <p className="mt-1 text-sm text-brand-ink/65">
              You’re all caught up. Your active loans are within their return
              dates.
            </p>
          </div>
        )}
      </section>
    </>
  )
}

export function BorrowerPortal({ section }: { section: BorrowerSection }) {
  const router = useRouter()
  const demoEmail = useSyncExternalStore(
    subscribeToDemoSession,
    getDemoSessionSnapshot,
    () => undefined
  )
  const user = demoEmail ? getDemoUser(demoEmail) : null
  const subscribeToProfile = useCallback(
    (onChange: () => void) => subscribeToBorrowerProfile(user?.email, onChange),
    [user?.email]
  )
  const getProfileSnapshot = useCallback(
    () => getBorrowerProfileSnapshot(user?.email),
    [user?.email]
  )
  const savedProfileSnapshot = useSyncExternalStore(
    subscribeToProfile,
    getProfileSnapshot,
    () => null
  )
  const profileResult = useMemo(
    () => resolveBorrowerProfile(savedProfileSnapshot, user?.name ?? ""),
    [savedProfileSnapshot, user?.name]
  )
  const { profile } = profileResult
  const [notice, setNotice] = useState<{
    kind: "success" | "error" | "info"
    message: string
  } | null>(null)
  const [liveRequests, setLiveRequests] = useState<BorrowerRequest[]>([])

  useEffect(() => {
    async function loadRequests() {
      try {
        const requests = await api<Array<{
          _id: string
          status: string
          startDate: string
          endDate: string
          equipment: { name: string; assetTag: string }
        }>>("/requests")
        setLiveRequests(requests.map((request) => {
          const status = request.status
          const group: RequestGroup =
            status === "Pending" || status === "Approved"
              ? "Pending"
              : status === "Returned" || status === "Rejected" || status === "Cancelled"
                ? "History"
                : status === "Overdue"
                  ? "Overdue"
                  : "Current"
          return {
            id: request._id,
            item: request.equipment?.name || "Unknown equipment",
            assetTag: request.equipment?.assetTag || "—",
            group: group === "Overdue" ? "Current" : group,
            status,
            detail: `${new Date(request.startDate).toLocaleDateString()} – ${new Date(request.endDate).toLocaleDateString()}`,
          }
        }))
      } catch {
        setLiveRequests([])
      }
    }
    if (!demoEmail) return
    void loadRequests()
    const interval = window.setInterval(() => void loadRequests(), 10000)
    return () => window.clearInterval(interval)
  }, [demoEmail])

  useEffect(() => {
    if (demoEmail === null) router.replace("/login")
  }, [demoEmail, router])

  useEffect(() => {
    if (!demoEmail) return

    api<{ user: { name: string; phone: string } }>("/auth/me")
      .then(({ user: serverUser }) => {
        window.localStorage.setItem(
          profileStorageKey(demoEmail),
          JSON.stringify({
            name: serverUser.name,
            phone: serverUser.phone,
          })
        )
        window.dispatchEvent(new Event(profileStorageEvent))
      })
      .catch(() => undefined)
  }, [demoEmail])

  function logout() {
    endDemoSession()
    router.replace("/login")
  }

  function navigateFromEquipmentMenu(target: "My Profile" | "Dashboard") {
    router.push(target === "Dashboard" ? "/borrower" : "/borrower/profile")
  }

  async function saveProfile(nextProfile: BorrowerProfile) {
    if (!user) return

    try {
      await api("/users/me", {
        method: "PATCH",
        body: JSON.stringify(nextProfile),
      })
      window.localStorage.setItem(
        profileStorageKey(user.email),
        JSON.stringify(nextProfile)
      )
      window.dispatchEvent(new Event(profileStorageEvent))
      setNotice({
        kind: "success",
        message: "Profile changes saved.",
      })
    } catch (error) {
      setNotice({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to save profile changes.",
      })
    }
  }

  if (demoEmail === undefined || !user) {
    return (
      <main
        role="status"
        className="grid min-h-screen place-items-center bg-gradient-to-br from-[#e8f3ff] via-brand-blue to-[#e4f0ff] px-4 text-sm font-medium text-brand-ink/70"
      >
        Checking borrower portal...
      </main>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-[#e8f3ff] via-brand-blue to-[#e4f0ff]">
      <EquipmentNavbar
        userName={profile.name || user.name}
        userEmail={user.email}
        cartCount={3}
        onLogout={logout}
        onNavigate={navigateFromEquipmentMenu}
        onCart={() => router.push("/borrower/cart")}
      />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        <PortalNavigation
          activeSection={section}
          user={user}
          profileName={profile.name}
        />
        {profileResult.error && (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {profileResult.error} Using your sign-in details instead.
          </p>
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={section}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {section === "dashboard" ? (
              <DashboardContent profile={profile} requests={liveRequests} />
            ) : section === "profile" ? (
              <ProfileContent
                user={user}
                profile={profile}
                onProfileSave={saveProfile}
                notice={notice}
                setNotice={setNotice}
              />
            ) : (
              <RequestsContent requests={liveRequests} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
