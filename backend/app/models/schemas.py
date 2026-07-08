from typing import List
from pydantic import BaseModel, Field


class SkillInput(BaseModel):
    skills: List[str] = Field(..., min_length=1, description="List of user skills")


class CareerRecommendation(BaseModel):
    career_id: int
    title: str
    category: str
    match_score: float
    required_skills: List[str]
    description: str


class RecommendationResponse(BaseModel):
    recommendations: List[CareerRecommendation]


class ResumeSkillsResponse(BaseModel):
    extracted_skills: List[str]
    extracted_text_length: int


class CareerSummary(BaseModel):
    career_id: int
    title: str
    category: str


class CareerListResponse(BaseModel):
    careers: List[CareerSummary]


class SkillGapRequest(BaseModel):
    skills: List[str] = Field(..., min_length=1)
    career_id: int


class SkillGapResponse(BaseModel):
    career_id: int
    title: str
    category: str
    matched_skills: List[str]
    missing_skills: List[str]
    match_percentage: float


class ExplanationRequest(BaseModel):
    skills: List[str] = Field(..., min_length=1)
    career_id: int


class ExplanationResponse(BaseModel):
    career_id: int
    title: str
    explanation: str


class RoadmapStep(BaseModel):
    skill: str
    order: int
    estimated_weeks: int
    learning_focus: str
    practice_activity: str


class RoadmapResponse(BaseModel):
    career_id: int
    title: str
    total_estimated_weeks: int
    steps: List[RoadmapStep]
