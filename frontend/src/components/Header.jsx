import { Compass } from 'lucide-react'

export default function Header() {
  return (
    <header className="border-b border-white/5">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-6 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-2)] shadow-lg shadow-[var(--color-accent)]/30">
          <Compass size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white">
            AI Career <span className="gradient-text">Mentor</span>
          </h1>
          <p className="text-xs text-white/40">
            AI-powered career recommendations, skill-gap analysis & learning roadmaps
          </p>
        </div>
      </div>
    </header>
  )
}
