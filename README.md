# Bench PC

Appli web installable pour préparer l'achat d'un PC 4K : paliers de cartes graphiques, bench, goulot d'étranglement, « Ma config » et prix.

Page : https://hbenguemalet.github.io/bench-pc/

- `index.html`, `app.js`, `config.js`, `data.js` : l'appli.
- `pc3d.js` : vue 3D du PC dans l'onglet Objectif (maquette à l'échelle des pièces du panier, couleurs et effets RGB réglables). Three.js r170 est hébergé dans `vendor/three/` (licence MIT) et chargé seulement à l'ouverture de l'onglet.
- `classement.js` : classement des 48 cartes graphiques (FPS moyens, sans et avec ray tracing, 1080p / 1440p / 4K) lu sur le GPU Benchmarks Hierarchy de Tom's Hardware ; onglet Bench.
- `agent.json` : le bench complet refait chaque jour par l'agent IA (9 pièces + panier optimisé pour la carte Illicado), via une session Claude Code planifiée, sans clé API. Consignes et format dans `AGENT.md`.
- `prices.json`, `tarifs.json` : prix relevés automatiquement toutes les heures par `.github/workflows/bench-prix.yml` (scripts dans `scripts/`).

Historique repris de `hbenguemalet.github.io/bench-pc/`.
