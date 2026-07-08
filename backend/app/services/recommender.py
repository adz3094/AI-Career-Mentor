import re
from typing import List

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.core.config import settings
from app.models.schemas import CareerRecommendation
from app.services.career_data import load_careers_df

# Allows tokens like "c++", "c#", "node.js" to survive tokenization
TOKEN_PATTERN = r"[a-zA-Z0-9\+\#\.\-]+"


class CareerRecommender:
    """Fits a TF-IDF space over career 'required_skills' text and matches
    user-supplied skills against it via cosine similarity."""

    def __init__(self):
        self.df = load_careers_df().copy()
        self.df["skills_text"] = self.df["required_skills"].str.lower()
        self.vectorizer = TfidfVectorizer(token_pattern=TOKEN_PATTERN)
        self.skill_matrix = self.vectorizer.fit_transform(self.df["skills_text"])

    @staticmethod
    def _normalize_skills(skills: List[str]) -> str:
        cleaned = [re.sub(r"\s+", " ", s.strip().lower()) for s in skills if s.strip()]
        return " ".join(cleaned)

    def recommend(self, user_skills: List[str], top_n: int = None) -> List[CareerRecommendation]:
        top_n = top_n or settings.top_n_recommendations
        query_text = self._normalize_skills(user_skills)
        if not query_text:
            return []

        query_vec = self.vectorizer.transform([query_text])
        scores = cosine_similarity(query_vec, self.skill_matrix).flatten()

        ranked_indices = scores.argsort()[::-1][:top_n]

        results = []
        for idx in ranked_indices:
            row = self.df.iloc[idx]
            results.append(
                CareerRecommendation(
                    career_id=int(row["career_id"]),
                    title=row["title"],
                    category=row["category"],
                    match_score=round(float(scores[idx]) * 100, 2),
                    required_skills=[s.strip() for s in row["required_skills"].split(",")],
                    description=row["description"],
                )
            )
        return results


# Singleton instance reused across requests (dataset is small, loaded once at startup)
recommender = CareerRecommender()
