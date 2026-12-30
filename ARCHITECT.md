# Architecture

Ce document dit comment le code est organisé et ce qu'il faut préserver quand on
le modifie. Il ne remplace pas les documents suivants :

| Sujet | Document |
|---|---|
| Apparence, composants visuels, accessibilité | [`DESIGN.md`](DESIGN.md) |
| Versions, changelog, livraison | [`docs/VERSIONS.md`](docs/VERSIONS.md) |
| Décisions et reste à faire | [`docs/TRACKING.md`](docs/TRACKING.md) |

## Vue d'ensemble

Application d'une seule page, sans serveur : React parle directement à Firebase
(connexion Google et Firestore). Le site est statique, servi par GitHub Pages
sous `/horaires/`.

```
main.tsx → AuthProvider → App ─┬─ Header
                               ├─ LoginPage                    (déconnecté)
                               └─ StoreProvider → Screens ─┬─ PlannerPage
                                                           ├─ TemplatesPage
                                                           └─ BalancePage
```

## Couches

| Dossier | Contient | Peut importer | Ne doit pas |
|---|---|---|---|
| `src/tools/` | calculs, export, configuration Firebase | `tools/`, `firebase` (dans `firebase.ts` seulement) | importer React |
| `src/context/` | connexion, lecture et écriture des données | `tools/` | contenir de l'affichage |
| `src/pages/` | un fichier par écran | `context/`, `components/`, `tools/` | appeler Firebase |
| `src/components/` | éléments d'écran | `components/`, `tools/` | appeler Firebase |

Règles qui en découlent :

- **Firestore n'est appelé que dans `StoreContext.tsx`.** L'authentification
  n'est appelée que dans `AuthContext.tsx`. `firebase.ts` les initialise.
- **Les composants reçoivent leurs données en props** (`days`, `templates`,
  `save`). Ce sont les pages qui lisent le contexte. Seule exception : `Header`
  lit `useAuth`.
- **`time.ts` reste pur**, sans React ni Firebase. Tout nouveau calcul y va, avec
  son test.
- **Chaque contexte tient en deux fichiers** : `xxx-context.ts` (types et hook) et
  `XxxContext.tsx` (provider). Les tests remplacent ainsi le provider sans
  toucher au hook.

## Modèle de données

```
users/{uid}                  Settings { initialBalance, templates }
users/{uid}/days/{date}      Day { am, pm, extra?, kind, updated? }
```

Les types sont définis dans `src/tools/time.ts` (`Day`, `Half`, `Kind`,
`Templates`) et `src/context/store-context.ts` (`Settings`).

- Une date est une chaîne `AAAA-MM-JJ`. Elle sert d'identifiant de document.
- Une heure est une chaîne `HH:MM`, ou `''` si elle n'est pas saisie.
- Une durée ou un solde est un nombre entier de **minutes**. Le format `h:mm`
  n'apparaît qu'à l'affichage, à la saisie et dans l'export.
- Un template est un tableau de cinq `Day`, du lundi (0) au vendredi (4).
- `updated: true` marque un jour modifié à la main. Un template n'en porte jamais.

## Invariants

Ces règles protègent les données. Les casser fausse le solde ou efface une saisie.

1. **Figer après lecture du serveur seulement.** `StoreProvider` écrit les jours
   manquants jusqu'à la fin de la quinzaine en cours, et seulement quand
   `synced` est vrai. Depuis le seul cache, on écraserait des saisies.
2. **Le passé ne change pas.** Modifier un template ne touche ni les jours passés
   ni ceux de la quinzaine en cours, car ils sont déjà écrits.
3. **Un jour `updated` n'est pas remplacé** par `applyTemplate`. Seul le bouton
   « ↺ » le fait, après confirmation.
4. **Un jour absent se lit avec `dayAt`**, qui renvoie le template `normal`.
   Ne pas lire `days[date]` directement pour un calcul.
5. **Le solde part de `START`** (2027-01-04) et retire `WEEK_TARGET` (37 h) par
   semaine. Il n'est jamais enregistré : `balanceAt` le recalcule.
6. **Les dates se calculent en UTC**, avec `addDays`. Seul `today` est pris à
   l'heure locale, dans `StoreProvider`.
7. **Les écritures groupées sont découpées en lots de 400 documents.** Toute
   nouvelle écriture en masse fait de même.

## Sécurité et confidentialité

- Le dépôt est public : aucun horaire ni solde réel, y compris dans les tests et
  dans `defaults.ts`.
- La configuration web dans `firebase.ts` n'est pas un secret. La protection
  repose sur les règles Firestore.
- Les règles Firestore n'ouvrent que `users/{uid}` et ses sous-collections, au
  seul propriétaire, avec une adresse autorisée et vérifiée.
- [`firestore.rules`](firestore.rules) en est la copie, sans l'adresse. Rien ne la
  publie : toute modification se fait dans la console Firebase **et** dans ce
  fichier, dans la même tâche.
- Une collection placée hors de `users/{uid}` est refusée tant que les règles
  ne l'autorisent pas.

## Conventions

