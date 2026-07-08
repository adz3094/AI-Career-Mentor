import { CheckCircle2, BookOpen } from 'lucide-react'
import MatchBar from './MatchBar'
import SkillChips from './SkillChips'
import GeminiAction from './GeminiAction'
import { explainSkillGap } from '../api/client'

export default function SkillGapPanel({ gap, skills }) {
  return (
    <div className="glass-card animate-fade-in-up rounded-2xl p-5">
      <h3 className="text-base font-semibold text-white">Skill Gap — {gap.title}</h3>
      <p className="text-xs text-white/45">{gap.category}</p>

      <div className="mt-4">
        <MatchBar percentage={gap.match_percentage} label="Requirements met" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-emerald-300/80">
            <CheckCircle2 size={13} />
            Skills you have
          </p>
          {gap.matched_skills.length > 0 ? (
            <SkillChips skills={gap.matched_skills} tone="matched" />
          ) : (
            <p className="text-sm text-white/30">None yet</p>
          )}
        </div>
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-fuchsia-300/80">
            <BookOpen size={13} />
            Skills to learn
          </p>
          {gap.missing_skills.length > 0 ? (
            <SkillChips skills={gap.missing_skills} tone="missing" />
          ) : (
            <p className="text-sm text-white/30">You meet all requirements! 🎉</p>
          )}
        </div>
      </div>

      <GeminiAction
        label="Get learning advice"
        loadingLabel="Asking Gemini..."
        onRun={async () => {
          const res = await explainSkillGap(skills, gap.career_id)
          return res.explanation
        }}
      />
    </div>
  )
}
