"use client"

import { Camera, Plus } from "lucide-react"
import { motion } from "motion/react"
import type { EquipmentItem, EquipmentStatus } from "@/lib/equipment-data"

type EquipmentCardProps = {
  item: EquipmentItem
  onInspect: (item: EquipmentItem) => void
  onAddToRequest: (item: EquipmentItem) => void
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

export function EquipmentCard({
  item,
  onInspect,
  onAddToRequest,
}: EquipmentCardProps) {
  const available = item.status === "Available"

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.985 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5, scale: 1.006 }}
      className="flex h-full flex-col rounded-2xl border border-white/85 bg-white/55 p-3 shadow-[0_18px_42px_-26px_rgb(15_23_42/0.34),inset_0_1px_0_rgb(255_255_255/0.9)] backdrop-blur-xl transition-[background-color,box-shadow] duration-300 hover:bg-white/70 hover:shadow-[0_24px_48px_-26px_rgb(15_23_42/0.38),inset_0_1px_0_rgb(255_255_255/0.95)] sm:p-4"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium tracking-wide text-brand-ink/55">
          {item.assetTag}
        </span>
        <span
          className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-[11px] font-semibold shadow-[inset_0_1px_0_rgb(255_255_255/0.9),inset_0_-1px_0_rgb(15_23_42/0.04),0_5px_14px_rgb(15_23_42/0.1)] ring-1 ring-white/40 backdrop-blur-xl backdrop-saturate-150 ${statusClassNames[item.status]}`}
        >
          {item.status}
        </span>
      </div>

      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-white/90 bg-gradient-to-br from-white/75 via-brand-blue/45 to-white/55 shadow-[inset_0_1px_4px_rgb(15_23_42/0.08)] backdrop-blur-sm">
        {item.photoUrl ? (
          <img src={item.photoUrl} alt={item.name} className="absolute inset-0 size-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-brand-ink/45">
            <Camera className="size-8" strokeWidth={1.5} aria-hidden="true" />
            <span className="text-xs font-medium">Photo coming soon</span>
          </div>
        )}
      </div>

      <div className="mt-2 min-w-0">
        <p className="mb-0.5 text-[11px] font-bold tracking-[0.12em] text-brand-accent uppercase">
          {item.category}
        </p>
        <h2 className="line-clamp-2 text-[17px] leading-[1.25] font-bold tracking-tight text-brand-ink">
          {item.name}
        </h2>
        <div className="mt-1.5 flex items-center gap-2">
          <span className="text-[11px] font-bold tracking-[0.08em] text-brand-ink/55 uppercase">
            Condition
          </span>
          <span className="rounded-full border border-white/80 bg-white/55 px-2.5 py-1 text-[11px] font-semibold text-brand-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.9)] backdrop-blur-xl">
            {item.condition}
          </span>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-end gap-2 border-t border-white/80 pt-3">
        {available ? (
          <button
            type="button"
            onClick={() => onAddToRequest(item)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-gradient-to-br from-brand-amber/95 to-amber-400/85 px-3 py-1.5 text-[11px] font-semibold text-brand-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.72),0_6px_16px_rgb(255_138_0/0.24)] backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:from-brand-amber hover:to-amber-400 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.8),0_9px_20px_rgb(255_138_0/0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent active:scale-[0.98]"
          >
            <Plus className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
            Add to Request
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onInspect(item)}
            className="rounded-full border border-white/85 bg-white/50 px-3 py-1.5 text-[11px] font-medium text-brand-ink/70 shadow-sm backdrop-blur-xl transition hover:bg-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            View calendar
          </button>
        )}
      </div>
    </motion.article>
  )
}
