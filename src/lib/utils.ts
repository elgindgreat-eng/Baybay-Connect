import type { UploadedFile } from '../data/types'

export const BAYBAY_CENTER: [number, number] = [124.8006, 10.6778]

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ')
}

export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`
}

export function makeRef(prefix: 'APP' | 'RPT' | 'EMG') {
  const n = Math.floor(1000 + Math.random() * 9000)
  const y = new Date().getFullYear()
  return `${prefix}-${y}-${n}`
}

export function formatDate(value: string | Date, opts?: Intl.DateTimeFormatOptions) {
  const d = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleDateString('en-PH', opts ?? { month: 'short', day: 'numeric', year: 'numeric' })
}

export function formatDateTime(value: string | Date) {
  const d = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleString('en-PH', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}

export function timeAgo(value: string) {
  const diff = Date.now() - new Date(value).getTime()
  const mins = Math.round(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days}d ago`
  return formatDate(value, { month: 'short', day: 'numeric' })
}

export function initials(name: string) {
  return name
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function pct(part: number, total: number) {
  if (!total) return 0
  return Math.round((part / total) * 100)
}

export function peso(n: number) {
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(n)
}

export function compactNumber(n: number) {
  return new Intl.NumberFormat('en-PH', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
}

export function greeting(date = new Date()) {
  const h = date.getHours()
  if (h < 12) return 'Maayong Buntag'
  if (h < 18) return 'Maayong Hapon'
  return 'Maayong Gabii'
}

export function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}

export async function toUploadedFiles(files: FileList | File[], max = 4): Promise<UploadedFile[]> {
  const list = Array.from(files).slice(0, max)
  const out: UploadedFile[] = []
  for (const file of list) {
    const item: UploadedFile = { name: file.name, size: file.size, type: file.type }
    if (file.type.startsWith('image/') && file.size <= 1_200_000) {
      try {
        item.dataUrl = await readFileAsDataUrl(file)
      } catch {
        // Keep only metadata when preview cannot be read.
      }
    }
    out.push(item)
  }
  return out
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function downloadBlob(filename: string, content: string, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export function toCsv(rows: Record<string, string | number | undefined>[]) {
  if (!rows.length) return ''
  const headers = Object.keys(rows[0])
  const esc = (value: string | number | undefined) => `"${String(value ?? '').replace(/"/g, '""')}"`
  return [headers.map(esc).join(','), ...rows.map((row) => headers.map((h) => esc(row[h])).join(','))].join('\n')
}

export function weekdaySlots(from = new Date()) {
  const days: { date: string; label: string }[] = []
  const cursor = new Date(from)
  cursor.setDate(cursor.getDate() + 1)
  while (days.length < 7) {
    if (cursor.getDay() !== 0) {
      days.push({
        date: cursor.toISOString().slice(0, 10),
        label: cursor.toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' }),
      })
    }
    cursor.setDate(cursor.getDate() + 1)
  }
  return days
}

export function weatherLabel(code: number) {
  if (code === 0) return { label: 'Clear sky', icon: 'sun' }
  if (code <= 2) return { label: 'Partly cloudy', icon: 'cloud-sun' }
  if (code === 3) return { label: 'Overcast', icon: 'cloud' }
  if (code <= 48) return { label: 'Clear sky', icon: 'cloud' }
  if (code <= 57) return { label: 'Light drizzle', icon: 'rain' }
  if (code <= 67) return { label: 'Rain', icon: 'rain' }
  if (code <= 77) return { label: 'Rain showers', icon: 'rain' }
  if (code <= 82) return { label: 'Showers', icon: 'rain' }
  if (code <= 86) return { label: 'Thunderstorms', icon: 'storm' }
  return { label: 'Stormy', icon: 'storm' }
}

export function initialsColor(seed: string) {
  const colors = ['from-ocean to-aqua', 'from-violet-500 to-fuchsia-500', 'from-amber-400 to-orange-500', 'from-emerald-500 to-teal-400', 'from-rose-500 to-pink-500']
  const sum = seed.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return colors[sum % colors.length]
}
