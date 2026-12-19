from typing import Literal
from pydantic import BaseModel, Field

CATEGORIES = ["Culture", "Cinéma", "Littérature", "Musique", "Éducation", "Langue française", "Arts visuels", "Débat", "Numérique", "Autre"]


class Community(BaseModel):
    id: str
    name: str
    slug: str = ""
    domain: str = ""
    description: str = ""
    contact: str = ""
    public_email: str = ""
    socials: str = ""
    logo: str = ""
    status: str = "Publié"
    event_ids: list[str] = []
    demo: bool = False


class Event(BaseModel):
    id: str
    title: str
    slug: str = ""
    date: str | None = None
    category: str = ""
    summary: str = ""
    description: str = ""
    speakers: str = ""
    participants: int | None = None
    community_id: str | None = None
    community_name: str = ""
    media_url: str = ""
    cover: str = ""
    source: str = ""
    status: str = "Publié"
    created_at: str = ""
    updated_at: str = ""
    demo: bool = False


class Extraction(BaseModel):
    """Schéma validé de l'extraction IA. Les champs inconnus restent null : aucune donnée n'est inventée."""
    title: str | None = None
    date: str | None = Field(default=None, description="ISO AAAA-MM-JJ")
    category: str | None = None
    summary: str | None = None
    description: str | None = None
    speakers: list[str] = []
    participants: int | None = None
    community: str | None = None
    media_links: list[str] = []


class AnalyzeRequest(BaseModel):
    text: str = Field(min_length=20, max_length=20000)


class PublishRequest(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    date: str | None = None
    category: str = "Autre"
    summary: str = Field(default="", max_length=600)
    description: str = ""
    speakers: str = ""
    participants: int | None = Field(default=None, ge=0)
    community_id: str | None = None
    media_url: str = ""
    cover: str = Field(default="", max_length=500)
    source_text: str = ""
    validated: bool = False


class CommunityInput(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    domain: str = ""
    description: str = ""
    contact: str = ""
    public_email: str = ""
    socials: str = ""


class LoginRequest(BaseModel):
    email: str
    password: str


class AskRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)


class Source(BaseModel):
    type: Literal["event", "community"]
    id: str
    title: str
    url: str


class AskResponse(BaseModel):
    answer: str
    sources: list[Source]
