"""Ajoute dans Notion la communauté et les événements réels décrits dans archives_reelles.json.
Les doublons sont ignorés : le script peut être relancé sans risque.

Usage (depuis le dossier backend) :
    python scripts/seed_archives.py --dry-run   # affiche ce qui serait créé, sans toucher à Notion
    python scripts/seed_archives.py             # crée réellement les fiches dans Notion
"""
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)  # pour que .env soit lu
sys.path.insert(0, str(ROOT))

from app.core.config import get_settings  # noqa: E402
from app.services import notion_service  # noqa: E402
from app.services.notion_service import NotionError  # noqa: E402
from app.utils.text import slugify  # noqa: E402

DRY = "--dry-run" in sys.argv
data = json.loads((Path(__file__).parent / "archives_reelles.json").read_text(encoding="utf-8"))
com = data["community"]

if not DRY and not get_settings().notion_configured:
    sys.exit("Notion n'est pas configure : renseignez NOTION_TOKEN et les deux identifiants de bases dans backend/.env")

try:
    community_id = None
    if DRY:
        print(f"[simulation] communaute : {com['name']}")
    else:
        existing = {c.name.strip().lower(): c.id for c in notion_service.fetch_communities()}
        community_id = existing.get(com["name"].strip().lower())
        if community_id:
            print(f"Communaute deja presente : {com['name']}")
        else:
            community_id = notion_service.create_community(com).id
            print(f"Communaute creee : {com['name']}")

    for ev in data["events"]:
        slug = slugify(f"{ev['title']}-{ev['date']}")
        cover = data["base_cover_url"] + ev["cover_file"] if ev.get("cover_file") else ""
        payload = {**{k: ev[k] for k in ("title", "date", "category", "summary", "description", "speakers", "media_url", "source_text")},
                   "community_id": community_id, "cover": cover}
        if DRY:
            print(f"[simulation] evenement : {ev['title']} ({ev['date']}) - image : {cover}")
        elif notion_service.find_event_by_slug(slug):
            print(f"Evenement deja present : {ev['title']}")
        else:
            notion_service.create_event(payload)
            print(f"Evenement cree : {ev['title']}")
    print("Termine." if not DRY else "Simulation terminee : rien n'a ete ecrit dans Notion.")
except NotionError as e:
    sys.exit(f"Erreur Notion : {e}")
