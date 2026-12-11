"""Crée les deux bases Notion reliées (relation réciproque) sous une page parente.
Usage : NOTION_TOKEN=... python scripts/setup_notion.py <ID_PAGE_PARENTE>
La page parente doit être partagée avec votre intégration Notion."""
import os, sys
from notion_client import Client

if len(sys.argv) != 2 or not os.getenv("NOTION_TOKEN"):
    sys.exit("Usage : NOTION_TOKEN=... python scripts/setup_notion.py <ID_PAGE_PARENTE>")
n = Client(auth=os.environ["NOTION_TOKEN"])
parent = {"type": "page_id", "page_id": sys.argv[1]}
rt = {"rich_text": {}}
status = {"select": {"options": [{"name": "Publié"}, {"name": "Brouillon"}, {"name": "Archivé"}]}}

com = n.databases.create(parent=parent, title=[{"type": "text", "text": {"content": "Communautés partenaires"}}],
    initial_data_source={"properties": {"Nom": {"title": {}}, "Slug": rt, "Domaine": rt, "Description": rt,
        "Contact": rt, "Email public": {"email": {}}, "Réseaux sociaux": rt, "Logo": {"url": {}}, "Statut": status}})
com_ds = com["data_sources"][0]["id"]

ev = n.databases.create(parent=parent, title=[{"type": "text", "text": {"content": "Événements"}}],
    initial_data_source={"properties": {"Titre": {"title": {}}, "Slug": rt, "Date": {"date": {}},
        "Catégorie": {"select": {}}, "Résumé": rt, "Description": rt, "Intervenants": rt,
        "Participants estimés": {"number": {}}, "Lien média": {"url": {}}, "Image de couverture": {"url": {}},
        "Source originale": rt, "Statut": status,
        "Date de création": {"created_time": {}}, "Dernière modification": {"last_edited_time": {}},
        "Communauté associée": {"relation": {"data_source_id": com_ds,
            "dual_property": {"synced_property_name": "Événements associés"}}}}})
print("NOTION_COMMUNITIES_DB_ID=" + com["id"])
print("NOTION_EVENTS_DB_ID=" + ev["id"])
