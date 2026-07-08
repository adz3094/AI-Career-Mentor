import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import Spinner from './Spinner'
import ErrorBanner from './ErrorBanner'

export default function GeminiAction({ label, loadingLabel, onRun }) {
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleClick = async () => {
    setLoading(true)
    setError(null)
    try {
      const text = await onRun()
      setResult(text)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-3">
      {loading ? (
        <Spinner label={loadingLabel} />
      ) : (
        <button
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-accent)]/30 bg-[var(--color-accent)]/10 px-3 py-1.5 text-xs font-medium text-violet-200 transition hover:bg-[var(--color-accent)]/20"
        >
          <Sparkles size={14} />
          {label}
        </button>
      )}

      {error && (
        <div className="mt-2">
          <ErrorBanner message={error} />
        </div>
      )}

      {result && !loading && (
        <div className="mt-3 animate-fade-in-up rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm leading-relaxed text-white/80">
          {result}
        </div>
      )}
    </div>
  )
}
