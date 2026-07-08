import { PenLine, FileUp, Target } from 'lucide-react'

const TABS = [
  { id: 'manual', label: 'Manual Input', icon: PenLine },
  { id: 'resume', label: 'Upload Resume', icon: FileUp },
  { id: 'gap', label: 'Skill Gap', icon: Target },
]

export default function TabNav({ active, onChange }) {
  return (
    <div className="inline-flex gap-1 rounded-2xl border border-white/10 bg-white/[0.03] p-1">
      {TABS.map(({ id, label, icon: Icon }) => {
        const isActive = id === active
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
              isActive
                ? 'bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-2)] text-white shadow-md shadow-[var(--color-accent)]/20'
                : 'text-white/50 hover:bg-white/5 hover:text-white/80'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        )
      })}
    </div>
  )
}
