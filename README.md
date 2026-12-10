# Planoka Admin

Console d’administration Next.js pour la gestion des utilisateurs, plans, signalements et statistiques Planoka.

## Installation

```bash
npm install
npm run dev
```

Ouvrir `http://localhost:3000`.

## Connexion au backend

Aucune variable d’environnement n’est nécessaire. Les appels d’administration sont proxifiés vers `https://planoka-api.vercel.app/api/admin`. Le JWT est conservé dans le cookie HttpOnly `planoka_admin_session` et transmis au backend côté serveur.

Les routes partagées utilisent aussi la racine `https://planoka-api.vercel.app/api` pour les catégories, les détails publics des plans et l’upload des médias.

## Scripts

```bash
npm run dev
npm run lint
npx tsc --noEmit
npm run build
npm start
```

## Architecture

- `app/(admin)` : écrans protégés de l’administration.
- `app/api/auth` : connexion/déconnexion avec cookie HttpOnly.
- `app/api/proxy/[...path]` : proxy serveur vers les routes admin et les routes API partagées.
- `proxy.ts` : protection Next.js des routes admin.
- `lib/api` : adaptateur API et normalisation des réponses.
- `hooks/use-api.ts` : lectures SWR et actions.
- `components/admin` : composants transversaux du panneau.

## API

Les routes sont centralisées dans `lib/endpoints.ts`. La liste des utilisateurs utilise la pagination, le filtre par rôle et la recherche pris en charge par l’API.

La modération utilise `PATCH /api/admin/plans/:id` avec les champs documentés `status` (`PENDING`, `ACTIVE`, `REJECTED` ou `ARCHIVED`) et `isFeatured`. La fiche complète d’un plan est chargée par `GET /api/plans/:id`.

Les formulaires utilisateurs prennent en charge les champs admin du backend : nom, e-mail, rôle (`USER`, `MODERATOR`, `ADMIN`), ville, langue, thème et mot de passe local. Les mots de passe ne sont ni récupérés ni affichés par l’interface ; ils ne sont envoyés que pour créer ou réinitialiser un compte.

Les photos de profil sont envoyées en multipart (`file`) à `POST /api/upload`; l’URL renvoyée est ensuite enregistrée sur le compte. La suppression des médias est disponible via `POST /api/upload/delete`.

L’API actuelle expose la consultation des signalements, mais pas leur résolution ou leur rejet depuis l’administration ; cette section est donc en lecture seule.
