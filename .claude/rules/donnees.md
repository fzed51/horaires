---
paths:
  - "src/context/StoreContext.tsx"
  - "src/context/store-context.ts"
  - "src/tools/firebase.ts"
  - "src/tools/defaults.ts"
  - "src/tools/export.ts"
---

# Données

- Ne figer les jours qu'après une lecture du serveur, jamais depuis le seul cache.
  <!-- Sinon une saisie absente du cache serait écrasée. Commentaire dans src/context/StoreContext.tsx, 2026-12-29 -->
- Modifier un template ne doit pas changer les jours passés ni ceux de la quinzaine en cours.
  <!-- Les jours sont figés jusqu'à la fin de la quinzaine. docs/TRACKING.md, 2026-12-29 -->
- `src/tools/defaults.ts` ne contient que des valeurs génériques, jamais les horaires réels.
  <!-- Dépôt public. 2026-12-29 -->
- La configuration web de `src/tools/firebase.ts` n'est pas un secret. La protection repose sur les règles Firestore.
  <!-- Commentaire dans src/tools/firebase.ts, 2026-12-29 -->
- L'export CSV est la seule copie des données : un changement de `Day` doit y être reporté.
  <!-- L'offre Spark ne sauvegarde pas la base, et il n'y a pas d'import. docs/TRACKING.md, 2026-12-29 -->
