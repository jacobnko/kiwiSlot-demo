export type Role = 'OWNER' | 'STAFF'
export type BookingStatus = 'CONFIRMED' | 'CANCELLED'

export interface AuthUser {
  id: string
  email: string
  name: string | null
  role: Role
  businessId: string
}

export interface AuthResponse {
  accessToken: string
  user: AuthUser
}

export interface Service {
  id: string
  name: string
  durationMinutes: number
  price: string // Prisma Decimal serializes to a string
}

export interface Customer {
  id: string
  name: string
  email: string | null
  phone: string | null
}

export interface Booking {
  id: string
  startTime: string
  endTime: string
  status: BookingStatus
  serviceId: string
  customerId: string
  service?: { id: string; name: string }
  customer?: { id: string; name: string }
}
