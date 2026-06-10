import { useState } from 'react'
import { toast } from 'sonner'
import { api, ApiError } from '../lib/api'
import type { Service } from '../types'
import { Button, Card, Input } from './ui'

export function ServicesPanel({
  services,
  onChanged,
}: {
  services: Service[]
  onChanged: () => Promise<void>
}) {
  const [name, setName] = useState('Haircut')
  const [durationMinutes, setDuration] = useState(30)
  const [price, setPrice] = useState(25)
  const [loading, setLoading] = useState(false)

  async function create(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.createService({ name, durationMinutes, price })
      toast.success(`Service "${name}" created`)
      await onChanged()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card title="Services" subtitle="OWNER-only. Tenant-scoped.">
      <form onSubmit={create} className="mb-4 grid grid-cols-2 gap-2">
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <Input
          label="Duration (min)"
          type="number"
          min={1}
          value={durationMinutes}
          onChange={(e) => setDuration(Number(e.target.value))}
          required
        />
        <Input
          label="Price"
          type="number"
          min={0}
          step="0.01"
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
          required
        />
        <div className="flex items-end">
          <Button type="submit" disabled={loading} className="w-full">
            Add service
          </Button>
        </div>
      </form>
      <ul className="space-y-1 text-sm">
        {services.length === 0 && <li className="text-zinc-400">No services yet.</li>}
        {services.map((s) => (
          <li key={s.id} className="flex justify-between rounded-lg bg-zinc-50 px-3 py-2">
            <span className="font-medium text-zinc-800">{s.name}</span>
            <span className="text-zinc-500">
              {s.durationMinutes} min · ${s.price}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
