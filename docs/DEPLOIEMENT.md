# Déploiement

## Backend sur Render
1. Poussez le dépôt sur GitHub. Dans Render : New > Blueprint, sélectionnez le dépôt (`render.yaml` à la racine).
2. Renseignez les variables marquées `sync: false` (voir README).
3. `FRONTEND_ORIGIN` = URL Vercel exacte, sans slash final. `COOKIE_SECURE=true`, `COOKIE_SAMESITE=none` (déjà dans le blueprint).
4. Vérifiez `https://<service>.onrender.com/api/health`.

## Frontend sur Vercel
1. Importez le dépôt, Root Directory : `frontend`, framework Vite.
2. Variable `VITE_API_URL=https://<service>.onrender.com`.
3. Déployez, puis mettez à jour `FRONTEND_ORIGIN` côté Render avec l'URL obtenue.

## Remarques
- Render Free s'endort après inactivité : la première requête est lente et les sessions admin sont perdues.
- Aucune base locale : Notion est la source de vérité, le cache se reconstruit à chaque synchronisation.
- Ne committez jamais `.env`.
