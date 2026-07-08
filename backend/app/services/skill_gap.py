from typing import Any, Dict, List

from app.services.career_data import load_careers_df


class SkillGapAnalyzer:
    def __init__(self):
        self.df = load_careers_df().copy()
        self.df["skills_set"] = self.df["required_skills"].apply(
            lambda s: {skill.strip().lower() for skill in s.split(",") if skill.strip()}
        )

    def _get_career_row(self, career_id: int):
        matches = self.df[self.df["career_id"] == career_id]
        if matches.empty:
            return None
        return matches.iloc[0]

    def analyze(self, user_skills: List[str], career_id: int) -> Dict[str, Any]:
        row = self._get_career_row(career_id)
        if row is None:
            raise ValueError(f"No career found with career_id={career_id}")

        user_set = {s.strip().lower() for s in user_skills if s.strip()}
        required_set = row["skills_set"]

        matched = sorted(required_set & user_set)
        missing = sorted(required_set - user_set)
        match_percentage = round(len(matched) / len(required_set) * 100, 2) if required_set else 0.0

        return {
            "career_id": int(row["career_id"]),
            "title": row["title"],
            "category": row["category"],
            "matched_skills": matched,
            "missing_skills": missing,
            "match_percentage": match_percentage,
        }


# Singleton instance reused across requests
skill_gap_analyzer = SkillGapAnalyzer()
