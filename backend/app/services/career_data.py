from functools import lru_cache
from typing import Optional

import pandas as pd

from app.core.config import settings

REQUIRED_COLUMNS = {"career_id", "title", "category", "required_skills", "description"}


@lru_cache(maxsize=1)
def load_careers_df() -> pd.DataFrame:
    df = pd.read_csv(settings.data_path)
    missing = REQUIRED_COLUMNS - set(df.columns)
    if missing:
        raise ValueError(f"careers_dataset.csv missing columns: {missing}")
    return df


def get_career_by_id(df: pd.DataFrame, career_id: int) -> Optional[pd.Series]:
    matches = df[df["career_id"] == career_id]
    return None if matches.empty else matches.iloc[0]
