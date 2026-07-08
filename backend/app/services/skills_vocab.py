from functools import lru_cache
from typing import List

from app.services.career_data import load_careers_df


@lru_cache(maxsize=1)
def load_skill_vocabulary() -> List[str]:
    """Unique, lowercase skill phrases pulled from required_skills column.
    Single source of truth shared by the recommender and the resume parser."""
    df = load_careers_df()
    skills = set()
    for entry in df["required_skills"].dropna():
        for skill in entry.split(","):
            cleaned = skill.strip().lower()
            if cleaned:
                skills.add(cleaned)
    return sorted(skills)
