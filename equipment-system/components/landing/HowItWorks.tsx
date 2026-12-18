"use client"

import { useState } from "react"
import { motion, type Variants } from "motion/react"
import { CalendarCheck, PackageCheck, UserRound } from "lucide-react"
import { cn } from "@/lib/utils"

const steps = [
  {
    number: "01",
    title: "Create an account",
    description:
      "Register with your institutional account details to access the equipment borrowing system.",
    icon: UserRound,
  },
  {
    number: "02",
    title: "Request gear",
    description:
      "Browse available cameras, lenses, and accessories, select your shoot dates, and submit a borrowing request.",
    icon: CalendarCheck,
  },
  {
    number: "03",
    title: "Pick up and return",
    description:
      "Collect your approved equipment at the designated desk and return it on time.",
    icon: PackageCheck,
  },
]

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15 } },
}

const card: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
}

export function HowItWorks() {
  const [active, setActive] = useState(0)

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="relative z-10 -mt-40 px-4 pb-20 sm:px-6 lg:-mt-52 lg:px-8"
    >
      <motion.div
        className="relative mx-auto max-w-6xl rounded-[2rem] border border-brand-slate/80 bg-white/70 px-6 py-12 shadow-[0_24px_80px_-32px_rgb(15_23_42/0.22),inset_0_1px_0_rgb(255_255_255/0.9)] backdrop-blur-2xl sm:px-10 lg:py-16"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="text-center">
          <h2
            id="how-it-works-title"
            className="font-display text-4xl font-semibold tracking-tighter sm:text-5xl"
          >
            How it works
          </h2>
          <p className="mt-3 text-lg font-medium text-brand-ink/70">
            Three quick steps from reservation to shoot day.
          </p>
        </div>

        {/* Step switcher pill */}
        <div
          role="group"
          aria-label="Highlight a step"
          className="mx-auto mt-10 flex max-w-4xl rounded-full border border-brand-slate/70 bg-white/45 p-1.5 shadow-inner backdrop-blur-xl"
        >
          {steps.map((step, index) => (
            <button
              key={step.number}
              type="button"
              onClick={() => setActive(index)}
              aria-pressed={active === index}
              className={cn(
                "relative flex-1 rounded-full px-2 py-2.5 text-sm font-medium transition-colors md:px-4 md:text-base",
                active === index
                  ? "text-brand-ink"
                  : "text-brand-ink/60 hover:text-brand-ink"
              )}
            >
              {active === index && (
                <motion.span
                  layoutId="step-pill"
                  className="absolute inset-0 rounded-full border border-brand-slate/70 bg-white/75 shadow-sm backdrop-blur-xl"
                  transition={{ type: "spring", stiffness: 400, damping: 35 }}
                />
              )}
              <span className="relative">
                <span className="md:hidden">{step.number}</span>
                <span className="hidden md:inline">
                  {step.number}. {step.title}
                </span>
              </span>
            </button>
          ))}
        </div>

        {/* Step cards */}
        <motion.ol
          className="mt-8 grid gap-6 md:grid-cols-3"
          variants={list}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
        >
          {steps.map((step, index) => {
            const Icon = step.icon
            const isActive = active === index

            return (
              <motion.li
                key={step.number}
                variants={card}
                whileHover={{ y: -6 }}
                className={cn(
                  "group rounded-3xl border border-brand-slate/70 p-6 shadow-[inset_0_1px_0_rgb(255_255_255/0.8)] backdrop-blur-xl transition duration-300 hover:shadow-lg",
                  isActive ? "bg-brand-blue/65" : "bg-white/55"
                )}
              >
                <div className="flex items-start justify-between">
                  <span className="rounded-xl border border-brand-slate/60 bg-white/65 px-3 py-1 font-display text-xl shadow-sm">
                    {step.number}
                  </span>
                  <span
                    className={cn(
                      "rounded-xl p-2.5 transition-all duration-300 group-hover:scale-110",
                      isActive ? "bg-white/75" : "bg-brand-blue/65"
                    )}
                  >
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                </div>

                <h3 className="mt-6 font-display text-xl">{step.title}</h3>
                <p className="mt-2 leading-relaxed font-medium text-brand-ink/70">
                  {step.description}
                </p>
              </motion.li>
            )
          })}
        </motion.ol>
      </motion.div>
    </section>
  )
}
