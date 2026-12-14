import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1'
const ACCESS_KEY = 'meetly.accessToken'
const REFRESH_KEY = 'meetly.refreshToken'

type RetriableConfig = InternalAxiosRequestConfig & {
  _retryCount?: number
  _authRetried?: boolean
}

export const api = axios.create({ baseURL, headers: { 'Content-Type': 'application/json' } })
const refreshClient = axios.create({ baseURL, headers: { 'Content-Type': 'application/json' } })

export const tokenStore = {
  access: () => localStorage.getItem(ACCESS_KEY),
  refresh: () => localStorage.getItem(REFRESH_KEY),
  save: (accessToken: string, refreshToken?: string) => {
    localStorage.setItem(ACCESS_KEY, accessToken)
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken)
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
  },
}

api.interceptors.request.use((config) => {
  const token = tokenStore.access()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshInFlight: Promise<string> | null = null

function refreshAccessToken(): Promise<string> {
  if (!refreshInFlight) {
    const refreshToken = tokenStore.refresh()
    if (!refreshToken) return Promise.reject(new Error('No refresh token available'))

    refreshInFlight = refreshClient
      .post<{ access_token: string }>('/auth/refresh-token', { refresh_token: refreshToken })
      .then(({ data }) => {
        tokenStore.save(data.access_token)
        return data.access_token
      })
      .finally(() => {
        refreshInFlight = null
      })
  }
  return refreshInFlight
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined
    if (!config) return Promise.reject(error)
    const url = config.url ?? ''

    if (error.response?.status === 401 && !config._authRetried && !url.includes('/auth/')) {
      config._authRetried = true
      try {
        const accessToken = await refreshAccessToken()
        config.headers.Authorization = `Bearer ${accessToken}`
        return api(config)
      } catch (refreshError) {
        tokenStore.clear()
        window.dispatchEvent(new Event('meetly:session-expired'))
        return Promise.reject(refreshError)
      }
    }

    const retryable = !error.response || error.response.status >= 500
    const retryCount = config._retryCount ?? 0
    if (retryable && retryCount < 2) {
      config._retryCount = retryCount + 1
      await new Promise((resolve) => window.setTimeout(resolve, 300 * (retryCount + 1)))
      return api(config)
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.') {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    const data = error.response?.data as { message?: string; error?: string } | string | undefined
    if (typeof data === 'string' && data) return data
    if (data && typeof data === 'object') return data.message || data.error || fallback
    return error.message || fallback
  }
  return error instanceof Error ? error.message : fallback
}
