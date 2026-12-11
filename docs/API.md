# API (préfixe /api)

Documentation interactive en développement : http://localhost:8000/api/docs

## Public
| Méthode | Route | Description |
|---|---|---|
| GET | /health | État du serveur, Notion et Groq configurés ou non |
| GET | /stats | Totaux, années, catégories, indicateur `demo` |
| GET | /events?q=&year=&category=&community= | Recherche et filtres |
| GET | /events/{id} | Fiche événement (id Notion ou slug) |
| GET | /communities, /communities/{id} | Annuaire et fiche avec événements |
| GET | /categories | Catégories autorisées |
| POST | /assistant/ask `{question}` | Réponse + sources (uniquement des fiches réellement récupérées) |

## Authentification
POST /auth/login `{email, password}` (5 essais / 5 min) · POST /auth/logout · GET /auth/me. Cookie `ift_session` HttpOnly.

## Administration (session requise, Origin vérifiée sur les requêtes qui modifient)
| Méthode | Route | Description |
|---|---|---|
| GET | /admin/dashboard | Chiffres, statut des connexions et de la synchronisation |
| POST | /admin/sync · GET /admin/sync/status | Synchronisation Notion et historique |
| POST | /admin/analyze `{text}` | Extraction IA validée par Pydantic |
| POST | /admin/events | Publication (`validated: true` obligatoire, anti-doublon par slug, relation vérifiée) |
| PATCH | /admin/events/{id}/status?status= | Publié, Archivé, Brouillon |
| GET/POST | /admin/communities | Liste et création |