- **État** : `useState` et contextes React. Pas de bibliothèque d'état.
- **Navigation** : le hash de l'adresse, sans routeur.
- **Styles** : un seul fichier, `src/index.css`, avec ses variables CSS.
- **Dépendances** : à l'exécution, seulement `react`, `react-dom` et `firebase`.
  En ajouter une doit être justifié. En développement, `@firebase/rules-unit-testing`
  sert aux tests des règles.
- **Imports** : avec l'extension (`.ts`, `.tsx`), et `type` pour les types.
- **TypeScript** : pas d'`enum` ni de syntaxe non effaçable
  (`erasableSyntaxOnly`). `node --test` exécute les fichiers `.ts` directement.
- **Langue** : interface et commentaires en français, identifiants en anglais.
- **Erreurs** : les erreurs Firestore remontent dans `error`, et la page
  l'affiche avec `role="alert"`.

## Nommage

| Élément | Forme |
|---|---|
| Constante : `const` de module dont la valeur est écrite en dur | `NOM_DE_CONSTANTE` |
| Variable, paramètre, fonction, méthode, propriété | `camelCase` |
| Classe, type, composant, contexte React | `PascalCase` |
| Fichier qui contient un composant ou une classe | `PascalCase` |
| Autre fichier | `kebab-case` |

La règle `naming/names` ([`lint/naming.js`](lint/naming.js)) le vérifie avec
`npm run lint`. Ses cas sont dans `test/naming.test.ts`. Elle tolère :

- les clés entre guillemets (`'Content-Type'`) ;
- les noms lus dans un objet existant (déstructuration, raccourci `{ Name }`) ;
- un composant ou une classe remplacé dans un faux module (`vi.mock`) ;
- un test nommé comme le fichier qu'il teste.

Les plugins JS d'`oxlint` sont en version alpha : à revérifier après une montée
de version.

## Tests

| Quoi | Où | Outil |
|---|---|---|
| `src/tools/` | `test/*.test.ts` | `node --test` |
| écrans et composants | `test/ui/*.test.tsx` | Vitest et jsdom |
| règles Firestore | `test/rules/*.test.ts` | `node --test`, émulateur Docker |

`npm test` lance les deux premiers. Les tests n'ouvrent jamais Firestore : les
écrans remplacent `StoreProvider` ou reçoivent les données en props.

On écrit le test d'abord, on le voit échouer, puis on code.

Avant de livrer : `npm run lint && npm test && npm run typecheck && npm run build`.

`StoreContext.tsx` est testé dans `test/ui/store.test.tsx`, avec un faux module
`firebase/firestore`. Ces tests couvrent les invariants 1 et 7.

Les règles Firestore se testent en local seulement (pas dans la CI), sur
l'émulateur Firebase : `npm run emu` le lance dans Docker, puis
`npm run test:rules`. Les tests lisent `firestore.rules` et remplacent
`EMAIL_AUTORISE` par `dev@example.com`.

## Émulateur Firebase

`compose.yaml` et `docker/firebase/` lancent Auth (9099) et Firestore (8080),
avec l'interface sur le port 4000. Le projet `demo-horaires` n'existe pas :
aucun service réel n'est contacté. Les données persistent dans un volume Docker.

`npm run dev:emu` lance Vite en mode `emulator` sur le port 5174. Dans ce mode,
`firebase.ts` vise l'émulateur et garde le cache Firestore en mémoire. Le port
différent sépare la session et le cache de `npm run dev`. Se connecter avec
`dev@example.com`. Le popup de l'émulateur
renvoie « No matching frame » s'il a été ouvert par une page rechargée depuis : fermer
les anciens popups, recharger, cliquer une seule fois. Le compte doit porter exactement
cette adresse, sinon les règles refusent tout.

## Recettes

### Ajouter un écran

1. Créer `src/pages/XxxPage.tsx`. Gérer `error` puis le chargement, comme les
   autres pages.
2. Ajouter le hash au type `Screen` (`Header.tsx`) et à sa lecture (`App.tsx`).
3. Ajouter le lien dans `Header.tsx`.
4. Décrire l'écran dans `DESIGN.md`.

### Ajouter un champ à un jour

1. Le déclarer **optionnel** dans `Day` : les documents déjà enregistrés ne
   l'ont pas, et il n'y a pas de migration.
2. L'ajouter à l'export (`export.ts`). C'est la seule copie des données.
3. Si le champ compte dans les durées, adapter `dayMinutes`.
4. Si le format devient incompatible, c'est une version majeure.

### Ajouter un type de template

`Kind` est répété à plusieurs endroits. Il faut tous les reprendre :

- `time.ts` : le type `Kind` ;
- `defaults.ts` : les valeurs de départ ;
- `TemplatesPage.tsx` : la liste des types ;
- `WeekSection.tsx` et `RangeForm.tsx` : les options des listes ;
- `index.css` et `DESIGN.md` : le repère visuel.

Les comptes existants n'ont pas ce template dans `users/{uid}`. Il faut prévoir
son ajout à la lecture.

## Tenir ce document à jour

Le modifier dans le même commit que tout changement de couche, de modèle de
données, d'invariant ou de dépendance.
