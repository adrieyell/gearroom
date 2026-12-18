"use client"

import Image from "next/image"
import { motion } from "motion/react"
import { Check } from "lucide-react"

const photos = [
  {
    src: "/images/camera-auth.jpg",
    alt: "Mirrorless camera with lens",
    left: "8%",
    width: "40%",
    top: "4%",
    aspectRatio: "1 / 1",
    rotate: -10,
  },
  {
    src: "/images/tripod-auth.jpg",
    alt: "Camera on a tripod",
    right: "8%",
    width: "37%",
    top: "22%",
    aspectRatio: "4 / 5",
    rotate: 12,
  },
]

const benefits = [
  "Accessible equipment borrowing for everyone",
  "Real-time lens and body availability tracking",
  "Instant pickup and return status receipts",
]

export function LoginGallery() {
  return (
    <aside
      aria-label="Equipment available to borrow"
      className="relative min-h-[560px] overflow-hidden bg-brand-blue md:min-h-screen"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgb(15 23 42 / 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgb(15 23 42 / 0.14) 1px, transparent 1px)",
        backgroundSize: "42px 42px",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-sky-300/20"
      />

      {photos.map((photo, index) => (
        <motion.div
          key={photo.src}
          className="absolute"
          style={{
            perspective: 700,
            top: photo.top,
            left: photo.left,
            right: photo.right,
            width: photo.width,
          }}
          initial={{ opacity: 0, y: 18, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: 0.55,
            delay: 0.12 * index,
            ease: "easeOut",
          }}
          whileHover={{ scale: 1.04, transition: { duration: 0.2 } }}
        >
          <motion.div
            className="relative overflow-hidden rounded-2xl border-2 border-white/95 bg-white/40 shadow-[0_20px_48px_-24px_rgb(15_23_42/0.45)]"
            style={{
              transformStyle: "preserve-3d",
              aspectRatio: photo.aspectRatio,
            }}
            animate={{
              y: [0, -5, 0],
              rotateX: 7,
              rotateY: photo.rotate,
            }}
            transition={{
              y: { duration: 6 + index, repeat: Infinity, ease: "easeInOut" },
              rotateX: { duration: 0.6, ease: "easeOut" },
              rotateY: { duration: 0.6, ease: "easeOut" },
            }}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              loading="eager"
              sizes="(min-width: 768px) 25vw, 40vw"
              className="object-contain"
            />
          </motion.div>
        </motion.div>
      ))}

      <motion.div
        className="absolute left-[7%] z-20 w-[44%] max-w-xs rounded-2xl border border-white/90 bg-white/80 p-3 shadow-[0_20px_48px_-24px_rgb(15_23_42/0.35),inset_0_1px_0_rgb(255_255_255/0.9)] backdrop-blur-xl sm:p-4"
        style={{ bottom: "22%" }}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.36, ease: "easeOut" }}
      >
        <ul className="space-y-2.5">
          {benefits.map((benefit) => (
            <li
              key={benefit}
              className="flex items-start gap-2 text-[10px] leading-snug font-medium text-brand-ink sm:text-xs"
            >
              <Check
                className="mt-0.5 size-3.5 shrink-0"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </motion.div>
    </aside>
  )
}
