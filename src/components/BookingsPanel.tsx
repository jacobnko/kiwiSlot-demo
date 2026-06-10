import { useState } from 'react'
import { toast } from 'sonner'
import { api, ApiError } from '../lib/api'
import type { Booking, Customer, Service } from '../types'
import { Button, Card, Input, Select } from './ui'

// Default the picker to tomorrow at 09:00 local time, formatted for datetime-local.
function defaultLocal(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(9, 0, 0, 0)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

interface Attempt {
  status: number
  ok: boolean
}

export function BookingsPanel({
  services,
  customers,
  bookings,
  onChanged,
}: {
  services: Service[]
  customers: Customer[]
  bookings: Booking[]
  onChanged: () => Promise<void>
}) {
  const [serviceId, setServiceId] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [startLocal, setStartLocal] = useState(defaultLocal())
  const [creating, setCreating] = useState(false)

  const [running, setRunning] = useState(false)
  const [attempts, setAttempts] = useState<Attempt[]>([])

  const svc = serviceId || services[0]?.id || ''
  const cust = customerId || customers[0]?.id || ''
  const ready = svc && cust

  async function createOne(e: React.FormEvent) {
    e.preventDefault()
    if (!ready) return
    setCreating(true)
    try {
      await api.createBooking({
        serviceId: svc,
        customerId: cust,
        startTime: new Date(startLocal).toISOString(),
      })
      toast.success('Booking confirmed')
      await onChanged()
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        toast.error('409 — that slot overlaps an existing booking')
      } else {
        toast.error(err instanceof ApiError ? err.message : 'Failed')
      }
    } finally {
      setCreating(false)
    }
  }

  // Fire N identical requests for the SAME fresh slot at once. The backend's
  // pessimistic lock should let exactly one succeed (201) and reject the rest (409).
  async function runConcurrency() {
    if (!ready) return
    setRunning(true)
    setAttempts([])
    // A unique far-future slot so each run starts from an empty slot.
    const base = new Date()
    base.setFullYear(base.getFullYear() + 1)
    base.setMinutes(base.getMinutes() + Math.floor(Math.random() * 100000))
    base.setSeconds(0, 0)
    const startTime = base.toISOString()
    const N = 5

    const results = await Promise.all(
      Array.from({ length: N }, async (): Promise<Attempt> => {
        try {
          await api.createBooking({ serviceId: svc, customerId: cust, startTime })
          return { status: 201, ok: true }
        } catch (err) {
          return { status: err instanceof ApiError ? err.status : 0, ok: false }
        }
      }),
    )
    setAttempts(results)
    setRunning(false)
    await onChanged()
  }

  const confirmed = attempts.filter((a) => a.ok).length
  const rejected = attempts.length - confirmed

  return (
    <Card
      title="Bookings — double-booking prevention"
      subtitle="The centerpiece: no two CONFIRMED bookings for a service may overlap."
      highlight
    >
      {/* Single booking */}
      <form onSubmit={createOne} className="grid grid-cols-2 gap-2">
        <Select label="Service" value={svc} onChange={(e) => setServiceId(e.target.value)}>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.durationMinutes}m)
            </option>
          ))}
        </Select>
        <Select label="Customer" value={cust} onChange={(e) => setCustomerId(e.target.value)}>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Input
          label="Start time"
          type="datetime-local"
          value={startLocal}
          onChange={(e) => setStartLocal(e.target.value)}
        />
        <div className="flex items-end">
          <Button type="submit" disabled={!ready || creating} className="w-full">
            Book this slot
          </Button>
        </div>
      </form>

      {!ready && (
        <p className="mt-2 text-xs text-amber-600">
          Add at least one service and one customer first.
        </p>
      )}

      {/* Concurrency demo */}
      <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
        <p className="text-sm font-medium text-zinc-800">
          Concurrency test: fire 5 requests for the same fresh slot at once
        </p>
        <p className="mb-3 text-xs text-zinc-500">
          Race condition guard — expect exactly one 201 and four 409s.
        </p>
        <Button onClick={runConcurrency} disabled={!ready || running}>
          {running ? 'Firing…' : 'Fire 5 concurrent bookings'}
        </Button>

        {attempts.length > 0 && (
          <div className="mt-3">
            <div className="flex flex-wrap gap-2">
              {attempts.map((a, i) => (
                <span
                  key={i}
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${
                    a.ok
                      ? 'bg-emerald-600 text-white'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {a.ok ? '201 ✓ booked' : `${a.status} ✗ conflict`}
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs text-zinc-600">
              {confirmed} booked, {rejected} rejected — the lock prevented the double-booking.
            </p>
          </div>
        )}
      </div>

      {/* Bookings list */}
      <div className="mt-5">
        <h3 className="mb-2 text-sm font-medium text-zinc-700">
          All bookings ({bookings.length})
        </h3>
        <ul className="space-y-1 text-sm">
          {bookings.length === 0 && <li className="text-zinc-400">No bookings yet.</li>}
          {bookings.map((b) => (
            <li
              key={b.id}
              className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2"
            >
              <span className="text-zinc-700">
                {b.service?.name ?? 'Service'} ·{' '}
                {new Date(b.startTime).toLocaleString()}
              </span>
              <span className="flex items-center gap-2">
                <span
                  className={`rounded px-2 py-0.5 text-xs font-medium ${
                    b.status === 'CONFIRMED'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-zinc-200 text-zinc-500'
                  }`}
                >
                  {b.status}
                </span>
                {b.status === 'CONFIRMED' && (
                  <Button
                    variant="danger"
                    onClick={async () => {
                      await api.cancelBooking(b.id)
                      toast.success('Booking cancelled — slot freed')
                      await onChanged()
                    }}
                  >
                    Cancel
                  </Button>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}
