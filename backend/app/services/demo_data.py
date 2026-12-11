"""Données de démonstration. Elles sont fictives et toujours marquées demo=True."""
from ..schemas.models import Community, Event

COMMUNITIES = [
    Community(id="demo-c1", name="[DÉMO] Club de lecture exemple", slug="demo-club-lecture", domain="Littérature",
              description="Communauté fictive utilisée pour montrer l'annuaire.", demo=True, event_ids=["demo-e1"]),
    Community(id="demo-c2", name="[DÉMO] Collectif cinéma exemple", slug="demo-collectif-cinema", domain="Cinéma",
              description="Communauté fictive utilisée pour montrer l'annuaire.", demo=True, event_ids=["demo-e2"]),
]
EVENTS = [
    Event(id="demo-e1", title="[DÉMO] Rencontre littéraire fictive", slug="demo-rencontre", date="2026-01-15",
          category="Littérature", summary="Événement fictif pour illustrer une fiche.",
          description="Cette fiche est une donnée de démonstration, pas une archive réelle de l'Institut français du Togo.",
          community_id="demo-c1", community_name="[DÉMO] Club de lecture exemple", demo=True),
    Event(id="demo-e2", title="[DÉMO] Projection fictive", slug="demo-projection", date="2026-02-20",
          category="Cinéma", summary="Événement fictif pour illustrer une fiche.",
          description="Cette fiche est une donnée de démonstration, pas une archive réelle de l'Institut français du Togo.",
          community_id="demo-c2", community_name="[DÉMO] Collectif cinéma exemple", demo=True),
]
