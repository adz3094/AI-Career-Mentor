import io
from typing import List, Dict, Any

import spacy
from spacy.matcher import PhraseMatcher
from PyPDF2 import PdfReader

from app.services.skills_vocab import load_skill_vocabulary

# Blank pipeline: tokenizer only, no model download required (sufficient for phrase matching).
_nlp = spacy.blank("en")


def _build_matcher() -> PhraseMatcher:
    matcher = PhraseMatcher(_nlp.vocab, attr="LOWER")
    patterns = [_nlp.make_doc(skill) for skill in load_skill_vocabulary()]
    matcher.add("SKILLS", patterns)
    return matcher


_matcher = _build_matcher()


def extract_text_from_pdf(file_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(file_bytes))
    pages_text = [page.extract_text() or "" for page in reader.pages]
    return "\n".join(pages_text)


def extract_skills_from_text(text: str) -> List[str]:
    doc = _nlp(text.lower())
    matches = _matcher(doc)
    found = {doc[start:end].text.strip() for _, start, end in matches}
    return sorted(found)


def parse_resume(file_bytes: bytes) -> Dict[str, Any]:
    text = extract_text_from_pdf(file_bytes)
    if not text.strip():
        raise ValueError(
            "No extractable text found in this PDF. It may be a scanned/image-based document."
        )
    skills = extract_skills_from_text(text)
    return {"extracted_skills": skills, "extracted_text_length": len(text)}
