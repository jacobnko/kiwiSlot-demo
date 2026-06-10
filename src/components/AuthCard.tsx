import { useState } from 'react'
import { toast } from 'sonner'
import { api, ApiError } from '../lib/api'
import type { AuthResponse } from '../types'
import { Button, Card, Input } from './ui'

export function AuthCard({ onAuth }: { onAuth: (res: AuthResponse) => void }) {
  const [mode, setMode] = useState<'register' | 'login'>('register')
  const [businessName, setBusinessName] = useState('Kiwi Cafe')
  // A unique email each load so repeated demo runs don't collide.
  const [email, setEmail] = useState(`owner_${Date.now()}@demo.test`)
  const [password, setPassword] = useState('supersecret')
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res =
        mode === 'register'
          ? await api.register({ businessName, email, password, ownerName: 'Demo Owner' })
          : await api.login({ email, password })
      toast.success(mode === 'register' ? 'Business registered' : 'Logged in')
      onAuth(res)
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Something went wrong'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card
      title={mode === 'register' ? 'Register a business' : 'Log in'}
      subtitle="Creates a tenant + OWNER, then returns a JWT used for every request below."
    >
      <form onSubmit={submit} className="space-y-3">
        {mode === 'register' && (
          <Input
            label="Business name"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            required
          />
        )}
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? '...' : mode === 'register' ? 'Register' : 'Log in'}
        </Button>
      </form>
      <button
        onClick={() => setMode(mode === 'register' ? 'login' : 'register')}
        className="mt-3 text-sm text-emerald-700 hover:underline"
      >
        {mode === 'register'
          ? 'Already have a business? Log in'
          : 'Need an account? Register'}
      </button>
    </Card>
  )
}
