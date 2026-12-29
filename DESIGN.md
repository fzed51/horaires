# Design system — Horaires

Référence à suivre pour tout écran ou composant de l'application.

## Principes

1. **Lire d'abord.** Le solde et les totaux se voient sans chercher.
2. **Dense mais lisible.** Une semaine tient sur un écran d'ordinateur.
3. **Utilisable au téléphone.** Aucune barre de défilement horizontale à 360 px.
4. **Sobre.** La couleur sert à informer, pas à décorer.

## Couleurs

Le thème suit le réglage du système. Les composants utilisent uniquement ces
variables, jamais une valeur en dur.

| Variable | Rôle | Clair | Sombre |
|---|---|---|---|
| `--color-bg` | fond de page | `#f7f8fa` | `#121417` |
| `--color-surface` | cartes, champs | `#ffffff` | `#1c1f24` |
| `--color-border` | séparateurs décoratifs | `#d9dde3` | `#30353d` |
| `--color-border-strong` | contour des champs et boutons | `#7a828e` | `#6b737f` |
| `--color-text` | texte | `#1a1d21` | `#eceef1` |
| `--color-text-muted` | libellés, texte secondaire | `#59616c` | `#a3abb6` |
| `--color-primary` | action principale, focus | `#1d5fd1` | `#7aaaff` |
| `--color-on-primary` | texte sur la couleur principale | `#ffffff` | `#0b1a33` |
| `--color-holiday` | repère « vacances » | `#9a5800` | `#f0a94a` |
| `--color-holiday-bg` | fond « vacances » | `#fff3e0` | `#33270f` |
| `--color-positive` | écart positif | `#1b7a3d` | `#5ccf84` |
| `--color-negative` | écart négatif, erreur, suppression | `#b3261e` | `#ff8a80` |

- L'orange est réservé aux vacances.
- Vert et rouge sont réservés aux écarts, aux erreurs et à la suppression.
- Une couleur ne porte jamais seule une information : un écart garde son signe
  (`+0:45`, `-2:00`), une semaine de vacances garde son libellé.

## Typographie

- Police du système : `system-ui, sans-serif`. Aucune police à télécharger.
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
- Pas d'ombre : une bordure de 1px sépare les éléments.
- Largeur maximale de la page : 60rem.

## Composants

### Bouton

- **Principal** : fond `--color-primary`. Un seul par zone (« Se connecter »,
  « Appliquer »).
- **Secondaire** : fond `--color-surface`, bordure `--color-border-strong`.
- **Discret** : sans bordure (« + créneau », « ✕ »). Le « ✕ » est en
  `--color-negative` et porte un `aria-label`.
- Désactivé : opacité 0.5.

### Champ (heure, date, liste)

Libellé au-dessus, en `--font-xs` et `--color-text-muted`. Fond
`--color-surface`, bordure `--color-border-strong`.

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
