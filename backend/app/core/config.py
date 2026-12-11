from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    env: str = "development"
    frontend_origin: str = "http://localhost:5173"
    session_secret: str = "change-me-in-production"
    session_ttl_seconds: int = 60 * 60 * 8
    cookie_secure: bool = False
    cookie_samesite: str = "lax"  # "none" si front et back sont sur des domaines différents (Vercel/Render)

    admin_email: str = "admin@example.org"
    admin_password_hash: str = ""  # généré par scripts/hash_password.py

    notion_token: str = ""
    notion_events_db_id: str = ""
    notion_communities_db_id: str = ""

    groq_api_key: str = ""
    groq_model: str = "llama-3.3-70b-versatile"

    cache_ttl_seconds: int = 600

    @property
    def notion_configured(self) -> bool:
        return bool(self.notion_token and self.notion_events_db_id and self.notion_communities_db_id)

    @property
    def groq_configured(self) -> bool:
        return bool(self.groq_api_key)


@lru_cache
def get_settings() -> Settings:
    return Settings()
