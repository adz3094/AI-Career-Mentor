import { useEffect, useState } from 'react'
import { Info, Target, Map } from 'lucide-react'
import Button from '../components/Button'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import SkillGapPanel from '../components/SkillGapPanel'
import RoadmapView from '../components/RoadmapView'
import { listCareers, analyzeSkillGap, generateRoadmap } from '../api/client'

export default function SkillGapTab({ userSkills, lastRecommendations }) {
  const [source, setSource] = useState('recommendations')
  const [allCareers, setAllCareers] = useState([])
  const [careersLoading, setCareersLoading] = useState(false)
  const [careersError, setCareersError] = useState(null)

  const [targetCareerId, setTargetCareerId] = useState('')

  const [gap, setGap] = useState(null)
  const [gapLoading, setGapLoading] = useState(false)
  const [gapError, setGapError] = useState(null)

  const [roadmap, setRoadmap] = useState(null)
  const [roadmapLoading, setRoadmapLoading] = useState(false)
  const [roadmapError, setRoadmapError] = useState(null)

  useEffect(() => {
    if (source === 'browse' && allCareers.length === 0) {
      setCareersLoading(true)
      setCareersError(null)
      listCareers()
        .then((data) => setAllCareers(data.careers))
        .catch((err) => setCareersError(err.message))
        .finally(() => setCareersLoading(false))
    }
  }, [source, allCareers.length])

  const options =
    source === 'recommendations'
      ? lastRecommendations.map((r) => ({
          value: r.career_id,
          label: `${r.title} (${r.match_score}% match)`,
        }))
      : allCareers.map((c) => ({ value: c.career_id, label: `${c.title} (${c.category})` }))

  const handleAnalyze = async () => {
    if (!targetCareerId) return
    setGapLoading(true)
    setGapError(null)
    setRoadmap(null)
    try {
      const data = await analyzeSkillGap(userSkills, Number(targetCareerId))
      setGap(data)
    } catch (err) {
      setGapError(err.message)
    } finally {
      setGapLoading(false)
    }
  }

  const handleRoadmap = async () => {
    setRoadmapLoading(true)
    setRoadmapError(null)
    try {
      const data = await generateRoadmap(userSkills, gap.career_id)
      setRoadmap(data)
    } catch (err) {
      setRoadmapError(err.message)
    } finally {
      setRoadmapLoading(false)
    }
  }

  if (!userSkills || userSkills.length === 0) {
    return (
      <div className="glass-card flex items-start gap-2 rounded-2xl p-5 text-sm text-white/60">
        <Info size={16} className="mt-0.5 shrink-0 text-violet-300" />
        Get recommendations first in <strong className="mx-1 text-white/80">Manual Input</strong> or{' '}
        <strong className="mx-1 text-white/80">Upload Resume</strong> so we know your current skills.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-5">
        <p className="text-sm text-white/60">Compare your current skills against a target career's requirements.</p>
        <p className="mt-2 text-xs text-white/40">Your current skills: {userSkills.join(', ')}</p>

        <div className="mt-4 flex gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1 w-fit">
          {[
            { id: 'recommendations', label: 'From my recommendations' },
            { id: 'browse', label: 'Browse full career list' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => {
                setSource(opt.id)
                setTargetCareerId('')
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                source === opt.id ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="mt-4">
          {source === 'recommendations' && options.length === 0 && (
            <p className="text-sm text-white/30">No recommendations available yet.</p>
          )}
          {source === 'browse' && careersLoading && <Spinner label="Loading careers..." />}
          {careersError && <ErrorBanner message={careersError} />}

          {options.length > 0 && (
            <select
              value={targetCareerId}
              onChange={(e) => setTargetCareerId(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-2.5 text-sm text-white outline-none focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]/30"
            >
              <option value="">Select a career...</option>
              {options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Button onClick={handleAnalyze} disabled={!targetCareerId || gapLoading}>
            <Target size={15} />
            Analyze Skill Gap
          </Button>
          {gapLoading && <Spinner label="Comparing skills..." />}
        </div>
        {gapError && (
          <div className="mt-3">
            <ErrorBanner message={gapError} />
          </div>
        )}
      </div>

      {gap && (
        <>
          <SkillGapPanel gap={gap} skills={userSkills} />

          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={handleRoadmap} disabled={roadmapLoading}>
              <Map size={15} />
              Generate Learning Roadmap
            </Button>
            {roadmapLoading && <Spinner label="Building your roadmap..." />}
          </div>
          {roadmapError && <ErrorBanner message={roadmapError} />}

          {roadmap && roadmap.career_id === gap.career_id && <RoadmapView roadmap={roadmap} />}
        </>
      )}
    </div>
  )
}
