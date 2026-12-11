"""Seul module qui parle à Groq."""
import json

from groq import APIStatusError, Groq, RateLimitError
from pydantic import ValidationError

from ..core.config import get_settings
from ..prompts.assistant import ASSISTANT_SYSTEM
from ..prompts.extraction import EXTRACTION_SYSTEM
from ..schemas.models import CATEGORIES, Extraction


class GroqError(Exception):
    pass


def _chat_json(system: str, user: str) -> dict:
    s = get_settings()
    if not s.groq_configured:
        raise GroqError("GROQ_API_KEY n'est pas configurée sur le serveur.")
    try:
        res = Groq(api_key=s.groq_api_key, timeout=30).chat.completions.create(
            model=s.groq_model,
            messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
            response_format={"type": "json_object"},
            temperature=0,
        )
        return json.loads(res.choices[0].message.content or "{}")
    except RateLimitError as e:
        raise GroqError("Limite de requêtes Groq atteinte, réessayez dans un instant.") from e
    except APIStatusError as e:
        raise GroqError(f"Erreur Groq ({e.status_code}).") from e
    except json.JSONDecodeError as e:
        raise GroqError("Réponse IA illisible, relancez l'analyse.") from e


def extract_event(text: str) -> Extraction:
    raw = _chat_json(EXTRACTION_SYSTEM, f"<publication>\n{text}\n</publication>")
    try:
        ex = Extraction.model_validate(raw)
    except ValidationError as e:
        raise GroqError("L'extraction IA ne respecte pas le schéma attendu.") from e
    if ex.category and ex.category not in CATEGORIES:
        ex.category = "Autre"
    return ex


def answer_question(question: str, context: str) -> dict:
    return _chat_json(ASSISTANT_SYSTEM, f"CONTEXTE:\n{context}\n\nQUESTION: {question}")
