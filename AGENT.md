# Agent de bench : consignes

Ce fichier sert de consignes à la session Claude Code planifiée qui met à jour `agent.json` une fois par jour.
Aucune clé API : la session utilise l'abonnement Claude d'Hugo.

## Configuration du PC (ne change pas)
- Intel Core i5-14600KF (LGA1700, jusqu'à 181 W), carte mère B760 ATX, DDR5.
- Alimentation Corsair CX750 (750 W). Carte graphique visée : AMD Radeon RX 9070 / 9070 XT.
- Boîtier retenu : HYTE Y60 (119 € sur Amazon.fr). Limites : carte graphique 375 mm de long et 75 mm d'épaisseur, ventirad 160 mm.
- Ventirad retenu : DeepCool AG400 Digital Plus (152,7 mm, 35 € chez Darty en magasin).
- Écran retenu : MSI MAG 274QF X24 (27", 1440p, 240 Hz, 169,90 € chez Grosbill).
- L'acheteur habite en France, aime le RGB et les boîtiers vitrés type aquarium.

## Missions
- `boitier` : boîtier moyen tour ATX au meilleur rapport qualité/prix, acheté n'importe où mais livrable en France. Compare au HYTE Y60. Critères : compatibilité (carte ≥ 340 mm, ventirad ≥ 155 mm), refroidissement mesuré dans des tests, finition et vitrage, ventilateurs fournis (sinon compter 30 à 60 € de plus), prix livré.
- `ventirad` : ventirad au meilleur rapport qualité/prix payable avec la carte Illicado. Seules comptent les enseignes Illicado en ligne : Amazon.fr, Boulanger, Cdiscount, Fnac, Électro Dépôt (Darty en magasin seulement). Préférer les offres vendues ou expédiées par l'enseigne, signaler les vendeurs tiers. LGA1700, 160 mm maximum, doit refroidir un i5-14600KF d'après des tests. Compare à l'AG400.
- `gpu` : RX 9070 XT neuve la moins chère livrable en France, tous modèles partenaires, France et étranger. 375 mm et 75 mm maximum, alimentation 750 W (8 broches PCIe de préférence). Classer par prix livré.
- `ecran` : écran 27" 1440p au meilleur rapport qualité/prix livrable en France pour une RX 9070 XT. 165 Hz minimum (180 à 240 Hz idéal), IPS rapide ou OLED si le prix le permet, qualité mesurée par des tests (rtings.com, Monitors Unboxed, Les Numériques). Compare au MSI MAG 274QF X24.

## Règles
- Chercher large : sites français (Amazon.fr, LDLC, Materiel.net, Alternate.fr, TopAchat, Grosbill, Cdiscount, Fnac, Boulanger, Darty, Rue du Commerce), étrangers qui livrent en France (Amazon.de, Alternate.de, Mindfactory, Caseking, Galaxus, Alza…), comparateurs (Idealo.fr, LeDénicheur, Geizhals, Dealabs).
- Un prix ne compte que s'il a été lu sur la fiche produit ou dans un comparateur récent, pour un produit neuf, en stock et livrable en France. Ne jamais inventer : sinon `null` ou « inconnu ».
- Pour juger la qualité, citer des tests sérieux.

## Format de `agent.json`
```json
{
  "updated": "2026-12-15T05:43:00+00:00",
  "missions": {
    "boitier": {
      "titre": "Boîtier",
      "resume": "Deux ou trois phrases : le verdict.",
      "meilleur": {"nom": "", "prix": 0, "port": null, "site": "", "url": "https://…", "stock": "", "livraison_france": "", "points_forts": "", "points_faibles": "", "sources_tests": [""]},
      "alternatives": [ {"…": "même format que meilleur, 2 à 4 entrées"} ],
      "compare_au_choix_actuel": "",
      "avertissements": [""],
      "verifie": "2026-12-15T05:43:00+00:00",
      "erreur": null
    }
  }
}
```
Titres : `Boîtier`, `Ventirad (carte Illicado)`, `RX 9070 XT`, `Écran 27" 1440p`.
Si une mission échoue, garder le résultat précédent et remplir `erreur`.
