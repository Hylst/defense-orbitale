# Défense Orbitale

Protégez six mégapoles, interceptez les ogives et améliorez vos batteries entre les vagues. Un jeu de défense cyberpunk au clavier, à la souris ou au doigt.

Jeu HTML5 autonome, jouable dans le navigateur, sans compte et sans serveur de jeu.

## Commandes

Clic gauche pour tirer depuis la base la plus proche ; touches 1, 2 et 3 pour choisir une base.

## Technique

React 19, TypeScript, Vite et Tailwind CSS 4. Le build est mono-fichier grâce à `vite-plugin-singlefile`. Les sons sont synthétisés en Web Audio. Aucune ressource externe n'est chargée au runtime.

## Build

```bash
npm ci
npm run build
```

Le build est produit dans `dist/` et se publie sur https://games.hylst.fr/defense-orbitale/.

## Licence

AGPL-3.0-or-later. Voir `LICENSE`.

## Crédits

Geoffroy Streit (Hylst), avec l'aide d'une IA.
