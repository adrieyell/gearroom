import { validateEmailAddress } from "@/lib/email-validation"

export type RegistrationValues = {
  fullName: string
  email: string
  phone: string
  password: string
  confirmPassword: string
}

export type RegistrationField = keyof RegistrationValues
export type RegistrationErrors = Partial<Record<RegistrationField, string>>

export function validateRegistration(
  values: RegistrationValues
): RegistrationErrors {
  const errors: RegistrationErrors = {}

  const fullName = values.fullName.trim()
  if (!fullName) {
    errors.fullName = "Enter your full name."
  } else if (fullName.length < 2) {
    errors.fullName = "Your name must be at least 2 characters."
  }

  const emailError = validateEmailAddress(values.email)
  if (emailError) errors.email = emailError

  const phone = values.phone.trim()
  if (!phone) {
    errors.phone = "Enter your phone number."
  } else {
    const normalizedPhone = phone.replace(/[\s().-]/g, "")
    if (
      !/^\+?\d+$/.test(normalizedPhone) ||
      !/^(?:09\d{9}|\+?639\d{9})$/.test(normalizedPhone)
    ) {
      errors.phone =
        "Enter a valid Philippine mobile number (09XXXXXXXXX or +639XXXXXXXXX)."
    }
  }

  if (values.password.length < 8) {
    errors.password = "Use at least 8 characters."
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Confirm your password."
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = "Passwords must match."
  }

  return errors
}
