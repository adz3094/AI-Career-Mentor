export default function MatchBar({ percentage, label }) {
  const clamped = Math.min(Math.max(percentage, 0), 100)
  return (
    <div>
      {label && (
        <div className="mb-1.5 flex items-baseline justify-between text-xs text-white/50">
          <span>{label}</span>
          <span className="font-semibold text-white/80">{percentage}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-2)] transition-all duration-700 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}
