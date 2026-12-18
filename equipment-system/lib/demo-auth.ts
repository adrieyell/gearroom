const demoEmailKey = "photography-equipment-demo-email"
const demoSessionChangeEvent = "photography-equipment-demo-session-change"
const demoTokenKey = "auth-token"
const demoRoleKey = "auth-role"

export type DemoUser = {
  email: string
  name: string
  role: "borrower" | "staff" | "admin"
}

function getDemoEmail() {
  return (
    sessionStorage.getItem(demoEmailKey) ?? localStorage.getItem(demoEmailKey)
  )
}

export function subscribeToDemoSession(onChange: () => void) {
  window.addEventListener(demoSessionChangeEvent, onChange)
  window.addEventListener("storage", onChange)

  return () => {
    window.removeEventListener(demoSessionChangeEvent, onChange)
    window.removeEventListener("storage", onChange)
  }
}

export function getDemoSessionSnapshot() {
  return getDemoEmail()
}

export function startDemoSession(email: string, rememberMe: boolean) {
  const activeStorage = rememberMe ? localStorage : sessionStorage
  const inactiveStorage = rememberMe ? sessionStorage : localStorage

  inactiveStorage.removeItem(demoEmailKey)
  activeStorage.setItem(demoEmailKey, email.trim().toLowerCase())
  window.dispatchEvent(new Event(demoSessionChangeEvent))
}

export function setAuthenticatedSession(
  token: string,
  email: string,
  rememberMe: boolean,
  role: DemoUser["role"] = "borrower"
) {
  window.localStorage.setItem(demoTokenKey, token)
  window.localStorage.setItem(demoRoleKey, role)
  startDemoSession(email, rememberMe)
}

export function getDemoUser(email = getDemoEmail()): DemoUser | null {
  if (!email) return null
  const storedRole = window.localStorage.getItem(demoRoleKey)
  const role =
    storedRole === "staff" || storedRole === "admin" || storedRole === "borrower"
      ? storedRole
      : "borrower"

  const name = email
    .split("@")[0]
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .trim()

  return { email, name: name || "User", role }
}

export function endDemoSession() {
  sessionStorage.removeItem(demoEmailKey)
  localStorage.removeItem(demoEmailKey)
  localStorage.removeItem(demoTokenKey)
  localStorage.removeItem(demoRoleKey)
  window.dispatchEvent(new Event(demoSessionChangeEvent))
}
