"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { Eye, EyeOff } from "lucide-react"
import { useRouter } from "next/navigation"
import { setAuthenticatedSession } from "@/lib/demo-auth"
import { api } from "@/lib/api"
import {
  validateRegistration,
  type RegistrationErrors,
  type RegistrationField,
  type RegistrationValues,
} from "@/lib/registration-validation"

const inputClassName =
  "h-11 w-full rounded-xl border border-brand-slate/90 bg-slate-50/85 px-3 text-sm text-brand-ink shadow-[inset_0_1px_2px_rgb(15_23_42/0.04)] outline-none transition placeholder:text-brand-muted focus:border-brand-accent focus:bg-white focus:ring-4 focus:ring-brand-accent/15"

const labelClassName =
  "block text-xs font-bold tracking-[0.08em] text-brand-ink"

export function RegisterForm() {
  const router = useRouter()
  const [values, setValues] = useState<RegistrationValues>({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  })
  const [errors, setErrors] = useState<RegistrationErrors>({})
  const [touchedFields, setTouchedFields] = useState<
    Partial<Record<RegistrationField, boolean>>
  >({})
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [feedback, setFeedback] = useState<{
    kind: "error" | "status"
    message: string
  } | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  function updateErrors(
    nextValues: RegistrationValues,
    fields: RegistrationField[]
  ) {
    const validationErrors = validateRegistration(nextValues)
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

  function handleFieldBlur(field: RegistrationField) {
    setTouchedFields((current) => ({ ...current, [field]: true }))
    const fields = [field]
    if (
      field === "password" &&
      (touchedFields.confirmPassword || values.confirmPassword)
    ) {
      fields.push("confirmPassword")
    }
    updateErrors(values, fields)
  }

  function updateField(field: RegistrationField, value: string) {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)
    setTouchedFields((current) => ({ ...current, [field]: true }))
    setFeedback(null)
    const fieldsToValidate: RegistrationField[] = hasSubmitted
      ? ["fullName", "email", "phone", "password", "confirmPassword"]
      : [field]
    if (
      field === "password" &&
      !hasSubmitted &&
      (touchedFields.confirmPassword || nextValues.confirmPassword)
    ) {
      fieldsToValidate.push("confirmPassword")
    }
    updateErrors(nextValues, fieldsToValidate)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasSubmitted(true)

    const nextErrors = validateRegistration(values)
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
      }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: values.fullName,
          email: values.email,
          phone: values.phone,
          password: values.password,
        }),
      })
      setAuthenticatedSession(result.token, result.user.email, false, "borrower")
      router.replace("/equipment")
    } catch (error) {
      setFeedback({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to create account. Please try again.",
      })
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        Create your account
      </h1>
      <p className="mt-2 text-sm font-medium text-brand-ink/70">
        Fill in your details to register for equipment borrowing.
      </p>

      <form className="mt-6 space-y-3" noValidate onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <label htmlFor="full-name" className={labelClassName}>
            Full name
          </label>
          <input
            id="full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            value={values.fullName}
            onChange={(event) => updateField("fullName", event.target.value)}
            onBlur={() => handleFieldBlur("fullName")}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "full-name-error" : undefined}
            className={`${inputClassName} ${
              errors.fullName ? "border-red-600 focus:border-red-600" : ""
            }`}
          />
          {errors.fullName && (
            <p id="full-name-error" className="text-xs font-medium text-red-700">
              {errors.fullName}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className={labelClassName}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            required
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            onBlur={() => handleFieldBlur("email")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={`${inputClassName} ${
              errors.email ? "border-red-600 focus:border-red-600" : ""
            }`}
          />
          {errors.email && (
            <p id="email-error" className="text-xs font-medium text-red-700">
              {errors.email}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="phone" className={labelClassName}>
            Phone
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="09XXXXXXXXX or +639XXXXXXXXX"
            required
            value={values.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            onBlur={() => handleFieldBlur("phone")}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            className={`${inputClassName} ${
              errors.phone ? "border-red-600 focus:border-red-600" : ""
            }`}
          />
          {errors.phone && (
            <p id="phone-error" className="text-xs font-medium text-red-700">
              {errors.phone}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="min-w-0 space-y-1.5">
            <label htmlFor="password" className={labelClassName}>
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
                value={values.password}
                onChange={(event) => updateField("password", event.target.value)}
                onBlur={() => handleFieldBlur("password")}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "password-error" : undefined}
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
              <p id="password-error" className="text-xs font-medium text-red-700">
                {errors.password}
              </p>
            )}
          </div>

          <div className="min-w-0 space-y-1.5">
            <label htmlFor="confirm-password" className={labelClassName}>
              Confirm password
            </label>
            <div className="relative">
              <input
                id="confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
                value={values.confirmPassword}
                onChange={(event) =>
                  updateField("confirmPassword", event.target.value)
                }
                onBlur={() => handleFieldBlur("confirmPassword")}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword ? "confirm-password-error" : undefined
                }
                className={`${inputClassName} pr-10 ${
                  errors.confirmPassword
                    ? "border-red-600 focus:border-red-600"
                    : ""
                }`}
              />
              <button
                type="button"
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                aria-pressed={showConfirmPassword}
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center rounded-r-xl text-brand-ink/65 transition hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                {showConfirmPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p
                id="confirm-password-error"
                className="text-xs font-medium text-red-700"
              >
                {errors.confirmPassword}
              </p>
            )}
          </div>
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
          Create Account
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-brand-ink/65">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-brand-ink underline decoration-brand-slate underline-offset-2 transition hover:text-brand-accent"
        >
          Log in
        </Link>
      </p>
    </div>
  )
}
