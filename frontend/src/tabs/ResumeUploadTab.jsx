import { useRef, useState } from 'react'
import { UploadCloud, FileText, Sparkles, X } from 'lucide-react'
import Button from '../components/Button'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import RecommendationList from '../components/RecommendationList'
import { extractResumeSkills, getRecommendations } from '../api/client'

export default function ResumeUploadTab({ onRecommendations }) {
  const fileInputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [extracting, setExtracting] = useState(false)
  const [extractError, setExtractError] = useState(null)
  const [editedSkills, setEditedSkills] = useState('')
  const [hasExtracted, setHasExtracted] = useState(false)

  const [recommendations, setRecommendations] = useState(null)
  const [recSkills, setRecSkills] = useState([])
  const [recLoading, setRecLoading] = useState(false)
  const [recError, setRecError] = useState(null)

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0]
    if (selected) {
      setFile(selected)
      setHasExtracted(false)
      setExtractError(null)
    }
  }

  const handleExtract = async () => {
    if (!file) return
    setExtracting(true)
    setExtractError(null)
    try {
      const result = await extractResumeSkills(file)
      setEditedSkills(result.extracted_skills.join(', '))
      setHasExtracted(true)
    } catch (err) {
      setExtractError(err.message)
    } finally {
      setExtracting(false)
    }
  }

  const handleGetRecommendations = async () => {
    const parsed = editedSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    if (parsed.length === 0) {
      setRecError('Please provide at least one skill.')
      return
    }

    setRecLoading(true)
    setRecError(null)
    try {
      const data = await getRecommendations(parsed)
      setRecSkills(parsed)
      setRecommendations(data)
      onRecommendations(parsed, data.recommendations)
    } catch (err) {
      setRecError(err.message)
    } finally {
      setRecLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-5">
        <label className="mb-2 block text-sm font-medium text-white/70">
          Upload your resume (PDF only, max 5MB)
        </label>

        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-2)]/50 px-6 py-8 text-center transition hover:border-[var(--color-accent)]/50"
        >
          <UploadCloud size={24} className="text-white/40" />
          {file ? (
            <span className="inline-flex items-center gap-2 text-sm text-white/80">
              <FileText size={14} />
              {file.name}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setFile(null)
                  setHasExtracted(false)
                  if (fileInputRef.current) fileInputRef.current.value = ''
                }}
                className="text-white/40 hover:text-white/70"
              >
                <X size={14} />
              </button>
            </span>
          ) : (
            <span className="text-sm text-white/40">Click to choose a PDF file</span>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Button onClick={handleExtract} disabled={!file || extracting}>
            <Sparkles size={15} />
            Extract Skills
          </Button>
          {extracting && <Spinner label="Parsing resume..." />}
        </div>
        {extractError && (
          <div className="mt-3">
            <ErrorBanner message={extractError} />
          </div>
        )}
      </div>

      {hasExtracted && (
        <div className="glass-card animate-fade-in-up rounded-2xl p-5">
          <label className="mb-2 block text-sm font-medium text-white/70">
            Review / edit extracted skills (comma-separated)
          </label>
          <textarea
            value={editedSkills}
            onChange={(e) => setEditedSkills(e.target.value)}
            rows={3}
            className="w-full resize-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent)]/30"
          />
          <div className="mt-4 flex items-center gap-3">
            <Button onClick={handleGetRecommendations} disabled={recLoading}>
              <Sparkles size={15} />
              Get Recommendations from Resume
            </Button>
            {recLoading && <Spinner label="Analyzing your skills..." />}
          </div>
          {recError && (
            <div className="mt-3">
              <ErrorBanner message={recError} />
            </div>
          )}
        </div>
      )}

      {recommendations && (
        <RecommendationList recommendations={recommendations.recommendations} skills={recSkills} />
      )}
    </div>
  )
}
