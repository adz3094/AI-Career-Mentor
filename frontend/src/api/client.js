const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

async function request(path, options = {}) {
  let res
  try {
    res = await fetch(`${API_BASE_URL}${path}`, options)
  } catch {
    throw new ApiError('Could not reach the backend API. Is it running?', 0)
  }

  if (!res.ok) {
    let detail = res.statusText
    try {
      const body = await res.json()
      detail = body.detail || detail
    } catch {
      // response had no JSON body
    }
    throw new ApiError(detail, res.status)
  }

  return res.json()
}

export function getRecommendations(skills) {
  return request('/recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skills }),
  })
}

export function extractResumeSkills(file) {
  const formData = new FormData()
  formData.append('file', file)
  return request('/resume/extract-skills', {
    method: 'POST',
    body: formData,
  })
}

export function listCareers() {
  return request('/careers')
}

export function analyzeSkillGap(skills, careerId) {
  return request('/skill-gap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skills, career_id: careerId }),
  })
}

export function explainRecommendation(skills, careerId) {
  return request('/explain/recommendation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skills, career_id: careerId }),
  })
}

export function explainSkillGap(skills, careerId) {
  return request('/explain/skill-gap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skills, career_id: careerId }),
  })
}

export function generateRoadmap(skills, careerId) {
  return request('/roadmap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skills, career_id: careerId }),
  })
}
