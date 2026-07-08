import { Briefcase } from 'lucide-react'
import MatchBar from './MatchBar'
import SkillChips from './SkillChips'
import GeminiAction from './GeminiAction'
import { explainRecommendation } from '../api/client'

export default function RecommendationCard({ recommendation, skills, index }) {
  const { career_id, title, category, match_score, required_skills, description } = recommendation

  return (
    <div
      className="glass-card animate-fade-in-up rounded-2xl p-5 shadow-xl shadow-black/20"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent)]/15 text-violet-300">
            <Briefcase size={17} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">{title}</h3>
            <p className="text-xs text-white/45">{category}</p>
          </div>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-white/60">{description}</p>

      <div className="mt-4">
        <MatchBar percentage={match_score} label="Match score" />
      </div>

      <div className="mt-4">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-white/40">
          Key skills
        </p>
        <SkillChips skills={required_skills} />
      </div>

      <GeminiAction
        label="Why this fits"
        loadingLabel="Asking Gemini..."
        onRun={async () => {
          const res = await explainRecommendation(skills, career_id)
          return res.explanation
        }}
      />
    </div>
  )
}
