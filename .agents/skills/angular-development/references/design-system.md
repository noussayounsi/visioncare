
# VisionCare — Design System

## Identité (issue de la maquette existante)
Calme, clinique sans froideur, éditorial. Un seul moment « mémorable » par écran, le reste reste sobre.

| Token | Valeur | Usage |
|---|---|---|
| `--vc-forest` | `#17403B` | Texte fort, boutons primaires, logo |
| `--vc-terracotta` | `#D4784F` | Accent (idée clé du titre, liens actifs, alertes douces) |
| `--vc-mint` | `#E4EEE4` | Surfaces secondaires, pastilles, cercle du héros |
| `--vc-sage` | `#F3F6F1` | Fond de page |
| `--vc-paper` | `#FDFCFA` | En-tête, cartes |
| `--vc-muted` | `#5E6F69` | Texte secondaire (contraste ≥ 4.5:1 sur sage) |

Fichier prêt à l'emploi : `assets/tokens.css`. L'importer en premier, ne jamais coder une couleur en dur.

## Typographie
- **Titres** : serif à fort contraste (`Gelasio`, repli `Georgia`), graisse 400, interlignage 1.05–1.15. L'italique terracotta sert à *une* idée par page, pas à chaque titre.
- **Texte & UI** : `DM Sans` 400/500/700, interlignage 1.6, **max 62ch** par ligne.
- Échelle fluide via `clamp()` (voir tokens). Pas de MAJUSCULES espacées sur chaque section : réserver aux étiquettes qui classent vraiment.

## Mise en page
- Grille 12 colonnes, gouttière 24 px, conteneur max 1200 px, marges `var(--vc-gutter)`.
- Héros : colonne texte `minmax(0, 560px)` + visuel `1fr`. **Aucun élément décoratif ne chevauche du texte ni ne déborde du viewport** (`overflow: clip` sur le héros, `min-width: 0` sur les enfants de grille).
- Boutons : `white-space: nowrap`, `min-height: 48px`, flèche SVG alignée (jamais de retour à la ligne entre libellé et flèche).
- Rayons : 999px actions, 20px cartes, 12px champs. Hiérarchiser — ne pas tout arrondir pareil.

## Composants à fournir (états obligatoires)
Bouton (primary / soft / ghost : repos, hover, focus-visible, disabled, loading) · Champ + erreur · Chip filtrable (`aria-pressed`) · Carte lunettes · Modale · Tiroir de comparaison · Tableau d'admin · Toast · Skeleton · État vide (une phrase + une action).

## Motion
- Une **séquence d'entrée** à l'arrivée sur l'accueil ; pas de fade-up sur toutes les sections.
- Le mouvement répond à une action : ouverture de modale, ajout au comparateur, validation d'un test.
- Durées 120–240 ms, easing `var(--vc-ease)`.
- `prefers-reduced-motion: reduce` : supprimer animations non essentielles.

## Moment signature : « la mise au point »
Sur l'accueil, le texte dans les verres est flou et gagne en netteté selon la position du pointeur (ou d'un curseur au clavier). C'est la métaphore du produit. Ne pas la répéter ailleurs.

## Accessibilité (plancher non négociable)
Contrastes AA · `:focus-visible` terracotta 3 px · cibles ≥ 44 px · libellés explicites sur chaque champ · `aria-live="polite"` pour résultats de tests et réponses du chat · alternative textuelle à toute visualisation (graphiques, œil 3D) · couleur jamais seule porteuse de sens.

## Checklist avant livraison
1. Aucune couleur/rayon/ombre hors tokens.
2. 360 / 768 / 1024 / 1440 px sans scroll horizontal.
3. Tabulation complète possible.
4. Capture relue : un seul point focal par écran.
