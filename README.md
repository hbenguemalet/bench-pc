# Bench PC

Appli web installable pour préparer l'achat d'un PC 4K : paliers de cartes graphiques, bench, goulot d'étranglement, « Ma config » et prix.

Page : https://hbenguemalet.github.io/bench-pc/

- `index.html`, `app.js`, `config.js`, `data.js` : l'appli.
- `agent.json` : recommandations de l'agent IA (Claude + recherche web), une fois par jour par `.github/workflows/bench-agent.yml` (`scripts/bench_agent.py`) : boîtier, ventirad payable avec la carte Illicado, RX 9070 XT la moins chère livrable en France, écran 27" 1440p. Nécessite le secret `ANTHROPIC_API_KEY`.
- `prices.json`, `tarifs.json` : prix relevés automatiquement toutes les heures par `.github/workflows/bench-prix.yml` (scripts dans `scripts/`).

Historique repris de `hbenguemalet.github.io/bench-pc/`.
