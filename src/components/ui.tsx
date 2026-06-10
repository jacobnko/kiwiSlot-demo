import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'

export function Card({
  title,
  subtitle,
  highlight,
  children,
}: {
  title: string
  subtitle?: string
  highlight?: boolean
  children: ReactNode
}) {
  return (
    <section
      className={`rounded-2xl border bg-white p-5 shadow-sm ${
        highlight ? 'border-emerald-300 ring-1 ring-emerald-200' : 'border-zinc-200'
      }`}
    >
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-zinc-900">{title}</h2>
        {subtitle && <p className="text-sm text-zinc-500">{subtitle}</p>}
      </div>
      {children}
    </section>
  )
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'danger'
}) {
  const styles = {
    primary: 'bg-emerald-600 text-white hover:bg-emerald-700',
    ghost: 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200',
    danger: 'bg-red-50 text-red-600 hover:bg-red-100',
  }[variant]
  return (
    <button
      className={`inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Input({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1 block text-xs font-medium text-zinc-600">{label}</span>
      )}
      <input
        className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
        {...props}
      />
    </label>
  )
}

export function Select({
  label,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1 block text-xs font-medium text-zinc-600">{label}</span>
      )}
      <select
        className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
        {...props}
      >
        {children}
      </select>
    </label>
  )
}
