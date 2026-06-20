# ResellRadar

ResellRadar est une application Next.js pour analyser une annonce de revente textile à partir des
informations fournies par l'utilisateur. Aucun scraping automatique ni accès à un compte
marketplace n'est utilisé.

## Stack

- Next.js 15 et Tailwind CSS
- Supabase Auth, Postgres et Row Level Security
- OpenAI API pour les rapports
- Vercel pour l'hébergement

## Variables d'environnement

Copier `.env.example` vers `.env.local` pour le développement. Ne jamais committer `.env.local`.

| Variable | Requise | Exposition | Usage |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Oui | Client et serveur | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Oui | Client et serveur | Clé anonyme/publishable Supabase |
| `OPENAI_API_KEY` | Oui | Serveur uniquement | Génération des rapports |
| `OPENAI_MODEL` | Non | Serveur uniquement | Modèle OpenAI, défaut `gpt-4o-mini` |
| `NEXT_PUBLIC_APP_URL` | Oui en production | Client et serveur | URL canonique de production |
| `SUPABASE_SERVICE_ROLE_KEY` | Non | Serveur uniquement | Inutilisée actuellement, laisser vide |

La service role key contourne les RLS. ResellRadar n'en a pas besoin : les analyses et retours
bêta utilisent la session de l'utilisateur et les politiques RLS. Ne jamais préfixer une clé
secrète avec `NEXT_PUBLIC_`.

## Configuration Supabase

1. Créer un projet sur Supabase.
2. Dans **Project Settings > API**, récupérer l'URL du projet et la clé anonyme/publishable.
3. Ouvrir **SQL Editor**, créer une nouvelle requête et exécuter tout le contenu de
   `supabase/schema.sql`.
4. Vérifier dans **Table Editor** la présence de `profiles`, `analyses` et `beta_feedback`.
5. Vérifier dans **Authentication > Policies** que les RLS sont actives.

Le schéma crée :

- un profil `free` automatiquement à l'inscription ;
- des analyses isolées par `user_id` ;
- des quotas mensuels de 3 analyses en Gratuit et 50 en Pro ;
- des retours bêta privés, insérables uniquement par l'utilisateur connecté ;
- aucune règle permettant à un utilisateur de se promouvoir lui-même en Pro.

Après toute modification de `supabase/schema.sql`, réexécuter le fichier complet dans SQL Editor.
Il est conçu pour être relançable.

## Callbacks Supabase

Dans **Authentication > URL Configuration** :

### Développement local

- Site URL : `http://localhost:3000`
- Redirect URL : `http://localhost:3000/**`
- Si l'application tourne sur le port 3002 : `http://127.0.0.1:3002/**`

### Production Vercel

Remplacer le domaine d'exemple par le domaine réellement attribué :

- Site URL : `https://resellradar.example.com`
- Redirect URL exacte : `https://resellradar.example.com/auth/callback`

Une URL exacte est préférable en production.

### Previews Vercel

Pour tester l'authentification sur les previews, ajouter :

```text
https://*-<team-or-account-slug>.vercel.app/**
```

Remplacer `<team-or-account-slug>` par le slug Vercel réel. Le code utilise l'origine courante du
navigateur pour `emailRedirectTo`, donc une preview revient sur sa propre URL une fois le motif
autorisé dans Supabase.

## Lancement local

```bash
corepack pnpm install
corepack pnpm dev
```

Ouvrir `http://localhost:3000`.

Contrôles avant déploiement :

```bash
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm build
```

## Test fonctionnel

1. Créer un compte avec un email de test.
2. Confirmer l'email si cette option est active dans Supabase.
3. Se connecter et ouvrir **Nouvelle analyse**.
4. Générer un rapport et vérifier le titre, la description et les boutons de copie.
5. Ouvrir **Historique** et vérifier que le rapport est sauvegardé.
6. Cliquer sur **Donner mon avis** et envoyer un retour bêta.
7. Vérifier la ligne dans `beta_feedback` depuis le dashboard Supabase.
8. Avec un second compte, vérifier que les analyses du premier compte ne sont pas visibles.
9. Vérifier qu'après 3 analyses mensuelles le plan Gratuit affiche le CTA Pro.

Le plan Pro reste affiché comme **bientôt disponible**. Aucun paiement Stripe n'est actif.

## Déploiement Vercel

1. Importer le dépôt dans Vercel avec le framework **Next.js**.
2. Dans **Project Settings > Environment Variables**, ajouter :

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
OPENAI_API_KEY
OPENAI_MODEL
NEXT_PUBLIC_APP_URL
```

3. Appliquer les variables aux environnements **Production** et **Preview**.
4. Définir `NEXT_PUBLIC_APP_URL` avec l'URL de production, sans slash final.
5. Laisser `SUPABASE_SERVICE_ROLE_KEY` absente tant qu'aucune fonctionnalité serveur ne la requiert.
6. Déployer, puis ajouter l'URL de production et le motif de preview aux Redirect URLs Supabase.
7. Redéployer après toute modification de variable : Vercel n'applique les changements qu'aux
   nouveaux déploiements.

Pour une preview, `NEXT_PUBLIC_APP_URL` peut rester l'URL canonique de production : les callbacks
d'inscription utilisent en priorité l'origine courante de la preview.

## Vérification après déploiement

- La landing et `/beta` sont accessibles.
- `/dashboard` redirige vers `/login` sans session.
- Inscription, confirmation email et connexion fonctionnent sur le domaine Vercel.
- Une analyse appelle OpenAI et est sauvegardée dans Supabase.
- L'historique n'affiche que les données du compte connecté.
- Le retour bêta est enregistré.
- Le plan Pro est visible mais son bouton de paiement reste désactivé.

## Sources de configuration

- [Supabase Auth Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
- [Supabase API keys](https://supabase.com/docs/guides/api/api-keys)
- [Vercel Environment Variables](https://vercel.com/docs/environment-variables)
