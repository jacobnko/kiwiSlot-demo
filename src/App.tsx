import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { AuthCard } from './components/AuthCard'
import { BookingsPanel } from './components/BookingsPanel'
import { CustomersPanel } from './components/CustomersPanel'
import { ServicesPanel } from './components/ServicesPanel'
import { Button } from './components/ui'
import { api, API_BASE, DOCS_URL, getToken, setToken } from './lib/api'
import type { AuthUser, Booking, Customer, Service } from './types'

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [ready, setReady] = useState(false)
  const [services, setServices] = useState<Service[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])

  const reload = useCallback(async () => {
    const [s, c, b] = await Promise.all([
      api.listServices(),
      api.listCustomers(),
      api.listBookings(),
    ])
    setServices(s)
    setCustomers(c)
    setBookings(b)
  }, [])

  // Restore a session from a stored token on first load.
  useEffect(() => {
    async function restore() {
      if (getToken()) {
        try {
          const me = await api.me()
          setUser(me)
          await reload()
        } catch {
          setToken(null)
        }
      }
      setReady(true)
    }
    void restore()
  }, [reload])

  function logout() {
    setToken(null)
    setUser(null)
    setServices([])
    setCustomers([])
    setBookings([])
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-xl font-bold">
              🥝 KiwiSlot <span className="text-emerald-600">— Live API Demo</span>
            </h1>
            <p className="text-xs text-zinc-400">{API_BASE}</p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <a
              href={DOCS_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-2 font-medium text-white transition hover:bg-zinc-700"
            >
              API Docs <span aria-hidden>↗</span>
            </a>
            {user && (
              <>
                <span className="hidden text-zinc-500 sm:inline">
                  {user.email} · <span className="font-medium">{user.role}</span>
                </span>
                <Button variant="ghost" onClick={logout}>
                  Log out
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {!ready ? (
          <p className="text-zinc-400">Loading…</p>
        ) : !user ? (
          <div className="mx-auto max-w-md">
            <AuthCard
              onAuth={async (res) => {
                setToken(res.accessToken)
                setUser(res.user)
                try {
                  await reload()
                } catch {
                  toast.error('Could not load data')
                }
              }}
            />
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            <ServicesPanel services={services} onChanged={reload} />
            <CustomersPanel customers={customers} onChanged={reload} />
            <div className="lg:col-span-2">
              <BookingsPanel
                services={services}
                customers={customers}
                bookings={bookings}
                onChanged={reload}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
