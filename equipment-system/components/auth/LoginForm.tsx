"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"
import { setAuthenticatedSession } from "@/lib/demo-auth"
import { api } from "@/lib/api"
import {
  validateLogin,
  type LoginErrors,
  type LoginField,
  type LoginValues,
} from "@/lib/login-validation"

const inputClassName =
  "h-11 w-full rounded-xl border border-brand-slate/90 bg-slate-50/85 px-3 text-sm text-brand-ink shadow-[inset_0_1px_2px_rgb(15_23_42/0.04)] outline-none transition placeholder:text-brand-muted focus:border-brand-accent focus:bg-white focus:ring-4 focus:ring-brand-accent/15"

const labelClassName =
  "block text-xs font-bold tracking-[0.08em] text-brand-ink"

export function LoginForm() {
  const router = useRouter()
  const [values, setValues] = useState<LoginValues>({ email: "", password: "" })
  const [errors, setErrors] = useState<LoginErrors>({})
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [feedback, setFeedback] = useState<{
    kind: "error" | "status"
    message: string
  } | null>(null)

  function updateErrors(nextValues: LoginValues, fields: LoginField[]) {
    const validationErrors = validateLogin(nextValues)
    setErrors((current) => {
      const nextErrors = { ...current }
      for (const field of fields) {
        if (validationErrors[field]) {
          nextErrors[field] = validationErrors[field]
        } else {
          delete nextErrors[field]
        }
      }
      return nextErrors
    })
  }

  function updateField(field: LoginField, value: string) {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)
    setFeedback(null)
    updateErrors(nextValues, hasSubmitted ? ["email", "password"] : [field])
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasSubmitted(true)

    const nextErrors = validateLogin(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setFeedback({
        kind: "error",
        message: "Please correct the highlighted fields.",
      })
      return
    }

    try {
      const result = await api<{
        token: string
        user: { name: string; email: string; role: "borrower" | "staff" | "admin" }
      }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: values.email, password: values.password }),
      })
      setAuthenticatedSession(result.token, result.user.email, rememberMe, result.user.role)
      if (result.user.role === "admin") router.replace("/admin")
      else if (result.user.role === "staff") router.replace("/staff")
      else router.replace("/equipment")
    } catch (error) {
      setFeedback({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to log in. Please try again.",
      })
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        Log in to your account
      </h1>
      <p className="mt-2 text-sm font-medium text-brand-ink/70">
        Enter your credentials to access your account.
      </p>

      <form className="mt-6 space-y-4" noValidate onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <label htmlFor="login-email" className={labelClassName}>
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            required
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            onBlur={() => updateErrors(values, ["email"])}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            className={`${inputClassName} ${
              errors.email ? "border-red-600 focus:border-red-600" : ""
            }`}
          />
          {errors.email && (
            <p
              id="login-email-error"
              className="text-xs font-medium text-red-700"
            >
              {errors.email}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="login-password" className={labelClassName}>
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={values.password}
              onChange={(event) => updateField("password", event.target.value)}
              onBlur={() => updateErrors(values, ["password"])}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "login-password-error" : undefined
              }
              className={`${inputClassName} pr-10 ${
                errors.password ? "border-red-600 focus:border-red-600" : ""
              }`}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center rounded-r-xl text-brand-ink/65 transition hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password && (
            <p
              id="login-password-error"
              className="text-xs font-medium text-red-700"
            >
              {errors.password}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <label className="inline-flex items-center gap-2 text-brand-ink/70">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="size-4 rounded border-brand-slate accent-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            />
            Remember me
          </label>
          <button
            type="button"
            onClick={() =>
              setFeedback({
                kind: "status",
                message:
                  "Password reset is not connected yet. Please contact your equipment system administrator.",
              })
            }
            className="font-medium text-brand-ink/70 underline-offset-2 transition hover:text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            Forgot Password?
          </button>
        </div>

        {feedback && (
          <p
            role={feedback.kind === "error" ? "alert" : "status"}
            className={`text-xs font-medium ${
              feedback.kind === "error"
                ? "text-red-700"
                : "text-brand-ink/75"
            }`}
          >
            {feedback.message}
          </p>
        )}

        <button
          type="submit"
          className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-xl border border-white/70 bg-brand-amber px-5 text-sm font-semibold text-brand-ink shadow-[0_8px_20px_-10px_rgb(255_138_0/0.8),inset_0_1px_0_rgb(255_255_255/0.55)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_12px_24px_-10px_rgb(255_138_0/0.85)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent active:translate-y-0 active:scale-[0.99]"
        >
          Log in
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-brand-ink/65">
        Don’t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-brand-ink underline decoration-brand-slate underline-offset-2 transition hover:text-brand-accent"
        >
          Create account
        </Link>
      </p>
    </div>
  )
}
