from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response

from ..core.config import Settings, get_settings
from ..core.cache import cache
from ..core.security import (COOKIE_NAME, ai_limiter, create_session, destroy_session, get_session_email,
                             login_limiter, require_admin, verify_password)
from ..schemas.models import (AnalyzeRequest, AskRequest, AskResponse, CATEGORIES, CommunityInput, LoginRequest,
                              PublishRequest, Source)
from ..services import archive_service as archive
from ..services import groq_service, notion_service
from ..services.groq_service import GroqError
from ..services.notion_service import NotionError
from ..utils.text import slugify

router = APIRouter(prefix="/api")


# ---------- Public ----------
@router.get("/health")
def health(s: Settings = Depends(get_settings)):
    return {"status": "ok", "notion": s.notion_configured, "groq": s.groq_configured}


@router.get("/stats")
def stats():
    return archive.stats()


@router.get("/events")
def list_events(q: str = "", year: str = "", category: str = "", community: str = ""):
    return archive.search_events(q, year, category, community)


@router.get("/events/{event_id}")
def get_event(event_id: str):
    ev = next((e for e in archive.events() if e.id == event_id or e.slug == event_id), None)
    if not ev:
        raise HTTPException(404, "Événement introuvable.")
    return ev


@router.get("/communities")
def list_communities():
    return archive.communities()


@router.get("/communities/{community_id}")
def get_community(community_id: str):
    c = next((c for c in archive.communities() if c.id == community_id or c.slug == community_id), None)
    if not c:
        raise HTTPException(404, "Communauté introuvable.")
    return {"community": c, "events": [e for e in archive.events() if e.community_id == c.id]}


@router.get("/categories")
def categories():
    return CATEGORIES


@router.post("/assistant/ask", response_model=AskResponse)
def ask(body: AskRequest, request: Request):
    ai_limiter.check(request.client.host if request.client else "anon")
    hits = archive.retrieve(body.question)
    if not hits:
        return AskResponse(answer="Cette information n'existe pas dans les archives actuellement disponibles.", sources=[])
    context = "\n\n".join(f"[{t}:{i}] {txt}" for t, i, _, txt in hits)
    try:
        res = groq_service.answer_question(body.question, context)
    except GroqError as e:
        raise HTTPException(503, str(e))
    valid = {i: (t, title) for t, i, title, _ in hits}
    used = [i for i in res.get("used_ids", []) if i in valid]
    sources = [Source(type=valid[i][0], id=i, title=valid[i][1],  # type: ignore[arg-type]
                      url=f"/evenements/{i}" if valid[i][0] == "event" else f"/communautes/{i}") for i in dict.fromkeys(used)]
    return AskResponse(answer=str(res.get("answer", "")).strip() or "Aucune réponse exploitable.", sources=sources)


# ---------- Auth ----------
@router.post("/auth/login")
def login(body: LoginRequest, request: Request, response: Response, s: Settings = Depends(get_settings)):
    login_limiter.check(request.client.host if request.client else "anon")
    ok = body.email.strip().lower() == s.admin_email.lower() and verify_password(body.password, s.admin_password_hash)
    if not ok:
        raise HTTPException(401, "Identifiants incorrects.")
    token = create_session(s.admin_email, s.session_ttl_seconds)
    response.set_cookie(COOKIE_NAME, token, httponly=True, secure=s.cookie_secure, samesite=s.cookie_samesite,  # type: ignore[arg-type]
                        max_age=s.session_ttl_seconds, path="/")
    return {"email": s.admin_email}


@router.post("/auth/logout")
def logout(response: Response, ift_session: str | None = Cookie(default=None)):
    destroy_session(ift_session)
    response.delete_cookie(COOKIE_NAME, path="/")
    return {"ok": True}


@router.get("/auth/me")
def me(ift_session: str | None = Cookie(default=None)):
    email = get_session_email(ift_session)
    if not email:
        raise HTTPException(401, "Non connecté.")
    return {"email": email}


# ---------- Admin ----------
admin = APIRouter(prefix="/admin", dependencies=[Depends(require_admin)])


@admin.get("/dashboard")
def dashboard(s: Settings = Depends(get_settings)):
    return {"stats": archive.stats(), "sync": archive.status, "notion": s.notion_configured, "groq": s.groq_configured,
            "drafts": len([e for e in archive.events(public_only=False) if e.status != "Publié"])}


@admin.get("/events")
def admin_events():
    return archive.events(public_only=False)


@admin.get("/communities")
def admin_communities():
    return archive.communities(public_only=False)


@admin.post("/sync")
def run_sync():
    return archive.sync(force=True)


@admin.get("/sync/status")
def sync_status():
    return archive.status


@admin.post("/analyze")
def analyze(body: AnalyzeRequest, request: Request):
    ai_limiter.check("admin")
    try:
        return groq_service.extract_event(body.text)
    except GroqError as e:
        raise HTTPException(503, str(e))


@admin.post("/events", status_code=201)
def publish_event(body: PublishRequest, s: Settings = Depends(get_settings)):
    if not body.validated:
        raise HTTPException(422, "L'extraction doit être validée par un administrateur avant publication.")
    if not s.notion_configured:
        raise HTTPException(503, "Notion n'est pas configuré : publication impossible (mode démonstration).")
    if body.category not in CATEGORIES:
        raise HTTPException(422, "Catégorie inconnue.")
    if body.community_id and not any(c.id == body.community_id for c in archive.communities(public_only=False)):
        raise HTTPException(422, "Communauté inconnue : synchronisez puis réessayez.")
    slug = slugify(f"{body.title}-{body.date or ''}")
    try:
        if notion_service.find_event_by_slug(slug):
            raise HTTPException(409, "Un événement avec le même titre et la même date existe déjà.")
        ev = notion_service.create_event(body.model_dump())
    except NotionError as e:
        raise HTTPException(502, str(e))
    cache.clear()
    archive.sync()
    return ev


@admin.post("/communities", status_code=201)
def add_community(body: CommunityInput, s: Settings = Depends(get_settings)):
    if not s.notion_configured:
        raise HTTPException(503, "Notion n'est pas configuré : création impossible (mode démonstration).")
    if any(slugify(c.name) == slugify(body.name) for c in archive.communities(public_only=False)):
        raise HTTPException(409, "Cette communauté existe déjà.")
    try:
        c = notion_service.create_community(body.model_dump())
    except NotionError as e:
        raise HTTPException(502, str(e))
    cache.clear()
    archive.sync()
    return c


@admin.patch("/events/{event_id}/status")
def event_status(event_id: str, status: str, s: Settings = Depends(get_settings)):
    if status not in ("Publié", "Archivé", "Brouillon"):
        raise HTTPException(422, "Statut invalide.")
    if not s.notion_configured:
        raise HTTPException(503, "Notion n'est pas configuré.")
    try:
        notion_service.set_event_status(event_id, status)
    except NotionError as e:
        raise HTTPException(502, str(e))
    cache.clear()
    archive.sync()
    return {"ok": True}


router.include_router(admin)
