"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, type Variants } from "motion/react"
import { ArrowRight, Camera } from "lucide-react"
import { HeroBackground } from "./HeroBackground"
import { cn } from "@/lib/utils"

const equipment = [
  {
    src: "/images/lighting.jpg",
    alt: "Two studio lights on stands",
    rotate: -6,
    className:
      "aspect-square lg:aspect-[3/4] lg:absolute lg:left-[6%] lg:top-[10%] lg:w-[18%]",
    floatDuration: 6,
  },
  {
    src: "/images/camera.jpg",
    alt: "Mirrorless camera with lens",
    rotate: 5,
    className: "aspect-square lg:absolute lg:right-[12%] lg:top-[4%] lg:w-[18%]",
    floatDuration: 7,
  },
  {
    src: "/images/lenses.jpg",
    alt: "Collection of camera lenses",
    rotate: 4,
    className:
      "aspect-square lg:aspect-[4/3] lg:absolute lg:bottom-[3%] lg:left-[16%] lg:w-[21%]",
    floatDuration: 8,
  },
  {
    src: "/images/tripod.jpg",
    alt: "Camera on a tripod",
    rotate: -5,
    className:
      "aspect-square lg:aspect-[3/4] lg:absolute lg:bottom-[6%] lg:right-[8%] lg:w-[17%]",
    floatDuration: 6.5,
  },
]

const textContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
}

const textItem: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
}

export function Hero() {
  return (
    // pb-40 / lg:pb-52 = extra blue that sits BEHIND the How it works card.
    // HowItWorks pulls itself up by the same amount (-mt-40 / lg:-mt-52).
    <section
      className="relative overflow-hidden bg-brand-blue pb-40 lg:pb-52"
      aria-labelledby="hero-title"
    >
      <HeroBackground />

      <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-8 lg:pb-24">
        {/* Headline, description, CTA */}
        <motion.div
          className="relative z-10 mx-auto flex max-w-2xl flex-col items-center text-center lg:min-h-[640px] lg:justify-center"
          variants={textContainer}
          initial="hidden"
          animate="show"
        >
          <motion.h1
            id="hero-title"
            variants={textItem}
            className="font-display text-4xl leading-[1.05] font-semibold tracking-tighter min-[400px]:text-5xl sm:text-6xl xl:text-7xl"
          >
            <span className="block">Gear up for</span>
            <span className="block">
              your{" "}
              <span className="text-brand-accent underline decoration-4 underline-offset-8">
                next shot.
              </span>
            </span>
          </motion.h1>

          <motion.p
            variants={textItem}
            className="mt-6 max-w-md text-lg font-medium text-brand-ink/70"
          >
            A smart and secure equipment borrowing system for photographers,
            creators, and teams.
          </motion.p>

          <motion.div variants={textItem} className="mt-8">
            <Link
              href="/login"
              className="group inline-flex items-center gap-3 rounded-full border border-white/70 bg-brand-amber/90 py-2 pr-2 pl-6 text-base font-medium text-brand-ink shadow-[0_10px_28px_-8px_rgb(255_138_0/0.55),inset_0_1px_0_rgb(255_255_255/0.55)] backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:bg-brand-amber hover:shadow-[0_16px_34px_-8px_rgb(255_138_0/0.7),inset_0_1px_0_rgb(255_255_255/0.65)] active:translate-y-0 active:scale-[0.97]"
            >
              <Camera className="size-5" aria-hidden="true" />
              Browse Equipment
              <span className="flex size-11 items-center justify-center rounded-full border border-white/30 bg-brand-ink text-white shadow-inner">
                <ArrowRight
                  className="size-5 transition-transform duration-300 group-hover:-rotate-45"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </motion.div>
        </motion.div>

        <div className="mt-12 grid grid-cols-2 gap-5 md:grid-cols-4 lg:mt-0 lg:contents">
          {equipment.map((item, index) => (
            <motion.div
              key={item.src}
              className={cn("relative z-10", item.className)}
              style={{ perspective: 700 }}
              initial={{ opacity: 0, y: 24, scale: 0.96, rotate: 0 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                rotate: item.rotate,
                transition: {
                  duration: 0.6,
                  ease: "easeOut",
                  delay: 0.4 + index * 0.12,
                },
              }}
              whileHover={{
                rotate: 0,
                scale: 1.03,
                transition: { duration: 0.25 },
              }}
            >
              <motion.div
                className="relative z-10 h-full w-full overflow-hidden rounded-3xl border border-white/95 bg-white/40 shadow-[0_24px_56px_-28px_rgb(15_23_42/0.55),inset_0_1px_0_rgb(255_255_255/0.9)] backdrop-blur-xl"
                style={{ transformStyle: "preserve-3d" }}
                animate={{
                  y: [0, -6, 0],
                  rotateX: 8,
                  rotateY: index % 2 === 0 ? -13 : 13,
                }}
                whileHover={{
                  rotateX: 0,
                  rotateY: 0,
                  transition: { duration: 0.3, ease: "easeOut" },
                }}
                transition={{
                  y: {
                    duration: item.floatDuration,
                    repeat: Infinity,
                    ease: "easeInOut",
                  },
                  rotateX: { duration: 0.6, ease: "easeOut" },
                  rotateY: { duration: 0.6, ease: "easeOut" },
                }}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  loading="eager"
                  sizes="(min-width: 1024px) 20vw, (min-width: 768px) 25vw, 50vw"
                  className="scale-[1.25] object-cover"
                />
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
