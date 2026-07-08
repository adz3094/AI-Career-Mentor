import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import Button from '../components/Button'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import RecommendationList from '../components/RecommendationList'
import { getRecommendations } from '../api/client'

export default function ManualInputTab({ onRecommendations }) {
  const [input, setInput] = useState('')
  const [skills, setSkills] = useState([])
  const [recommendations, setRecommendations] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const parsed = input
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    if (parsed.length === 0) {
      setError('Please enter at least one skill.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await getRecommendations(parsed)
      setSkills(parsed)
      setRecommendations(data)
      onRecommendations(parsed, data.recommendations)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-5">
        <label className="mb-2 block text-sm font-medium text-white/70">
          Enter your skills (comma-separated)
        </label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. python, sql, machine learning, communication"
          rows={3}
          className="w-full resize-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]/30"
        />
        <div className="mt-4 flex items-center gap-3">
          <Button type="submit" disabled={loading}>
            <Sparkles size={15} />
            Get Recommendations
          </Button>
          {loading && <Spinner label="Analyzing your skills..." />}
        </div>
        {error && (
          <div className="mt-3">
            <ErrorBanner message={error} />
          </div>
        )}
      </form>

      {recommendations && <RecommendationList recommendations={recommendations.recommendations} skills={skills} />}
    </div>
  )
}
