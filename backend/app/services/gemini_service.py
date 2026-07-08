from functools import lru_cache
import json
from typing import Any, Dict, List

from google import genai
from google.genai import types

from app.core.config import settings

# Defined as a raw JSON schema (not a nested Pydantic model) — google-genai has had
# repeated issues resolving $defs/$ref for nested Pydantic schemas; a flat dict sidesteps that.
ROADMAP_RESPONSE_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "total_estimated_weeks": {"type": "INTEGER"},
        "steps": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "skill": {"type": "STRING"},
                    "order": {"type": "INTEGER"},
                    "estimated_weeks": {"type": "INTEGER"},
                    "learning_focus": {"type": "STRING"},
                    "practice_activity": {"type": "STRING"},
                },
                "required": ["skill", "order", "estimated_weeks", "learning_focus", "practice_activity"],
            },
        },
    },
    "required": ["total_estimated_weeks", "steps"],
}


@lru_cache(maxsize=1)
def _get_client() -> genai.Client:
    if not settings.gemini_api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is not configured. Set it in backend/.env to enable AI explanations."
        )
    return genai.Client(api_key=settings.gemini_api_key)


def _generate(prompt: str) -> str:
    client = _get_client()
    response = client.models.generate_content(
        model=settings.gemini_model,
        contents=prompt,
    )
    return (response.text or "").strip()


def explain_recommendation(
    user_skills: List[str],
    career_title: str,
    career_description: str,
    required_skills: List[str],
) -> str:
    prompt = (
        "You are a friendly, encouraging career mentor. In 3-4 sentences of plain prose "
        "(no markdown headers or bullet points), explain why someone with these skills: "
        f"{', '.join(user_skills)} is a strong fit for the career '{career_title}'. "
        f"Role summary: {career_description}. Typical required skills for this role: "
        f"{', '.join(required_skills)}. Be specific about which of the person's skills are "
        "directly relevant, and keep the tone motivating."
    )
    return _generate(prompt)


def explain_skill_gap(
    career_title: str,
    matched_skills: List[str],
    missing_skills: List[str],
) -> str:
    matched_text = ", ".join(matched_skills) if matched_skills else "none yet"
    missing_text = ", ".join(missing_skills) if missing_skills else "nothing — they already meet all requirements"

    prompt = (
        "You are a friendly, practical career mentor. In 3-5 sentences of plain prose "
        f"(no markdown headers or bullet points), advise someone targeting '{career_title}'. "
        f"They already have these relevant skills: {matched_text}. "
        f"They are missing: {missing_text}. "
        "Recommend which missing skills to prioritize learning first and briefly say why, "
        "keeping the tone encouraging and actionable."
    )
    return _generate(prompt)


def generate_roadmap(career_title: str, missing_skills: List[str]) -> Dict[str, Any]:
    if not missing_skills:
        return {"total_estimated_weeks": 0, "steps": []}

    client = _get_client()
    skills_list = ", ".join(missing_skills)
    prompt = (
        f"Create a realistic, ordered learning roadmap for someone targeting the career "
        f"'{career_title}'. They are missing these skills: {skills_list}. "
        "Order the steps by sensible learning progression (prerequisites and difficulty first). "
        "For each skill provide: skill (name), order (1-indexed), estimated_weeks (a realistic "
        "integer assuming 5-8 study hours/week), learning_focus (1-2 sentences on what to learn "
        "and why it matters for this role), and practice_activity (1-2 sentences describing a "
        "small project or exercise to build that skill). Also return total_estimated_weeks as "
        "the sum of all step durations."
    )

    response = client.models.generate_content(
        model=settings.gemini_model,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=ROADMAP_RESPONSE_SCHEMA,
        ),
    )
    return json.loads(response.text)
