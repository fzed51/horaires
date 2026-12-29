# Versions et livraison

## Numérotation

SemVer : `MAJEUR.MINEUR.CORRECTIF`. Le tag git porte un `v` : `v1.2.3`.
La version de référence est le champ `version` de `package.json`.

| Numéro | Quand l'augmenter | Exemple |
|---|---|---|
| MAJEUR | les données enregistrées ou l'usage changent de façon incompatible | changement du format d'un jour dans Firestore |
| MINEUR | nouvelle fonction, sans rupture | import CSV |
| CORRECTIF | correction, sans nouvelle fonction | total d'une semaine faux |

La première version livrée sera `1.0.0`. Avant elle, `package.json` reste à
`0.0.0`.

## Changelog

Chaque changement visible par l'utilisateur ajoute une ligne dans
[`CHANGELOG.md`](../CHANGELOG.md), sous `## [Non publié]`, dans le même commit.
Rubriques : `Ajouté`, `Modifié`, `Corrigé`, `Supprimé`.

## Livrer une version

Un push sur `main` ne déploie pas. Seul un tag `v*` déploie.

1. Se placer sur `main`, à jour, sans modification en cours.
2. Vérifier : `npm run lint && npm test && npm run typecheck`.
3. Dans `CHANGELOG.md`, renommer `## [Non publié]` en
   `## [1.2.0] - AAAA-MM-JJ`, puis ajouter un `## [Non publié]` vide au-dessus.
4. Commiter : `docs(changelog): prépare la version 1.2.0`.
5. Créer le commit de version et le tag :
   `npm version 1.2.0 -m "chore(release): %s"`.
6. Pousser le tout : `git push --follow-tags`.
7. Vérifier le déploiement dans l'onglet Actions, puis dans l'application.

La CI refuse le déploiement si le tag ne correspond pas à la version de
`package.json`.

## Revenir en arrière

Ne pas déplacer ni réutiliser un tag. Corriger sur `main`, puis livrer une
nouvelle version corrective. Un retour en arrière du code ne restaure pas les
données Firestore.
