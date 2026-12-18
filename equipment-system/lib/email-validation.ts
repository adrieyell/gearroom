const emailPattern =
  /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,}$/i

export function validateEmailAddress(value: string): string | undefined {
  const email = value.trim()
  if (!email) {
    return "Enter your email address."
  }

  const localPart = email.split("@")[0]
  if (
    email.length > 254 ||
    !emailPattern.test(email) ||
    localPart.startsWith(".") ||
    localPart.endsWith(".") ||
    localPart.includes("..")
  ) {
    return "Enter a valid email address."
  }
}
