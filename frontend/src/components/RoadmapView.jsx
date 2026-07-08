import { MapPin, Hammer, PartyPopper } from 'lucide-react'

export default function RoadmapView({ roadmap }) {
  return (
    <div className="glass-card animate-fade-in-up rounded-2xl p-5">
      <div className="flex items-center gap-2">
        <MapPin size={17} className="text-violet-300" />
        <h3 className="text-base font-semibold text-white">Learning Roadmap — {roadmap.title}</h3>
      </div>

      {roadmap.steps.length === 0 ? (
        <p className="mt-3 flex items-center gap-2 text-sm text-emerald-300">
          <PartyPopper size={16} />
          No roadmap needed — you already meet all requirements!
        </p>
      ) : (
        <>
          <p className="mt-1 text-xs text-white/40">
            Estimated total time: ~{roadmap.total_estimated_weeks} weeks (assuming 5-8 hrs/week)
          </p>

          <div className="relative mt-5 space-y-4 border-l border-white/10 pl-6">
            {[...roadmap.steps]
              .sort((a, b) => a.order - b.order)
              .map((step) => (
                <div key={step.order} className="relative">
                  <span className="absolute -left-[31px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-2)] text-[10px] font-bold text-white">
                    {step.order}
                  </span>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-sm font-semibold text-white">{step.skill}</h4>
                      <span className="text-xs text-white/40">~{step.estimated_weeks} weeks</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-white/60">{step.learning_focus}</p>
                    <p className="mt-2 flex items-start gap-1.5 text-xs text-white/45">
                      <Hammer size={12} className="mt-0.5 shrink-0" />
                      {step.practice_activity}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </>
      )}
    </div>
  )
}
