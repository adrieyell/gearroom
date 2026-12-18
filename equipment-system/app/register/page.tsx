import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { RegisterForm } from "@/components/auth/RegisterForm"
import { RegisterGallery } from "@/components/auth/RegisterGallery"

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-white text-brand-ink md:grid md:grid-cols-2">
      <section className="flex min-h-screen items-center px-6 py-8 sm:px-10 lg:px-12 xl:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-9 flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-brand-slate/70 bg-white/70 px-4 py-2.5 text-sm font-semibold text-brand-ink shadow-sm backdrop-blur-md transition hover:bg-brand-blue/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
              Back
            </Link>
          </div>
          <RegisterForm />
        </div>
      </section>

      <RegisterGallery />
    </main>
  )
}
