# Présentation

Déposer ici le support de soutenance.

## Support animé (`index.html`)

Ouvrir `index.html` dans Chrome ou Edge (double-clic, aucun serveur nécessaire).

- `→` / `Espace` / clic : diapositive suivante · `←` : précédente
- `F` : plein écran · `P` : lecture automatique (9 s par diapositive)
- `#8` à la fin de l’adresse : ouvrir directement la diapositive 8

L’arrière-plan est une scène Three.js (le même œil que dans l’application). Les polices viennent de Google Fonts ; hors connexion, des polices système les remplacent.

### Reconstruire après une modification de `src/deck.ts`

Depuis la racine du projet (PowerShell), avec les dépendances du frontend installées :

```powershell
$env:NODE_PATH = "$PWD\frontend\node_modules"
.\frontend\node_modules\.bin\esbuild presentation/src/deck.ts --bundle --minify --format=iife --target=es2020 --outfile=presentation/deck.bundle.js
```

L’ancien support (`presentation.html`, `VisionCare-presentation.pdf`) est conservé tel quel.
