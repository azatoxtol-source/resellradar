# OffrePilot

OffrePilot est un SaaS Next.js pour freelances, indépendants et micro-entrepreneurs. Il transforme
les informations d'une opportunité commerciale en recommandation de prix, diagnostic de
proposition, réponse client, réponses aux objections et plan d'action.

Workflow principal :

```text
Nouvelle opportunité -> analyse IA -> rapport actionnable -> historique
```

L'application n'envoie aucun message et ne modifie aucun devis automatiquement. L'utilisateur
fournit lui-même le contexte, relit les recommandations et décide de ce qu'il souhaite envoyer.

## Stack

- Next.js 15 et React 19
- Tailwind CSS
- Supabase Auth et PostgreSQL
- OpenAI API
- Déploiement Vercel

## Variables d'environnement

Créer `.env.local` à partir de `.env.example`.

| Variable | Requise | Exposition | Usage |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Oui avec Supabase | Client et serveur | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Oui avec Supabase | Client et serveur | Clé anonyme/publishable protégée par les RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Non | Serveur uniquement | Inutilisée actuellement, laisser vide |
| `OPENAI_API_KEY` | Oui en production | Serveur uniquement | Génération du rapport |
| `OPENAI_MODEL` | Recommandée | Serveur uniquement | Modèle OpenAI, `gpt-4o-mini` par défaut |
| `NEXT_PUBLIC_APP_URL` | Oui en production | Client et serveur | URL canonique sans slash final |

Ne jamais préfixer une clé privée avec `NEXT_PUBLIC_`. OffrePilot n'utilise pas la service role key :
les écritures sont effectuées avec la session de l'utilisateur et les RLS.

Si les deux variables publiques Supabase sont absentes, l'application passe en mode démo local. Si
une seule des deux est définie, l'application affiche une erreur de configuration.

## Configuration Supabase

1. Créer un projet dans Supabase.
2. Ouvrir **Project Settings > API** et récupérer l'URL ainsi que la clé anonyme/publishable.
3. Ouvrir **SQL Editor**, coller le contenu de `supabase/schema.sql`, puis exécuter le script.
4. Vérifier dans **Table Editor** la présence de `profiles`, `analyses` et `beta_feedback`.

Le schéma ajoute notamment :

- un profil `free` à chaque inscription ;
- des analyses liées à `user_id` ;
- `report_version` pour distinguer les formats de rapport ;
- `input_payload jsonb` pour conserver le formulaire de l'opportunité ;
- 3 analyses mensuelles en Gratuit et 30 en Pro ;
- des retours bêta liés uniquement aux analyses de leur propriétaire.

Le script est additif : les anciennes colonnes et les anciens rapports restent conservés. Les
rapports créés avant OffrePilot sont détectés comme `resell_v1` et adaptés à l'affichage du nouvel
historique.

### RLS

Les politiques empêchent un utilisateur :

- de lire ou créer une analyse pour un autre `user_id` ;
- de relier un feedback à l'analyse d'un autre compte ;
- de modifier lui-même son plan ;
- de contourner le quota mensuel avec des requêtes simultanées.

## Supabase Auth

Dans **Authentication > URL Configuration** :

### Local

- Site URL : `http://localhost:3000`
- Redirect URL : `http://localhost:3000/**`

Ajouter aussi l'URL locale réellement utilisée si le port change, par exemple :

```text
http://127.0.0.1:3002/**
```

### Production Vercel

- Site URL : `https://offrepilot.example.com`
- Redirect URL exacte : `https://offrepilot.example.com/auth/callback`

Pour tester les previews Vercel, ajouter un motif limité au compte ou à l'équipe :

```text
https://*-VOTRE-SLUG.vercel.app/**
```

Éviter un wildcard global comme `https://*.vercel.app/**`.

## Lancement local

```bash
corepack pnpm install
corepack pnpm dev
```

Ouvrir ensuite l'URL affichée par Next.js.

Commandes de validation :

```bash
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm build
```

## Parcours de test

1. Créer un compte avec une adresse de test.
2. Confirmer l'adresse email.
3. Se connecter et ouvrir **Nouvelle opportunité**.
4. Renseigner besoin, livrables, temps, coûts, prix et contexte client.
5. Générer le rapport et vérifier les trois boutons de copie.
6. Ouvrir l'historique et rouvrir le rapport.
7. Générer trois opportunités avec un compte gratuit et vérifier le blocage de la suivante.
8. Envoyer un retour bêta depuis un rapport.
9. Avec un second compte, vérifier que les opportunités du premier restent invisibles.

Le plan Pro est affiché comme bientôt disponible. Stripe, les PDF, le CRM et l'envoi automatique
de messages ne sont pas intégrés.

## Déploiement Vercel

1. Importer le dépôt Git dans Vercel.
2. Conserver le preset **Next.js** et les commandes automatiques.
3. Ajouter aux environnements Production et Preview :

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
OPENAI_API_KEY
OPENAI_MODEL
NEXT_PUBLIC_APP_URL
```

`SUPABASE_SERVICE_ROLE_KEY` doit rester absente tant qu'aucune fonction d'administration serveur
ne la nécessite.

4. Déployer une première fois.
5. Remplacer `NEXT_PUBLIC_APP_URL` par l'URL de production finale, sans slash terminal.
6. Relancer un déploiement pour appliquer la nouvelle valeur.
7. Ajouter l'URL finale et `/auth/callback` dans Supabase Auth.

## Sécurité et erreurs

- La clé OpenAI reste côté serveur.
- Les logs OpenAI indiquent le statut HTTP, le code, le modèle et la présence de la clé sans
  afficher sa valeur.
- Les réponses distinguent session absente, Supabase mal configuré, quota atteint et OpenAI
  indisponible.
- Le rapport ne prétend pas connaître un tarif de marché. Il utilise uniquement les informations
  fournies et affiche ses hypothèses.
