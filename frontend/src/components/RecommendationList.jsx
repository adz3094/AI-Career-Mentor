import RecommendationCard from './RecommendationCard'

export default function RecommendationList({ recommendations, skills }) {
  if (!recommendations || recommendations.length === 0) {
    return <p className="text-sm text-white/40">No recommendations found.</p>
  }

  return (
    <div className="mt-2">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-white/50">
        Top career matches
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {recommendations.map((rec, i) => (
          <RecommendationCard key={rec.career_id} recommendation={rec} skills={skills} index={i} />
        ))}
      </div>
    </div>
  )
}
