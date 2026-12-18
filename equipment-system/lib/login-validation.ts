import { validateEmailAddress } from "@/lib/email-validation"

export type LoginValues = {
  email: string
  password: string
}

export type LoginField = keyof LoginValues
export type LoginErrors = Partial<Record<LoginField, string>>

export function validateLogin(values: LoginValues): LoginErrors {
  const errors: LoginErrors = {}
  const emailError = validateEmailAddress(values.email)

  if (emailError) errors.email = emailError
  if (!values.password) errors.password = "Enter your password."

  return errors
}
