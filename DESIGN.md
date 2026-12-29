# Design system — Horaires

Référence à suivre pour tout écran ou composant de l'application.

## Principes

1. **Lire d'abord.** Le solde et les totaux se voient sans chercher.
2. **Dense mais lisible.** Une semaine tient sur un écran d'ordinateur.
3. **Utilisable au téléphone.** Aucune barre de défilement horizontale à 360 px.
4. **Sobre.** La couleur sert à informer, pas à décorer.

## Ambiance

Un bureau chic et feutré : chêne moyen, vert bouteille, lumière douce. En thème
sombre, le même bureau le soir, éclairé par une lampe.

## Logo

Une montre à gousset en laiton, cadran ivoire, aiguilles vertes.

| Fichier | Usage |
|---|---|
| `public/logo.svg` | montre simplifiée, dans la plaque verte du bandeau |
| `public/favicon.svg` | onglet du navigateur, sur une tuile verte |
| `public/apple-touch-icon.png`, `icone-app-*.png` | écran d'accueil du téléphone |

- Laiton : `#c49a56`. Laiton ombré : `#5c4320`. Ces deux couleurs sont
  réservées au logo.
- La montre complète, avec sa chaîne, s'emploie à partir de 64 px. En dessous,
  la montre simplifiée.
- Ne pas poser la montre directement sur le chêne : elle s'y perd.

## Couleurs

Le thème suit le réglage du système. Les composants utilisent uniquement les
variables de `src/index.css`, jamais une valeur en dur.

| Variable | Rôle | Clair | Sombre |
|---|---|---|---|
| `--color-bg` | fond de page | `#f3eee4` | `#161b17` |
| `--color-surface` | cartes, champs | `#fdfaf3` | `#20261f` |
| `--color-border` | séparateurs décoratifs | `#ded3c0` | `#383b2f` |
| `--color-border-strong` | contour des champs et boutons | `#8a7258` | `#8a7b60` |
| `--color-text` | texte | `#27231d` | `#ede6d8` |
| `--color-text-muted` | libellés, texte secondaire | `#665c4f` | `#b3aa98` |
| `--color-primary` | action principale, focus, créneaux | `#2f5d46` | `#8fbf9f` |
| `--color-on-primary` | texte sur la couleur principale | `#fbf7ee` | `#12231a` |
| `--color-wood` | bandeau en chêne | `#a97c50` | `#8a6440` |
| `--color-holiday` | repère « vacances » | `#3f5873` | `#9db8d4` |
| `--color-holiday-bg` | fond « vacances » | `#e8edf0` | `#1f2a33` |
| `--color-positive` | écart positif | `#2b6b45` | `#94cfa6` |
| `--color-negative` | écart négatif, erreur, suppression | `#9c3b2e` | `#e99a8c` |
| `--color-backdrop` | fond derrière une fenêtre | `#0006` | `#0006` |

- Le bleu encre est réservé aux vacances.
- Une couleur ne porte jamais seule une information : un écart garde son signe
  (`+0:45`, `-2:00`), une semaine de vacances garde son libellé.

## Lumière

- Thème clair : un halo chaud en haut de page.
- Thème sombre : un halo de lampe de bureau et un vignettage, fixés à l'écran.
  Ils ne bloquent pas les clics.
- Sous 640px, le vignettage est plus léger : le contenu touche les bords.

## Typographie

- Texte : `system-ui, sans-serif`. Titres et solde : police à empattements du
  système (`--font-title`). Aucune police à télécharger.
- Les durées et les heures utilisent `font-variant-numeric: tabular-nums`.

| Variable | Taille | Usage |
|---|---|---|
| `--font-xs` | 0.75rem | libellés de champ |
| `--font-s` | 0.875rem | texte secondaire |
| `--font-m` | 1rem | texte, champs, boutons |
| `--font-l` | 1.25rem | titre de semaine |
| `--font-xl` | 2rem | solde cumulé |

Deux graisses : 400 et 600.

## Espacements et formes

| Variable | Valeur |
|---|---|
| `--space-1` | 0.25rem |
| `--space-2` | 0.5rem |
| `--space-3` | 0.75rem |
| `--space-4` | 1rem |
| `--space-6` | 1.5rem |
| `--space-8` | 2rem |

- Rayon : `--radius-s` 6px (champs, boutons), `--radius-m` 10px (cartes).
- Cartes : bordure de 1px et ombre légère (`--shadow-card`).
- Largeur maximale de la page : 60rem.

## Composants

### Bouton

- **Principal** : fond `--color-primary`. Un seul par zone (« Se connecter »,
  « Aujourd’hui », « Appliquer »).
- **Secondaire** : fond `--color-surface`, bordure `--color-border-strong`.
- **Discret** : sans bordure (« + créneau », « ✕ »). Le « ✕ » est en
  `--color-negative` et porte un `aria-label`.
- Désactivé : opacité 0.5.

### Champ (heure, date, liste)

Libellé au-dessus, en `--font-xs` et `--color-text-muted`. Fond
`--color-surface`, bordure `--color-border-strong`.

### Confirmation

Avant une action qui efface une saisie : une fenêtre de l’application
(`ConfirmDialog`), jamais `confirm()` du navigateur. Carte centrée, fond assombri
(`--color-backdrop`), « Annuler » en secondaire puis l’action en bouton principal.
Échap annule.

### Solde

En haut de page, en `--font-xl`, graisse 600. Couleur selon le signe ; `0:00`
reste en `--color-text`.

### Semaine

Titre (« Semaine 12 »), année en texte secondaire, sélecteur
normal / vacances / mixte, puis les jours. Sous les jours : total et écart à 37 h.

### Jour

Carte avec le nom du jour, les créneaux (matin, après-midi, suppléments) et le
total à droite. Un jour de vacances a le fond `--color-holiday-bg` et un bord
gauche de 3px en `--color-holiday`.

Un jour modifié à la main montre un bouton discret « ↺ » (retour au template),
avec une confirmation.

### Bandeau et écrans

Trois écrans : la quinzaine, les templates (adresse `#templates`) et le solde
initial avec l'export (adresse `#solde`). Dans le bandeau, à droite, des liens à
l'apparence d'un bouton secondaire, à côté de « Se déconnecter » : « Templates »
et « Solde et export » sur la quinzaine, « ← Quinzaine » sur les autres écrans.

L'écran du solde montre un titre comme celui d'une semaine, puis le champ du
solde initial et le bouton d'export.

L'écran des templates montre « Template normal » puis « Template vacances »,
chacun avec un titre comme celui d'une semaine, cinq cartes de jour puis le total
de la semaine.

## Mise en page adaptative

Un seul point de rupture : **640px**.

- Au-dessus : un jour par ligne, créneaux côte à côte.
- En dessous : créneaux empilés, total à côté du nom du jour, zones tactiles
  d'au moins 44px.

## Accessibilité

- Contraste d'au moins 4,5:1 pour le texte, 3:1 pour les contours de champs.
- Focus visible : contour de 2px en `--color-primary`.
- Tout champ a un libellé ; tout bouton sans texte a un `aria-label`.

## Langue

Interface en français. Durées au format `h:mm`, dates en toutes lettres courtes
(« lundi 4 janv. »).
