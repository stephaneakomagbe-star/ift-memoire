# IFT Mémoire

Plateforme d'archivage des événements et des communautés partenaires de l'Institut français du Togo.

- Frontend : React, Vite, TypeScript, Tailwind CSS, React Router, Lucide (hébergé sur Vercel)
- Backend : Python, FastAPI, Pydantic (hébergé sur Render)
- Notion : source de vérité (bases Événements et Communautés reliées)
- Groq : extraction des fiches (Studio d'archivage IA) et assistant « Demander aux archives »

Démonstration : https://ift-memoire.vercel.app

## Fonctionnalités

1. **Accueil et exploration** : recherche globale, filtres par année, catégorie et communauté, fiches détaillées avec visuel, annuaire des communautés.
2. **Studio d'archivage IA** : on colle une publication, l'IA propose une fiche (schéma validé par Pydantic, aucune donnée inventée), l'administrateur relit, corrige et valide avant publication dans Notion.
3. **Demander aux archives** : assistant qui répond uniquement à partir des fiches publiées, avec des sources réelles et cliquables.
4. **Administration sécurisée** : sessions côté serveur, mots de passe hashés (bcrypt), cookie HttpOnly, protection CSRF, limitation des tentatives de connexion.

## Installation

Prérequis : Python 3.11+, Node 20+.

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows : .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                    # Windows : copy .env.example .env
python scripts/hash_password.py                         # copier le hash dans ADMIN_PASSWORD_HASH
uvicorn app.main:app --reload --port 8000

# Frontend (autre terminal)
cd frontend
npm install
npm run dev                                             # http://localhost:5173
```

Sans clés Notion, le site affiche des données de démonstration signalées par un bandeau et la mention « Démo ». La publication est alors désactivée (aucune simulation).

## Variables d'environnement (backend/.env)

| Variable | Rôle |
|---|---|
| ADMIN_EMAIL, ADMIN_PASSWORD_HASH | Compte administrateur (hash bcrypt) |
| SESSION_SECRET | Valeur aléatoire longue |
| NOTION_TOKEN | Jeton de la connexion Notion (type « Jeton d'API ») |
| NOTION_EVENTS_DB_ID, NOTION_COMMUNITIES_DB_ID | Identifiants des deux bases |
| GROQ_API_KEY | Clé Groq |
| GROQ_MODEL | Modèle utilisé (par défaut `openai/gpt-oss-120b`) |
| FRONTEND_ORIGIN | URL exacte du frontend, sans slash final (CORS et protection CSRF) |
| COOKIE_SECURE, COOKIE_SAMESITE | En production : `true` et `lax` (les appels /api passent par Vercel) |

Ne jamais publier le fichier `.env`.

## Configurer Notion

1. Créez une connexion sur notion.so/my-integrations (type « Jeton d'API ») et copiez le jeton dans `NOTION_TOKEN`.
2. Créez une page parente et ajoutez la connexion à cette page (menu « ... », Connexions).
3. `NOTION_TOKEN=... python scripts/setup_notion.py <ID_PAGE_PARENTE>` crée les bases Événements et Communautés avec la relation réciproque, puis affiche les deux identifiants à copier dans `.env`.
4. Connectez-vous à l'administration et lancez une synchronisation.

## Accès à l'administration

L'espace d'administration n'est lié depuis aucune page publique.

- Connexion : `/acces-equipe` (adresse modifiable dans `frontend/src/utils/routes.ts`).
- `/admin` sans session affiche une page « introuvable ».
- Toutes les routes `/api/admin/*` sont protégées côté serveur : connaître l'adresse ne donne aucun droit.

## Ajouter les archives réelles

`backend/scripts/archives_reelles.json` décrit une communauté et des événements, avec leurs images (dossier `frontend/public/archives/`). Depuis le dossier `backend` :

```bash
python scripts/seed_archives.py --dry-run    # simulation : n'écrit rien dans Notion
python scripts/seed_archives.py              # crée les fiches dans Notion (doublons ignorés)
```

Lancez ensuite une synchronisation depuis l'administration.

## Tests

```bash
cd backend && python -m pytest -q      # 7 tests : accès admin, CSRF, validation, assistant, schéma IA
cd frontend && npm run build           # vérification TypeScript et build
```

## Déploiement

- Backend sur Render : `render.yaml` à la racine (Blueprint), variables sensibles à renseigner dans Render.
- Frontend sur Vercel : Root Directory `frontend`, préréglage Vite, aucune variable d'environnement.
- `frontend/vercel.json` transmet les appels `/api` au backend Render : le navigateur ne parle qu'à Vercel et le cookie de session reste fiable.

Détails : `docs/DEPLOIEMENT.md`. Autres documents : `docs/API.md`, `docs/DEMO_JURY.md`.

## Structure

```
backend/app/    api (routes) · core (config, sécurité, cache) · schemas · services (notion, groq, archive, démo) · prompts · utils
backend/scripts/ hash_password · setup_notion · seed_archives
frontend/src/   components · pages · services · hooks · types · context · utils
```

## État de la vérification

- Tests automatisés du backend et build du frontend : réussis.
- Vérifiés manuellement avec de vraies clés : synchronisation Notion, création d'une communauté, analyse par l'IA et publication d'un événement depuis le Studio.

## Limites connues

- Hébergement gratuit : le serveur Render s'endort après inactivité (premier chargement jusqu'à une minute) et les sessions, stockées en mémoire, sont alors perdues.
- Un seul administrateur, défini par variables d'environnement.
- La recherche de l'assistant compare les mots communs entre la question et les fiches, sans recherche sémantique.
- Les images sont ajoutées par adresse web, sans téléversement depuis l'administration.

## Licence

MIT (voir le fichier `LICENSE`).