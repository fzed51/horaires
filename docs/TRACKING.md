
Dernière mise à jour : 2026-12-30

## But

Remplacer le tableur de suivi du temps de travail par une application web,
utilisée à partir du **lundi 4 janvier 2027**. L'année 2026 se termine dans le
tableur, sans reprise d'historique.

## Décisions

| Sujet | Choix |
|---|---|
| Technique | Vite, React, TypeScript |
| Données | Firestore, offre Spark, région `europe-west9` (Paris) |
| Connexion | Google uniquement |
| Déploiement | GitHub Pages, par GitHub Actions, sur un tag de version `v*` (pas de branche dédiée) |
| Dépôt | `fzed51/horaires`, public |
| Référence | 37 h par semaine |
| Émulateur | Docker, en local seulement : tests des règles hors de la CI, `npm test` sans Docker |
| Nommage | vérifié par `npm run lint`, voir [`ARCHITECT.md`](../ARCHITECT.md) |
| Templates | « normal » et « vacances », choisis par semaine ou par période |
| Apparence | « bureau feutré », logo montre à gousset : voir [`DESIGN.md`](../DESIGN.md) |

## Fait

- [x] Projet créé, identité git et remote personnels
- [x] Projet Firebase `horaires-fzed51`, application web `horaires-web`
- [x] Connexion Google activée, domaine `fzed51.github.io` autorisé
- [x] Règles Firestore publiées (accès au seul propriétaire)
- [x] Quinzaine, solde cumulé, saisie des jours
- [x] Choix du template par semaine et par période
- [x] Créneaux supplémentaires dans une journée
- [x] Édition des templates et du solde initial
- [x] Export CSV
- [x] Workflow de déploiement
- [x] Règle de nommage du code et des fichiers
- [x] Versions SemVer, `CHANGELOG.md`, procédure de livraison ([`VERSIONS.md`](VERSIONS.md))
- [x] `DESIGN.md`
- [x] Identité visuelle : montre à gousset (logo, favicon, icônes)
- [x] Design « bureau feutré » appliqué (chêne, vert, lampe le soir)
- [x] `src/` rangé en `components/`, `pages/`, `context/`, `tools/`
- [x] Écran dédié aux templates (`#templates`)
- [x] Écran dédié au solde initial et à l’export (`#solde`)
- [x] Tests unitaires des calculs, de l’export et de l’interface (Vitest)
- [x] Tests du store (lecture et écriture Firestore, avec un faux)
- [x] Copie des règles Firestore dans le dépôt ([`firestore.rules`](../firestore.rules))
- [x] Émulateur Firebase dans Docker (`npm run emu`), tests des règles (`npm run test:rules`) et mode `npm run dev:emu` (2026-12-30)

## À faire

- [x] Vérifier le nouveau design dans l'application connectée
- [ ] Saisir le template « normal » dans l'application
- [ ] Vérifier l'enregistrement d'un jour et d'un créneau supplémentaire
- [x] Créer le dépôt GitHub et faire le premier commit
- [x] Régler GitHub Pages sur « GitHub Actions » et autoriser les tags `v*` sur l'environnement `github-pages`
- [x] Pousser `main`, puis un tag de version
- [ ] Essayer l'application en ligne sur Mac et téléphone
- [ ] Saisir le solde initial à la fin de 2026

## À savoir

- Les jours sont figés jusqu'à la fin de la quinzaine en cours : modifier un
  template ne change pas le passé.
- Un jour modifié à la main (`updated`) n’est pas remplacé quand on applique un
  template à une semaine ou à une période. Le bouton « ↺ » le remet sur le
  template de la semaine, et supprime ses créneaux supplémentaires.
- L'offre Spark ne sauvegarde pas la base : l'export CSV sert de copie. Il n'y a
  pas d'import.
- Aucune donnée personnelle (horaires, solde) ne doit entrer dans le dépôt.
- Le build signale un fichier JavaScript de plus de 500 ko.
