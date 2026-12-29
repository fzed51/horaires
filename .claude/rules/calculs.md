---
paths:
  - "src/tools/time.ts"
  - "test/**/*.ts"
---

# Calculs

- `src/tools/time.ts` reste pur : aucune dépendance à React ou Firebase.
  <!-- Testé directement par node --test. En-tête de src/tools/time.ts, 2026-12-29 -->
- Les dates sont des chaînes `AAAA-MM-JJ` calculées en UTC.
  <!-- Évite les effets du changement d'heure. src/tools/time.ts, 2026-12-29 -->
