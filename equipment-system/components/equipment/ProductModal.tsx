"use client"

import { useEffect, useMemo, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Camera, ChevronLeft, ChevronRight, Plus, X } from "lucide-react"
import type { EquipmentItem, EquipmentStatus } from "@/lib/equipment-data"

type ProductModalProps = {
  item: EquipmentItem | null
  onClose: () => void
  onAddToRequest: (item: EquipmentItem, startDate: Date, endDate: Date) => void
}

const statusClassNames: Record<EquipmentStatus, string> = {
  Available:
    "border-emerald-300/75 bg-gradient-to-br from-emerald-200/90 via-emerald-300/80 to-emerald-200/85 text-emerald-950",
  Reserved:
    "border-sky-300/75 bg-gradient-to-br from-sky-200/90 via-sky-300/80 to-sky-200/85 text-sky-950",
  "Checked Out":
    "border-amber-300/80 bg-gradient-to-br from-amber-200/90 via-amber-300/80 to-amber-200/85 text-amber-950",
  Maintenance:
    "border-orange-300/80 bg-gradient-to-br from-orange-200/90 via-orange-300/80 to-orange-200/85 text-orange-950",
}

const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
const firstMonth = new Date(2026, 11, 1)
const lastMonth = new Date(2027, 11, 1)

function toDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function dateAtDay(month: Date, day: number) {
  return new Date(month.getFullYear(), month.getMonth(), day)
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

function AvailabilityCalendar({
  bookedDates,
  rangeStart,
  rangeEnd,
  onRangeChange,
}: {
  bookedDates: number[]
  rangeStart: Date | null
  rangeEnd: Date | null
  onRangeChange: (start: Date | null, end: Date | null) => void
}) {
  const [visibleMonth, setVisibleMonth] = useState(firstMonth)
  const monthKey = `${visibleMonth.getFullYear()}-${visibleMonth.getMonth()}`
  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(visibleMonth)
  const monthDays = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0
  ).getDate()
  const leadingEmptyDays = Array.from({
    length: new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth(),
      1
    ).getDay(),
  })

  const bookedKeys = useMemo(
    () =>
      new Set(
        bookedDates.map((day) => toDateKey(dateAtDay(visibleMonth, day)))
      ),
    [bookedDates, visibleMonth]
  )

  function moveMonth(offset: number) {
    setVisibleMonth(
      (current) =>
        new Date(current.getFullYear(), current.getMonth() + offset, 1)
    )
  }

  function selectDate(date: Date) {
    if (bookedKeys.has(toDateKey(date))) return

    if (!rangeStart || rangeEnd) {
      onRangeChange(date, null)
      return
    }

    const start = rangeStart <= date ? rangeStart : date
    const end = rangeStart <= date ? date : rangeStart
    const rangeHasBookedDate = Array.from(
      { length: Math.round((end.getTime() - start.getTime()) / 86400000) + 1 },
      (_, index) =>
        new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)
    ).some((date) => bookedDates.includes(date.getDate()))

    if (rangeHasBookedDate) {
      onRangeChange(date, null)
      return
    }

    onRangeChange(start, end)
  }

  return (
    <section
      aria-label={`${monthLabel} booking calendar`}
      className="min-w-0 rounded-2xl border border-white/85 bg-white/35 p-1.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_12px_28px_-24px_rgb(15_23_42/0.35)] backdrop-blur-xl sm:p-3 lg:p-1 [@media(max-height:440px)]:!p-0 [@media(max-height:520px)]:p-1"
    >
      <div className="flex flex-col gap-1 sm:gap-1">
        <div className="flex items-center justify-between gap-2">
          <p className="translate-y-3 pl-1 text-[9px] font-semibold tracking-[0.1em] text-brand-accent uppercase sm:pl-6 sm:text-[11px] sm:tracking-[0.14em]">
            Availability
          </p>
          <div className="hidden translate-y-2 items-center gap-3 text-[10px] font-medium text-brand-ink/65 sm:flex">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-red-500" />
              Booked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full border border-brand-slate bg-white/70" />
              Available
            </span>
          </div>
        </div>
        <div className="flex items-center justify-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            disabled={visibleMonth <= firstMonth}
            onClick={() => moveMonth(-1)}
            className="inline-flex size-6 items-center justify-center rounded-full border border-white/80 bg-white/45 text-brand-ink/70 transition hover:bg-white/80 disabled:cursor-not-allowed disabled:opacity-35 sm:size-8"
          >
            <ChevronLeft className="size-3.5 sm:size-4" aria-hidden="true" />
          </button>
          <h3 className="min-w-0 px-1 text-center font-display text-xs font-semibold text-brand-ink sm:min-w-36 sm:text-lg">
            {monthLabel}
          </h3>
          <button
            type="button"
            aria-label="Next month"
            disabled={visibleMonth >= lastMonth}
            onClick={() => moveMonth(1)}
            className="inline-flex size-6 items-center justify-center rounded-full border border-white/80 bg-white/45 text-brand-ink/70 transition hover:bg-white/80 disabled:cursor-not-allowed disabled:opacity-35 sm:size-8"
          >
            <ChevronRight className="size-3.5 sm:size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={monthKey}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-1 grid w-full max-w-[352px] grid-cols-7 gap-x-1 gap-y-1 text-center sm:mt-2 sm:gap-x-2 lg:mt-1 lg:gap-y-0.5 [@media(max-height:520px)]:mt-0 [@media(max-height:520px)]:gap-0"
        >
          {weekDays.map((day) => (
            <span
              key={day}
              className="pb-0.5 text-[8px] font-semibold text-brand-ink/75 sm:pb-1 sm:text-xs"
            >
              {day}
            </span>
          ))}
          {leadingEmptyDays.map((_, index) => (
            <span key={`empty-${index}`} aria-hidden="true" />
          ))}
          {Array.from({ length: monthDays }, (_, index) => index + 1).map(
            (day) => {
              const date = dateAtDay(visibleMonth, day)
              const dateKey = toDateKey(date)
              const isBooked = bookedKeys.has(dateKey)
              const isSelected =
                rangeStart !== null &&
                rangeEnd !== null &&
                date >= rangeStart &&
                date <= rangeEnd
              const isRangeStart = rangeStart?.getTime() === date.getTime()
              const isRangeEnd = rangeEnd?.getTime() === date.getTime()

              return (
                <motion.button
                  type="button"
                  key={dateKey}
                  aria-label={`${formatDate(date)} ${
                    isBooked ? "booked" : "available"
                  }`}
                  aria-pressed={isSelected || isRangeStart}
                  disabled={isBooked}
                  onClick={() => selectDate(date)}
                  whileTap={isBooked ? undefined : { scale: 0.92 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className={`relative grid aspect-square min-h-0 w-full max-w-10 place-items-center justify-self-center rounded-md border text-[8px] font-semibold ring-1 ring-white/35 transition duration-200 sm:text-xs lg:aspect-auto lg:h-6 lg:max-w-10 lg:rounded-full lg:text-sm [@media(max-height:440px)]:!max-w-2.5 [@media(max-height:520px)]:max-w-4 ${
                    isBooked
                      ? "cursor-not-allowed border-red-400/70 bg-red-500/90 text-white shadow-[0_4px_10px_rgb(239_68_68/0.22),inset_0_1px_0_rgb(255_255_255/0.45)]"
                      : isSelected || isRangeStart || isRangeEnd
                        ? "border-brand-accent/70 bg-gradient-to-br from-brand-accent/90 via-[#78a3d1]/90 to-brand-accent/90 text-white shadow-[0_6px_16px_rgb(91_135_184/0.28),inset_0_1px_0_rgb(255_255_255/0.5)]"
                        : "border-brand-slate/80 bg-white/55 text-brand-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.85)] hover:-translate-y-0.5 hover:border-brand-accent/55 hover:bg-white/85 hover:shadow-md"
                  }`}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-1/2 -z-10 h-7 -translate-y-1/2 bg-brand-accent/20 backdrop-blur-md ${
                        isRangeStart && !isRangeEnd
                          ? "right-[-0.375rem] left-1/2"
                          : isRangeEnd && !isRangeStart
                            ? "right-1/2 left-[-0.375rem]"
                            : isRangeStart && isRangeEnd
                              ? "inset-x-1/2"
                              : "inset-x-[-0.375rem]"
                      }`}
                    />
                  )}
                  {day}
                </motion.button>
              )
            }
          )}
        </motion.div>
      </AnimatePresence>

      <p
        className="mx-auto mt-1 w-full max-w-96 text-[8px] text-brand-ink/60 sm:mt-1 sm:text-xs"
        aria-live="polite"
      >
        {rangeStart && !rangeEnd
          ? `Choose an end date after ${formatDate(rangeStart)}.`
          : rangeStart && rangeEnd
            ? `${formatDate(rangeStart)} – ${formatDate(rangeEnd)}`
            : "Choose a start date and end date."}
      </p>
    </section>
  )
}

export function ProductModal({
  item,
  onClose,
  onAddToRequest,
}: ProductModalProps) {
  const [rangeStart, setRangeStart] = useState<Date | null>(null)
  const [rangeEnd, setRangeEnd] = useState<Date | null>(null)

  useEffect(() => {
    if (!item) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [item, onClose])

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-brand-ink/45 p-2 backdrop-blur-md sm:p-4 lg:p-2"
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="equipment-details-title"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="relative my-auto flex h-[calc(100dvh-1rem)] max-h-[calc(100dvh-1rem)] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] border border-white/85 bg-gradient-to-br from-white/80 via-white/65 to-brand-blue/55 p-2 shadow-[0_28px_90px_-28px_rgb(15_23_42/0.5),inset_0_1px_0_rgb(255_255_255/0.95)] backdrop-blur-2xl sm:h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-2rem)] sm:p-4 lg:h-fit lg:max-h-[calc(100dvh-1rem)] lg:p-3"
          >
            <div className="flex shrink-0 justify-end pb-2 sm:pb-3 lg:pb-1 [@media(max-height:440px)]:!pb-0">
              <button
                type="button"
                aria-label="Close equipment details"
                onClick={onClose}
                className="inline-flex size-9 items-center justify-center rounded-full border border-white/85 bg-white/65 text-brand-ink/70 shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_5px_14px_rgb(15_23_42/0.12)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white/90 hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent sm:size-10"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-0 flex-1">
              <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-2 lg:grid-cols-[1.05fr_0.95fr] lg:grid-rows-1 lg:gap-2 [@media(max-height:440px)]:!gap-0">
                <div className="grid min-h-0 grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-1 lg:grid-rows-2 lg:gap-3">
                  <div className="flex min-h-0 items-center justify-center overflow-hidden rounded-2xl border border-white/90 bg-gradient-to-br from-white/80 via-brand-blue/50 to-white/60 shadow-[inset_0_1px_4px_rgb(15_23_42/0.08),0_14px_34px_-26px_rgb(15_23_42/0.35)] backdrop-blur-xl">
                    {item.photoUrl ? (
                      <img src={item.photoUrl} alt={item.name} className="size-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-brand-ink/40 sm:gap-3">
                        <Camera
                          className="size-9 sm:size-12"
                          strokeWidth={1.25}
                          aria-hidden="true"
                        />
                        <span className="text-xs font-medium sm:text-sm">
                          Equipment photo coming soon
                        </span>
                      </div>
                    )}
                  </div>
                  <AvailabilityCalendar
                    bookedDates={item.bookedDates}
                    rangeStart={rangeStart}
                    rangeEnd={rangeEnd}
                    onRangeChange={(start, end) => {
                      setRangeStart(start)
                      setRangeEnd(end)
                    }}
                  />
                </div>

                <div className="flex min-h-0 flex-col rounded-2xl border border-white/85 bg-white/35 p-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_14px_34px_-28px_rgb(15_23_42/0.35)] backdrop-blur-xl sm:p-4 lg:p-4 [@media(max-height:440px)]:!p-0 [@media(max-height:520px)]:p-1.5">
                  <p className="text-[10px] font-semibold tracking-[0.14em] text-brand-accent uppercase sm:text-xs">
                    {item.assetTag}
                  </p>
                  <h2
                    id="equipment-details-title"
                    className="mt-1 font-display text-lg font-semibold tracking-tight text-brand-ink sm:mt-2 sm:text-2xl lg:text-3xl"
                  >
                    {item.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-brand-ink/70 sm:mt-3 sm:text-sm">
                    {item.description}
                  </p>

                  <dl className="mt-1.5 grid grid-cols-2 gap-1 sm:mt-4 sm:gap-3 [@media(max-height:440px)]:!mt-0 [@media(max-height:440px)]:!gap-0.5 [@media(max-height:520px)]:mt-1 [@media(max-height:520px)]:gap-1">
                    <div className="flex min-h-8 flex-col justify-center rounded-xl border border-brand-slate/70 bg-white/45 p-1.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.85),0_10px_24px_-20px_rgb(15_23_42/0.25)] ring-1 ring-white/30 backdrop-blur-xl sm:min-h-16 sm:p-3 [@media(max-height:440px)]:!min-h-6 [@media(max-height:440px)]:!p-0 [@media(max-height:520px)]:min-h-7 [@media(max-height:520px)]:p-1">
                      <dt className="text-[9px] font-semibold tracking-[0.14em] text-brand-ink/50 uppercase sm:text-[10px] [@media(max-height:440px)]:!text-[6px] [@media(max-height:520px)]:text-[7px]">
                        Brand
                      </dt>
                      <dd className="mt-1 text-xs font-semibold text-brand-ink sm:text-sm [@media(max-height:440px)]:!text-[8px] [@media(max-height:520px)]:mt-0 [@media(max-height:520px)]:text-[9px]">
                        {item.brand}
                      </dd>
                    </div>
                    <div className="flex min-h-8 flex-col justify-center rounded-xl border border-brand-slate/70 bg-white/45 p-1.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.85),0_10px_24px_-20px_rgb(15_23_42/0.25)] ring-1 ring-white/30 backdrop-blur-xl sm:min-h-16 sm:p-3 [@media(max-height:440px)]:!min-h-6 [@media(max-height:440px)]:!p-0 [@media(max-height:520px)]:min-h-7 [@media(max-height:520px)]:p-1">
                      <dt className="text-[9px] font-semibold tracking-[0.14em] text-brand-ink/50 uppercase sm:text-[10px] [@media(max-height:440px)]:!text-[6px] [@media(max-height:520px)]:text-[7px]">
                        Model
                      </dt>
                      <dd className="mt-1 text-xs font-semibold text-brand-ink sm:text-sm [@media(max-height:440px)]:!text-[8px] [@media(max-height:520px)]:mt-0 [@media(max-height:520px)]:text-[9px]">
                        {item.model}
                      </dd>
                    </div>
                    <div className="flex min-h-8 flex-col justify-center rounded-xl border border-brand-slate/70 bg-white/45 p-1.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.85),0_10px_24px_-20px_rgb(15_23_42/0.25)] ring-1 ring-white/30 backdrop-blur-xl sm:min-h-16 sm:p-3 [@media(max-height:440px)]:!min-h-6 [@media(max-height:440px)]:!p-0 [@media(max-height:520px)]:min-h-7 [@media(max-height:520px)]:p-1">
                      <dt className="text-[9px] font-semibold tracking-[0.14em] text-brand-ink/50 uppercase sm:text-[10px] [@media(max-height:440px)]:!text-[6px] [@media(max-height:520px)]:text-[7px]">
                        Category
                      </dt>
                      <dd className="mt-1 text-xs font-semibold text-brand-ink sm:text-sm [@media(max-height:440px)]:!text-[8px] [@media(max-height:520px)]:mt-0 [@media(max-height:520px)]:text-[9px]">
                        {item.category}
                      </dd>
                    </div>
                    <div className="flex min-h-8 flex-col justify-center rounded-xl border border-brand-slate/70 bg-white/45 p-1.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.85),0_10px_24px_-20px_rgb(15_23_42/0.25)] ring-1 ring-white/30 backdrop-blur-xl sm:min-h-16 sm:p-3 [@media(max-height:440px)]:!min-h-6 [@media(max-height:440px)]:!p-0 [@media(max-height:520px)]:min-h-7 [@media(max-height:520px)]:p-1">
                      <dt className="text-[9px] font-semibold tracking-[0.14em] text-brand-ink/50 uppercase sm:text-[10px] [@media(max-height:440px)]:!text-[6px] [@media(max-height:520px)]:text-[7px]">
                        Condition
                      </dt>
                      <dd className="mt-1 text-xs font-semibold text-brand-ink sm:text-sm [@media(max-height:440px)]:!text-[8px] [@media(max-height:520px)]:mt-0 [@media(max-height:520px)]:text-[9px]">
                        {item.condition}
                      </dd>
                    </div>
                    <div
                      className={`col-span-2 flex min-h-8 flex-col justify-center rounded-xl border px-2 py-1.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_8px_18px_rgb(15_23_42/0.08)] ring-1 ring-white/35 backdrop-blur-xl sm:min-h-16 sm:px-4 sm:py-3 [@media(max-height:440px)]:!min-h-6 [@media(max-height:440px)]:!px-0 [@media(max-height:440px)]:!py-0 [@media(max-height:520px)]:min-h-7 [@media(max-height:520px)]:px-1 [@media(max-height:520px)]:py-1 ${statusClassNames[item.status]}`}
                    >
                      <dt className="text-[9px] font-semibold tracking-[0.14em] uppercase opacity-65 sm:text-[10px] [@media(max-height:440px)]:!text-[6px] [@media(max-height:520px)]:text-[7px]">
                        Status
                      </dt>
                      <dd className="mt-1 text-xs font-semibold sm:text-sm [@media(max-height:440px)]:!text-[8px] [@media(max-height:520px)]:mt-0 [@media(max-height:520px)]:text-[9px]">
                        {item.status}
                      </dd>
                    </div>
                  </dl>

                  {item.status === "Available" && (
                    <button
                      type="button"
                      disabled={!rangeStart || !rangeEnd}
                      onClick={() =>
                        rangeStart &&
                        rangeEnd &&
                        onAddToRequest(item, rangeStart, rangeEnd)
                      }
                      className="mt-2 inline-flex min-h-6 w-full items-center justify-center gap-2 rounded-full border border-white/85 bg-gradient-to-br from-brand-amber/95 to-amber-400/85 px-5 py-1 text-xs font-semibold text-brand-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.72),0_8px_22px_rgb(255_138_0/0.28)] backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:from-brand-amber hover:to-amber-400 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.82),0_11px_26px_rgb(255_138_0/0.34)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 sm:min-h-11 sm:py-3 sm:text-sm [@media(max-height:440px)]:mt-1 [@media(max-height:440px)]:text-[9px]"
                    >
                      <Plus
                        className="size-4"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                      {rangeStart && rangeEnd
                        ? "Add to Request"
                        : "Select booking dates"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
