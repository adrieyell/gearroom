export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"

export type ApiError = Error & { status?: number }

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token =
    typeof window !== "undefined" ? window.localStorage.getItem("auth-token") : null
  const headers = new Headers(options.headers)

  if (token) headers.set("Authorization", `Bearer ${token}`)
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  })
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(
      typeof data.message === "string" ? data.message : "Request failed"
    ) as ApiError
    error.status = response.status
    throw error
  }

  return data as T
}
