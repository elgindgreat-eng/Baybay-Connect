import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs))
}

export function useDocTitle(title: string) {
  const { currentUser } = useApp()
  useEffect(() => {
    document.title = title ? `${title} · Baybay GO` : 'Baybay GO'
  }, [title])
}

export function BrandMark({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <div className={`flex items-center justify-center rounded-2xl bg-gradient-to-br from-ocean to-aqua text-white font-bold ${className}`} style={{ width: size, height: size, fontSize: size * 0.4 }}>
      BG
    </div>
  )
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  )
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="card p-8 text-center">
      <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
      {description && <p className="mt-2 text-sm text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function StatCard({ label, value, icon, tone = 'ocean' }: { label: string; value: string | number; icon?: React.ReactNode; tone?: 'ocean' | 'aqua' | 'gold' | 'danger' }) {
  const tones = { ocean: 'from-ocean to-ocean-deep', aqua: 'from-aqua to-teal-600', gold: 'from-gold to-amber-500', danger: 'from-danger to-rose-600' }
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-ink">{value}</p>
        </div>
        {icon && <div className={`grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br ${tones[tone]} text-white`}>{icon}</div>}
      </div>
    </div>
  )
}
