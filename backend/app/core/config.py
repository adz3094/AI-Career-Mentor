from pathlib import Path
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parents[2]  # backend/ root


class Settings(BaseSettings):
    app_name: str = "AI Career Mentor API"
    data_path: Path = BASE_DIR / "data" / "careers_dataset.csv"
    top_n_recommendations: int = 5

    gemini_api_key: str = ""  # used from Phase 4 onward
    gemini_model: str = "gemini-2.5-flash"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"


settings = Settings()
