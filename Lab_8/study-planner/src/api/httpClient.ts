const BASE_URL = import.meta.env.VITE_API_URL || 'https://dummyjson.com'

let authToken: string | null = null

export function setHttpClientToken(token: string | null) {
  authToken = token
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number>
  requiresAuth?: boolean
}

export async function httpClient<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, headers, requiresAuth, ...restOptions } = options

  const url = new URL(`${BASE_URL}${endpoint}`)
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, String(value))
    })
  }

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  }

  if (requiresAuth && authToken) {
    requestHeaders['Authorization'] = `Bearer ${authToken}`
  }

  const response = await fetch(url.toString(), {
    headers: requestHeaders,
    ...restOptions,
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)
    throw new Error(errorData?.message || `HTTP Error ${response.status}: ${response.statusText}`)
  }

  return response.json() as Promise<T>
}