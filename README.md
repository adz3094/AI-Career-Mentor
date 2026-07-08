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
PyPDF2 + spaCy (resume parsing) · Gemini API (LLM explanations) · Vercel (deployment)

## Deploy on Vercel

Deploy as **two separate Vercel projects** from the same GitHub repo (frontend and backend
don't share a build) — both free on the Hobby plan.

**Backend**
1. New Project → import the repo → set **Root Directory** to `backend`
2. Vercel auto-detects the FastAPI app at `app/main.py` and installs `requirements.txt` —
   no other config needed
3. Add env var `GEMINI_API_KEY` in the project's Settings → Environment Variables
4. Deploy, then copy the resulting URL (e.g. `https://career-mentor-backend.vercel.app`)

**Frontend**
1. New Project → import the same repo → set **Root Directory** to `frontend`
2. Vercel auto-detects Vite (build: `npm run build`, output: `dist`)
3. Add env var `VITE_API_BASE_URL` = `<backend-url>/api/v1` (from the step above)
4. Deploy

Notes:
- The dataset lives at `backend/data/careers_dataset.csv` (not a top-level `data/` folder)
  specifically so the backend project is self-contained under its Root Directory.
- Resume upload is capped at 4MB (`MAX_RESUME_SIZE_MB` in `backend/app/api/routes.py`) to
  stay under Vercel's hard 4.5MB serverless request-body limit.
- First request after idle may be slower (cold start importing pandas/scikit-learn/spaCy) —
  expected serverless behavior, not a bug.
- `render.yaml` is still in the repo as an alternative if you ever deploy to Render instead.
