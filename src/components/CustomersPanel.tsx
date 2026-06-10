import { useState } from 'react'
import { toast } from 'sonner'
import { api, ApiError } from '../lib/api'
import type { Customer } from '../types'
import { Button, Card, Input } from './ui'

export function CustomersPanel({
  customers,
  onChanged,
}: {
  customers: Customer[]
  onChanged: () => Promise<void>
}) {
  const [name, setName] = useState('Jane Doe')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  async function create(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.createCustomer({ name, email: email || undefined })
      toast.success(`Customer "${name}" created`)
      await onChanged()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card title="Customers" subtitle="OWNER + STAFF. Tenant-scoped.">
      <form onSubmit={create} className="mb-4 grid grid-cols-2 gap-2">
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <Input
          label="Email (optional)"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div className="col-span-2">
          <Button type="submit" disabled={loading} className="w-full">
            Add customer
          </Button>
        </div>
      </form>
      <ul className="space-y-1 text-sm">
        {customers.length === 0 && <li className="text-zinc-400">No customers yet.</li>}
        {customers.map((c) => (
          <li key={c.id} className="flex justify-between rounded-lg bg-zinc-50 px-3 py-2">
            <span className="font-medium text-zinc-800">{c.name}</span>
            <span className="text-zinc-500">{c.email ?? '—'}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
