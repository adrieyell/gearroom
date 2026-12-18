import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Logo } from "@/components/landing/Logo"

type PagePlaceholderProps = {
  title: string
  description: string
}

export function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-brand-blue px-4">
      <Logo />
      <div className="w-full max-w-md rounded-[2rem] border-2 border-brand-slate bg-white p-8 text-center shadow-sm">
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-3 font-medium text-brand-ink/70">{description}</p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-slate px-5 py-2.5 text-sm font-semibold transition duration-200 hover:bg-brand-slate/80 active:scale-95"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to home
        </Link>
      </div>
    </main>
  )
}
