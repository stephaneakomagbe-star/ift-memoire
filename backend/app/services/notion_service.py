"""Seul module qui parle à Notion (SDK officiel, API data sources 2025-09-03)."""
from typing import Any

from notion_client import Client
from notion_client.errors import APIResponseError

from ..core.config import get_settings
from ..schemas.models import Community, Event
from ..utils.text import slugify


class NotionError(Exception):
    pass


def _client() -> Client:
    return Client(auth=get_settings().notion_token)


def _text(prop: dict | None, key: str = "rich_text") -> str:
    if not prop:
        return ""
    return "".join(t.get("plain_text", "") for t in prop.get(key, []))


def _rich(value: str) -> list[dict]:
    value = value or ""
    return [{"type": "text", "text": {"content": value[i:i + 1900]}} for i in range(0, len(value), 1900)] or []


_ds_cache: dict[str, str] = {}


def _data_source_id(db_id: str) -> str:
    if db_id not in _ds_cache:
        try:
            db = _client().databases.retrieve(database_id=db_id)
        except APIResponseError as e:
            raise NotionError(f"Base Notion inaccessible ({e.code}). Vérifiez l'ID et le partage avec l'intégration.") from e
        sources = db.get("data_sources") or []
        if not sources:
            raise NotionError("Aucune source de données dans cette base Notion.")
        _ds_cache[db_id] = sources[0]["id"]
    return _ds_cache[db_id]


def _query_all(db_id: str, filter_: dict | None = None) -> list[dict]:
    ds = _data_source_id(db_id)
    out: list[dict] = []
    cursor = None
    try:
        while True:
            kwargs: dict[str, Any] = {"data_source_id": ds, "page_size": 100}
            if cursor:
                kwargs["start_cursor"] = cursor
            if filter_:
                kwargs["filter"] = filter_
            res = _client().data_sources.query(**kwargs)
            out.extend(res["results"])
            if not res.get("has_more"):
                return out
            cursor = res["next_cursor"]
    except APIResponseError as e:
        if e.code == "rate_limited":
            raise NotionError("Limite de requêtes Notion atteinte, réessayez dans quelques secondes.") from e
        raise NotionError(f"Erreur Notion : {e.code}") from e


def _parse_event(page: dict) -> Event:
    p = page["properties"]
    rel = (p.get("Communauté associée") or {}).get("relation", [])
    date = ((p.get("Date") or {}).get("date") or {}).get("start")
    return Event(
        id=page["id"],
        title=_text(p.get("Titre"), "title"),
        slug=_text(p.get("Slug")),
        date=date,
        category=((p.get("Catégorie") or {}).get("select") or {}).get("name", ""),
        summary=_text(p.get("Résumé")),
        description=_text(p.get("Description")),
        speakers=_text(p.get("Intervenants")),
        participants=(p.get("Participants estimés") or {}).get("number"),
        community_id=rel[0]["id"] if rel else None,
        media_url=(p.get("Lien média") or {}).get("url") or "",
        cover=(p.get("Image de couverture") or {}).get("url") or "",
        source=_text(p.get("Source originale")),
        status=((p.get("Statut") or {}).get("select") or {}).get("name", ""),
        created_at=page.get("created_time", ""),
        updated_at=page.get("last_edited_time", ""),
    )


def _parse_community(page: dict) -> Community:
    p = page["properties"]
    return Community(
        id=page["id"],
        name=_text(p.get("Nom"), "title"),
        slug=_text(p.get("Slug")),
        domain=_text(p.get("Domaine")),
        description=_text(p.get("Description")),
        contact=_text(p.get("Contact")),
        public_email=(p.get("Email public") or {}).get("email") or "",
        socials=_text(p.get("Réseaux sociaux")),
        logo=(p.get("Logo") or {}).get("url") or "",
        status=((p.get("Statut") or {}).get("select") or {}).get("name", ""),
        event_ids=[r["id"] for r in (p.get("Événements associés") or {}).get("relation", [])],
    )


def fetch_events() -> list[Event]:
    s = get_settings()
    return [_parse_event(pg) for pg in _query_all(s.notion_events_db_id)]


def fetch_communities() -> list[Community]:
    s = get_settings()
    return [_parse_community(pg) for pg in _query_all(s.notion_communities_db_id)]


def find_event_by_slug(slug: str) -> bool:
    s = get_settings()
    res = _query_all(s.notion_events_db_id, {"property": "Slug", "rich_text": {"equals": slug}})
    return bool(res)


def create_event(data: dict) -> Event:
    """Crée la page, puis relit la page pour vérifier l'enregistrement et la relation."""
    s = get_settings()
    ds = _data_source_id(s.notion_events_db_id)
    slug = slugify(f"{data['title']}-{data.get('date') or ''}")
    props: dict[str, Any] = {
        "Titre": {"title": _rich(data["title"])},
        "Slug": {"rich_text": _rich(slug)},
        "Catégorie": {"select": {"name": data.get("category") or "Autre"}},
        "Résumé": {"rich_text": _rich(data.get("summary", ""))},
        "Description": {"rich_text": _rich(data.get("description", ""))},
        "Intervenants": {"rich_text": _rich(data.get("speakers", ""))},
        "Source originale": {"rich_text": _rich(data.get("source_text", "")[:1900])},
        "Statut": {"select": {"name": "Publié"}},
    }
    if data.get("date"):
        props["Date"] = {"date": {"start": data["date"]}}
    if data.get("participants") is not None:
        props["Participants estimés"] = {"number": data["participants"]}
    if data.get("media_url"):
        props["Lien média"] = {"url": data["media_url"]}
    if data.get("cover"):
        props["Image de couverture"] = {"url": data["cover"]}
    if data.get("community_id"):
        props["Communauté associée"] = {"relation": [{"id": data["community_id"]}]}
    try:
        page = _client().pages.create(parent={"type": "data_source_id", "data_source_id": ds}, properties=props)
        check = _client().pages.retrieve(page_id=page["id"])
    except APIResponseError as e:
        raise NotionError(f"Échec de l'enregistrement Notion : {e.code}") from e
    event = _parse_event(check)
    if data.get("community_id") and event.community_id != data["community_id"]:
        raise NotionError("La page a été créée mais la relation vers la communauté n'a pas pu être vérifiée.")
    return event


def create_community(data: dict) -> Community:
    s = get_settings()
    ds = _data_source_id(s.notion_communities_db_id)
    props: dict[str, Any] = {
        "Nom": {"title": _rich(data["name"])},
        "Slug": {"rich_text": _rich(slugify(data["name"]))},
        "Domaine": {"rich_text": _rich(data.get("domain", ""))},
        "Description": {"rich_text": _rich(data.get("description", ""))},
        "Contact": {"rich_text": _rich(data.get("contact", ""))},
        "Réseaux sociaux": {"rich_text": _rich(data.get("socials", ""))},
        "Statut": {"select": {"name": "Publié"}},
    }
    if data.get("public_email"):
        props["Email public"] = {"email": data["public_email"]}
    try:
        page = _client().pages.create(parent={"type": "data_source_id", "data_source_id": ds}, properties=props)
        return _parse_community(_client().pages.retrieve(page_id=page["id"]))
    except APIResponseError as e:
        raise NotionError(f"Échec de l'enregistrement Notion : {e.code}") from e


def set_event_status(page_id: str, status: str) -> None:
    try:
        _client().pages.update(page_id=page_id, properties={"Statut": {"select": {"name": status}}})
    except APIResponseError as e:
        raise NotionError(f"Mise à jour impossible : {e.code}") from e
