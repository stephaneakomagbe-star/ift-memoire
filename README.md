# IFT Mémoire

Plateforme d'archivage des événements et des communautés partenaires de l'Institut français du Togo.
Frontend React + Vite + TypeScript + Tailwind (Vercel), backend FastAPI (Render), Notion comme source de vérité, Groq pour l'IA.

## Installation

Prérequis : Python 3.11+, Node 20+.

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows : .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python scripts/hash_password.py                         # copier le hash dans ADMIN_PASSWORD_HASH
uvicorn app.main:app --reload --port 8000

# Frontend (autre terminal)
cd frontend
npm install
npm run dev                                             # http://localhost:5173
```

Sans clés Notion, le site affiche des données de démonstration signalées par un bandeau et la mention « Démo ». La publication est alors désactivée (aucune simulation).

## Variables à renseigner (backend/.env)

| Variable | Rôle |
|---|---|
| ADMIN_EMAIL, ADMIN_PASSWORD_HASH | Compte administrateur (hash bcrypt) |
| SESSION_SECRET | Valeur aléatoire longue |
| NOTION_TOKEN | Jeton de l'intégration Notion interne |
| NOTION_EVENTS_DB_ID, NOTION_COMMUNITIES_DB_ID | Identifiants des deux bases |
| GROQ_API_KEY, GROQ_MODEL | IA (Studio et assistant) |
| FRONTEND_ORIGIN | URL exacte du frontend (CORS et protection CSRF) |
| COOKIE_SECURE, COOKIE_SAMESITE | `true` et `none` en production (front et back sur domaines différents) |

## Configurer Notion

1. Créez une intégration interne sur notion.so/my-integrations et copiez le jeton dans `NOTION_TOKEN`.
2. Créez une page parente et partagez-la avec l'intégration.
3. `NOTION_TOKEN=... python scripts/setup_notion.py <ID_PAGE_PARENTE>` crée les bases Événements et Communautés avec la relation réciproque, puis affiche les deux identifiants à copier dans `.env`.
4. Connectez-vous à /admin puis lancez une synchronisation.

## Tests

```bash
cd backend && python -m pytest -q      # 7 tests : accès admin, CSRF, validation, assistant, schéma IA
cd frontend && npm run build           # vérification TypeScript + build
```

## Structure

```
backend/app/  api (routes) · core (config, sécurité, cache) · schemas · services (notion, groq, archive, démo) · prompts · utils
frontend/src/ components · pages · services · hooks · types · context · utils
```

Documentation : `docs/API.md`, `docs/DEPLOIEMENT.md`, `docs/DEMO_JURY.md`.

## État de la vérification

Testé : API publique, authentification, protection de /api/admin, CSRF, refus de publier sans validation, assistant avec sources filtrées, schéma d'extraction, build frontend, appels via le proxy Vite.
Non testé en conditions réelles (clés absentes) : appels vers Notion (lecture, création, relation) et vers Groq. Le code est écrit pour le SDK notion-client 3.x (API data sources) ; au premier lancement avec vos clés, vérifiez la synchronisation puis une publication de test.

## Limites connues

- Les sessions sont en mémoire : elles sont perdues au redémarrage de Render Free (reconnexion nécessaire).
- Un seul administrateur, défini par variables d'environnement.
- La recherche de l'assistant est lexicale (mots communs entre la question et les fiches), sans embeddings.
