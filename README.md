# horaires

Application web de suivi du temps de travail, par quinzaine.

## Développement

```sh
npm install
npm run dev
```

Pour travailler sur de fausses données, avec Docker :

```sh
npm run emu          # émulateurs Auth et Firestore (interface : http://127.0.0.1:4000)
npm run dev:emu      # application sur http://localhost:5174/horaires/, connexion automatique en dev@example.com
npm run test:rules   # tests des règles Firestore (l'émulateur doit tourner)
```

L'apparence et le logo sont décrits dans [`DESIGN.md`](DESIGN.md).

## Déploiement

Chaque push sur `main` lance le lint, les tests, le typecheck et le build, sans déployer.
Pousser un tag de version déploie l'application sur GitHub Pages
(`.github/workflows/deploy.yml`).

La numérotation et les étapes de livraison sont dans
[`docs/VERSIONS.md`](docs/VERSIONS.md). Les changements sont listés dans
[`CHANGELOG.md`](CHANGELOG.md).

## Données

Les horaires ne sont pas dans ce dépôt. Ils seront stockés dans Firebase
(Firestore), avec un accès limité au compte de leur propriétaire.
