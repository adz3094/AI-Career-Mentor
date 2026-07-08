# AI Career Mentor

AI-powered career recommendation platform: skill-based career matching, resume parsing,
skill-gap analysis, and LLM-generated learning roadmaps.

## Status: All 5 phases complete 🎉

## Run locally

**Backend**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend** (separate terminal)
```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173`. Backend docs at `http://localhost:8000/docs`.

## Phases
1. ✅ Career dataset + TF-IDF recommendation engine (top 5 matches)
2. ✅ Resume upload (PDF) + skill extraction (PyPDF2 + spaCy PhraseMatcher)
3. ✅ Skill-gap analysis (target career vs. user skills)
4. ✅ Gemini API integration — explains recommendations & skill gaps
5. ✅ Learning roadmap generation — structured, ordered, with time estimates

## Gemini setup
Copy `.env.example` to `backend/.env` and set `GEMINI_API_KEY` (get one at
https://aistudio.google.com/apikey). Uses the current `google-genai` SDK
(not the deprecated `google-generativeai`), model `gemini-2.5-flash` by default —
override with `GEMINI_MODEL` if needed.

## Frontend config
Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL` if the
backend isn't running on `http://localhost:8000`.

## Tech stack
React + Vite + Tailwind CSS (UI) · FastAPI (API) · scikit-learn (TF-IDF/cosine similarity) ·
PyPDF2 + spaCy (resume parsing) · Gemini API (LLM explanations) · Render (deployment)
