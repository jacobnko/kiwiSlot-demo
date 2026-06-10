import type {
  AuthResponse,
  AuthUser,
  Booking,
  Customer,
  Service,
} from '../types'

// Base URL of the KiwiSlot API. Defaults to the live deployment; override with
// VITE_API_BASE (e.g. http://localhost:3333/api/v1) for local development.
export const API_BASE =
  import.meta.env.VITE_API_BASE ?? 'https://kiwislot.jacobko.app/api/v1'

// Swagger UI lives at /api/docs on the same host (not under the /api/v1 prefix).
export const DOCS_URL = API_BASE.replace(/\/api\/v1\/?$/, '/api/docs')

const TOKEN_KEY = 'kiwi_token'
let token: string | null = localStorage.getItem(TOKEN_KEY)

export function setToken(value: string | null) {
  token = value
  if (value) localStorage.setItem(TOKEN_KEY, value)
  else localStorage.removeItem(TOKEN_KEY)
}

export function getToken() {
  return token
}

// Thrown on any non-2xx response, carrying the HTTP status so the UI can react
// (e.g. show a red "409 conflict" for a double-booking).
export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

interface RequestOptions {
  method?: string
  body?: unknown
  auth?: boolean
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {}
  if (options.body) headers['Content-Type'] = 'application/json'
  if (options.auth !== false && token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  const text = await res.text()
  const data: unknown = text ? JSON.parse(text) : null

  if (!res.ok) {
    const message = extractMessage(data) ?? res.statusText
    throw new ApiError(res.status, message)
  }
  return data as T
}

function extractMessage(data: unknown): string | null {
  if (data && typeof data === 'object' && 'message' in data) {
    const m = (data as { message: unknown }).message
    if (Array.isArray(m)) return m.join(', ')
    if (typeof m === 'string') return m
  }
  return null
}

export const api = {
  register: (body: {
    businessName: string
    email: string
    password: string
    ownerName?: string
  }) => request<AuthResponse>('/auth/register', { method: 'POST', body, auth: false }),

  login: (body: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body, auth: false }),

  me: () => request<AuthUser>('/auth/me'),

  listServices: () => request<Service[]>('/services'),
  createService: (body: { name: string; durationMinutes: number; price: number }) =>
    request<Service>('/services', { method: 'POST', body }),

  listCustomers: () => request<Customer[]>('/customers'),
  createCustomer: (body: { name: string; email?: string; phone?: string }) =>
    request<Customer>('/customers', { method: 'POST', body }),

  listBookings: () => request<Booking[]>('/bookings'),
  createBooking: (body: {
    serviceId: string
    customerId: string
    startTime: string
  }) => request<Booking>('/bookings', { method: 'POST', body }),
  cancelBooking: (id: string) =>
    request<Booking>(`/bookings/${id}/cancel`, { method: 'PATCH' }),
}
