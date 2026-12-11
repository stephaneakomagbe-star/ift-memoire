"""Logique métier : cache, synchronisation, recherche. Notion reste la source de vérité."""
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone

from ..core.cache import cache
from ..core.config import get_settings
from ..schemas.models import Community, Event
from ..utils.text import tokens
from . import demo_data, notion_service
from .notion_service import NotionError


@dataclass
class SyncStatus:
    last_sync: str | None = None
    ok: bool | None = None
    message: str = "Aucune synchronisation effectuée."
    events: int = 0
    communities: int = 0
    demo: bool = False
    history: list[dict] = field(default_factory=list)


status = SyncStatus()


def sync(force: bool = False) -> SyncStatus:
    s = get_settings()
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    if not s.notion_configured:
        cache.set("events", demo_data.EVENTS, s.cache_ttl_seconds)
        cache.set("communities", demo_data.COMMUNITIES, s.cache_ttl_seconds)
        status.__dict__.update(last_sync=now, ok=True, demo=True, events=len(demo_data.EVENTS),
                               communities=len(demo_data.COMMUNITIES),
                               message="Notion non configuré : données de démonstration affichées.")
    else:
        try:
            communities = notion_service.fetch_communities()
            names = {c.id: c.name for c in communities}
            events = notion_service.fetch_events()
            for e in events:
                e.community_name = names.get(e.community_id or "", "")
            cache.set("events", events, s.cache_ttl_seconds)
            cache.set("communities", communities, s.cache_ttl_seconds)
            status.__dict__.update(last_sync=now, ok=True, demo=False, events=len(events),
                                   communities=len(communities), message="Synchronisation réussie.")
        except NotionError as e:
            status.__dict__.update(last_sync=now, ok=False, message=str(e))
    status.history = ([{"at": now, "ok": status.ok, "message": status.message}] + status.history)[:20]
    return status


def _ensure() -> None:
    if cache.get("events") is None or cache.get("communities") is None:
        sync()


def events(public_only: bool = True) -> list[Event]:
    _ensure()
    items = cache.get("events") or []
    return [e for e in items if not public_only or e.status == "Publié" or e.demo]


def communities(public_only: bool = True) -> list[Community]:
    _ensure()
    items = cache.get("communities") or []
    return [c for c in items if not public_only or c.status == "Publié" or c.demo]


def search_events(q: str = "", year: str = "", category: str = "", community_id: str = "") -> list[Event]:
    qt = tokens(q)
    out = []
    for e in events():
        if year and not (e.date or "").startswith(year):
            continue
        if category and e.category != category:
            continue
        if community_id and e.community_id != community_id:
            continue
        if qt and not qt & tokens(" ".join([e.title, e.summary, e.description, e.speakers, e.community_name, e.category])):
            continue
        out.append(e)
    return sorted(out, key=lambda e: e.date or "", reverse=True)


def stats() -> dict:
    ev, co = events(), communities()
    years = sorted({(e.date or "")[:4] for e in ev if e.date}, reverse=True)
    return {"events": len(ev), "communities": len(co), "years": years,
            "categories": sorted({e.category for e in ev if e.category}), "demo": status.demo or not get_settings().notion_configured}


def retrieve(question: str, k: int = 6) -> list[tuple[str, str, str, str]]:
    """Retourne (type, id, titre, texte) des fiches les plus pertinentes ; vide si aucune ne correspond."""
    qt = tokens(question)
    scored = []
    for e in events():
        text = f"{e.title}. {e.date or ''}. {e.category}. {e.summary} {e.description} Intervenants: {e.speakers}. Communauté: {e.community_name}. Participants: {e.participants}"
        scored.append((len(qt & tokens(text)), "event", e.id, e.title, text))
    for c in communities():
        text = f"{c.name}. {c.domain}. {c.description}. Contact: {c.public_email}"
        scored.append((len(qt & tokens(text)), "community", c.id, c.name, text))
    scored = [s for s in scored if s[0] > 0]
    scored.sort(key=lambda s: s[0], reverse=True)
    return [s[1:] for s in scored[:k]]
