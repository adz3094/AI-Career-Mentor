import { Loader2 } from 'lucide-react'

export default function Spinner({ label, size = 16 }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-white/60">
      <Loader2 size={size} className="animate-spin-slow" />
      {label}
    </span>
  )
}
