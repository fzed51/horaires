# horaires

Application web de suivi du temps de travail, par quinzaine.

## Développement

```sh
npm install
npm run dev
```

L'apparence et le logo sont décrits dans [`DESIGN.md`](DESIGN.md).

## Déploiement

Chaque push sur `main` déploie l'application sur GitHub Pages
(`.github/workflows/deploy.yml`).

## Données

Les horaires ne sont pas dans ce dépôt. Ils seront stockés dans Firebase
(Firestore), avec un accès limité au compte de leur propriétaire.
