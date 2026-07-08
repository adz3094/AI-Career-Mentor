from fastapi import APIRouter, HTTPException, UploadFile, File

from app.models.schemas import (
    SkillInput,
    RecommendationResponse,
    ResumeSkillsResponse,
    CareerListResponse,
    CareerSummary,
    SkillGapRequest,
    SkillGapResponse,
    ExplanationRequest,
    ExplanationResponse,
    RoadmapResponse,
)
from app.services.career_data import load_careers_df, get_career_by_id
from app.services.gemini_service import explain_recommendation, explain_skill_gap, generate_roadmap
from app.services.recommender import recommender
from app.services.resume_parser import parse_resume
from app.services.skill_gap import skill_gap_analyzer

router = APIRouter()

ALLOWED_RESUME_CONTENT_TYPES = {"application/pdf"}
MAX_RESUME_SIZE_MB = 4  # stays under Vercel's 4.5MB serverless request-body cap


@router.post("/recommend", response_model=RecommendationResponse)
def get_recommendations(payload: SkillInput) -> RecommendationResponse:
    try:
        recs = recommender.recommend(payload.skills)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    if not recs:
        raise HTTPException(status_code=400, detail="Could not generate recommendations from given skills")

    return RecommendationResponse(recommendations=recs)


@router.post("/resume/extract-skills", response_model=ResumeSkillsResponse)
async def extract_skills_from_resume(file: UploadFile = File(...)) -> ResumeSkillsResponse:
    if file.content_type not in ALLOWED_RESUME_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    file_bytes = await file.read()
    if len(file_bytes) > MAX_RESUME_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"File exceeds {MAX_RESUME_SIZE_MB}MB limit")

    try:
        result = parse_resume(file_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to parse resume: {exc}") from exc

    return ResumeSkillsResponse(**result)


@router.get("/careers", response_model=CareerListResponse)
def list_careers() -> CareerListResponse:
    df = load_careers_df()
    careers = [
        CareerSummary(career_id=int(row.career_id), title=row.title, category=row.category)
        for row in df.itertuples()
    ]
    return CareerListResponse(careers=careers)


@router.post("/skill-gap", response_model=SkillGapResponse)
def analyze_skill_gap(payload: SkillGapRequest) -> SkillGapResponse:
    try:
        result = skill_gap_analyzer.analyze(payload.skills, payload.career_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    return SkillGapResponse(**result)


@router.post("/explain/recommendation", response_model=ExplanationResponse)
def explain_recommendation_endpoint(payload: ExplanationRequest) -> ExplanationResponse:
    df = load_careers_df()
    row = get_career_by_id(df, payload.career_id)
    if row is None:
        raise HTTPException(status_code=404, detail=f"No career found with career_id={payload.career_id}")

    required_skills = [s.strip() for s in row["required_skills"].split(",")]
    try:
        explanation = explain_recommendation(
            user_skills=payload.skills,
            career_title=row["title"],
            career_description=row["description"],
            required_skills=required_skills,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Gemini request failed: {exc}") from exc

    return ExplanationResponse(career_id=int(row["career_id"]), title=row["title"], explanation=explanation)


@router.post("/explain/skill-gap", response_model=ExplanationResponse)
def explain_skill_gap_endpoint(payload: ExplanationRequest) -> ExplanationResponse:
    try:
        gap = skill_gap_analyzer.analyze(payload.skills, payload.career_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    try:
        explanation = explain_skill_gap(
            career_title=gap["title"],
            matched_skills=gap["matched_skills"],
            missing_skills=gap["missing_skills"],
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Gemini request failed: {exc}") from exc

    return ExplanationResponse(career_id=gap["career_id"], title=gap["title"], explanation=explanation)


@router.post("/roadmap", response_model=RoadmapResponse)
def generate_learning_roadmap(payload: ExplanationRequest) -> RoadmapResponse:
    try:
        gap = skill_gap_analyzer.analyze(payload.skills, payload.career_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    try:
        roadmap_data = generate_roadmap(gap["title"], gap["missing_skills"])
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Gemini request failed: {exc}") from exc

    return RoadmapResponse(
        career_id=gap["career_id"],
        title=gap["title"],
        total_estimated_weeks=roadmap_data.get("total_estimated_weeks", 0),
        steps=roadmap_data.get("steps", []),
    )
