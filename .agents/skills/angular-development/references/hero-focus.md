# Accueil « mise au point » — technique

Inspiration : lunettes posées devant un tableau d'optotypes flou. Ici, tout ce qui passe **dans les verres** est net, le reste est flou.

## Structure
```html
<div class="scene">                       <!-- container-type: inline-size ; aspect-ratio 4/5 -->
  <div class="chart" style="filter: blur(.95cqw)">…lettres…</div>   <!-- couche floue -->
  <div class="chart" id="sharp">…mêmes lettres…</div>                <!-- couche nette, masquée -->
  <svg class="gl" viewBox="0 0 240 100">…2 ellipses…</svg>           <!-- lunettes -->
</div>
```
- Tailles de lettres en `cqw` (unités du conteneur) : le tableau reste proportionné à toute largeur.
- La couche nette reçoit un **`mask-image`** de deux `radial-gradient(ellipse rx ry at x y, #000 96%, transparent 100%)`, un par verre. Les ellipses sont calculées en pixels depuis la taille de la scène : `rx = (46-3)/240 × largeurLunettes`, `ry = (40-3)/100 × hauteurLunettes` (le « -3 » retire la moitié du trait de monture).
- Les lunettes sont positionnées en `left/top` depuis le même centre (cx, cy) → masque et monture restent alignés.

## Mouvement
Cible (tx, ty) = position du pointeur bornée (x : 40–60 %, y : 25–78 %) ; boucle `requestAnimationFrame` avec lissage `c += (t - c) * .14`, arrêtée quand l'écart < 0,0008. Entrée : les lunettes glissent de 38 % à 50 % après 450 ms (unique mouvement autonome).

## Accessibilité
- Alternative clavier : `<input type="range">` « Déplacer les lunettes horizontalement ».
- `prefers-reduced-motion` : pas de lissage, position directe.
- Scène en `role="group"` avec `aria-label` ; couches décoratives en `aria-hidden`.
- Ne jamais utiliser le flou pour masquer de l'information utile.
