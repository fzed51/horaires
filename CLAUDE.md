# horaires

Application web de suivi du temps de travail, par quinzaine. Elle remplace un
tableur à partir du lundi 4 janvier 2027. Interface en français.
Vite, React, TypeScript, Firestore, déploiement sur GitHub Pages.

## Commandes

```sh
npm install
npm run dev     # serveur local
npm test        # node --test test/*.test.ts && vitest run
npm run lint    # oxlint
npm run typecheck  # tsc -b, sources et tests
npm run build   # tsc -b && vite build
npm run emu        # émulateurs Firebase dans Docker (Auth, Firestore)
npm run dev:emu    # serveur local sur l'émulateur, port 5174
npm run test:rules # tests des règles Firestore, l'émulateur doit tourner
```

La CI (`.github/workflows/deploy.yml`) lance `lint`, `test`, `typecheck` puis `build`. Elle ne
déploie que sur un tag de version.

## Architecture

- `src/tools/` : sans React. `time.ts` (calculs purs), `firebase.ts` (configuration, auth
  Google, cache local), `defaults.ts` (templates de départ), `export.ts` (export CSV).
- `src/context/` : `AuthContext.tsx` (connexion), `StoreContext.tsx` (lecture et
  écriture Firestore). Les hooks sont dans `auth-context.ts` et `store-context.ts`.
- `src/pages/` : `LoginPage.tsx`, `PlannerPage.tsx` (quinzaine),
  `TemplatesPage.tsx` (templates), `BalancePage.tsx` (solde initial et export).
- `src/components/` : éléments d'écran (`WeekSection.tsx`, `DayRow.tsx`…).

## Règles critiques

- Le dépôt est public : aucune donnée personnelle (horaires, solde) ne doit y entrer.
  <!-- Les horaires réels restent dans Firestore. docs/TRACKING.md, 2026-12-29 -->
- Pousser un tag de version (`v1.2.3`) déploie en production. Un push sur `main` ne déploie pas.
  <!-- Décision de l'utilisateur, workflow deploy.yml. 2026-12-29 -->
- Lire `ARCHITECT.md` avant de modifier la structure ou les données, et le mettre à jour dans le même commit.
  <!-- Demande de l'utilisateur : garder la cohérence dans le temps. 2026-12-29 -->

## Catégories à lire à la demande

- .claude/categories/git.md — identité, remote et compte `gh` ; à lire avant tout commit, push ou commande `gh`.
- .claude/categories/suivi.md — tenue de `docs/TRACKING.md` ; à lire en fin de tâche ou pour savoir ce qui reste à faire.

## Organisation des règles

- Ce fichier ne contient que l'essentiel permanent, en moins de 200 lignes, sans détails découvrables dans le code.
- Règle liée à un chemin : `.claude/rules/<nom>.md` avec un frontmatter `paths:` (globs entre guillemets).
- Règle non liée à un chemin : `.claude/categories/<categorie>.md`, référencée ci-dessus en texte brut (sans `@`) avec une description qui dit quand la lire. Jamais dans `.claude/rules/` sans `paths:`.
- Chaque règle porte, autant que possible, un commentaire `<!-- contexte, date -->` juste après elle.
- Maintenance :
  > Quand l'utilisateur corrige une approche, confirme un choix non évident ou prend une décision durable, propose en fin de tâche la règle à ajouter, avec son fichier cible et un commentaire `<!-- contexte, date -->`. Si une règle contredit le code ou une instruction récente, propose sa mise à jour ou sa suppression. N'écris et ne supprime qu'après accord.
