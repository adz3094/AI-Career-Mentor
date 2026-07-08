export default function SkillChips({ skills, tone = 'neutral' }) {
  if (!skills || skills.length === 0) return null

  const toneClasses = {
    neutral: 'bg-white/5 border-white/10 text-white/70',
    matched: 'bg-emerald-400/10 border-emerald-400/30 text-emerald-300',
    missing: 'bg-fuchsia-400/10 border-fuchsia-400/30 text-fuchsia-300',
  }

  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((skill) => (
        <span
          key={skill}
          className={`px-2.5 py-1 rounded-full border text-xs font-medium ${toneClasses[tone]}`}
        >
          {skill}
        </span>
      ))}
    </div>
  )
}
