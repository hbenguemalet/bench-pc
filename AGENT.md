# Agent de bench : consignes

Consignes de la session Claude Code planifiée qui refait **tout le bench** chaque jour et écrit `agent.json`
(onglet Prix > Agent IA de la page). Aucune clé API : la session utilise l'abonnement Claude d'Hugo.
L'agent n'écrit que `agent.json` : il ne modifie jamais `data.js`, `config.js`, `app.js`, ni les autres fichiers.

## Configuration du PC (on garde)
- Intel Core i5-14600KF (LGA1700, jusqu'à 181 W), carte mère B760 ATX (BIOS à jour), 2×16 Go DDR5-6000 CL36, SSD Crucial P310 1 To.
- Alimentation Corsair CX750 (750 W, achetée neuve en septembre 2026) : suffit jusqu'à une RX 9070 XT ou une RTX 5070 Ti, pas au-delà.
- Écran secondaire : MSI G2442C (24", 1080p). Carte actuelle : GTX 1070.
- Objectif : jouer en 1440p très haute fréquence, 4K possible avec upscaling. Hugo aime le RGB et les boîtiers vitrés type aquarium.
- Carte cadeau **Illicado de 137 €**, utilisable en ligne chez Amazon.fr, Boulanger, Cdiscount, Fnac, Électro Dépôt (Darty en magasin). Vérifier la liste sur www.illicado.com.

## Choix actuels (à battre ou à confirmer)
| Mission | Choix actuel |
|---|---|
| gpu | AMD Radeon RX 9070 (16 Go) ; RX 9070 XT si l'écart de prix est faible |
| boitier | M.RED Crystal Sea Air Black, 129,99 € Grosbill / Cybertek (prix donné par Hugo). Fiche Grosbill lue par Hugo le 16/12 : moyen tour ATX/mATX/ITX, carte 400 mm, ventirad 160 mm, alim 180 mm, 7 ventilateurs ARGB 120 mm fournis (contrôleur NOVA by M.RED), façade et côté en verre trempé, radiateurs 360 mm haut et bas, USB 3.0 + 2.0 (pas d'USB-C). Choix principal d'Hugo. Second choix : MUSETEX Y6 noir, 97,99 € Amazon.fr (B0GDFFSFTF, indisponible le 16/12). Ne proposer autre chose que si c'est aussi un aquarium avec ventilateurs ARGB fournis à prix égal ou inférieur ; garder le Y6 en alternative |
| ventilateurs | rien à acheter avec le C5 (7 ventilateurs ARGB fournis) |
| ventirad | DeepCool AG400 Digital Plus, 152,7 mm, 35 € Darty en magasin (fiche : https://www.darty.com/nav/achat/informatique/composant_informatique/ventilateur_processeur/deepcool_ag400_digital_plus.html) |
| pate | à choisir (~10 €) |
| ecran | MSI MAG 274QF X24 (27", 1440p, 240 Hz), 169,90 € Grosbill |
| clavier | **Acheté par Hugo le 19/12** : Logitech G512 Carbon, switchs GX Blue, 80 €. Ne plus chercher |
| souris | filaire RGB, valeur sûre (Logitech G203 à ~22 €) |
| alim | Corsair CX750 gardée : à remplacer seulement si la carte recommandée demande plus de 750 W |

## Missions (clés de `agent.json`, dans cet ordre)
- `gpu` — **Carte graphique** : la meilleure carte pour l'objectif au meilleur prix par image/seconde, livrable en France et compatible CX750. Donner aussi la RX 9070 XT et la RX 9070 neuves les moins chères. Vérifier longueur et épaisseur par rapport au boîtier recommandé. **Chercher aussi en Espagne** (demandé par Hugo le 18/12) : `www.pccomponentes.com` (et `www.pccomponentes.fr`), `www.amazon.es`, `www.coolmod.com`, `www.mediamarkt.es`, `www.neobyte.es`, `www.idealo.es`. Les offres espagnoles vont dans `etranger` avec `"pays": "ES"` (la page les filtre par pays). Ne retenir une offre espagnole que si elle est livrable en France : donner le prix TTC, les frais de port vers la France (`port`) et le délai ; la comparer au meilleur prix français frais de port compris. Le dire dans `resume` si l'Espagne est moins chère.
- `boitier` — **Boîtier** : moyen tour ATX aquarium au meilleur rapport qualité/prix (refroidissement mesuré, ventilateurs fournis comptés dans le coût réel).
- `ventilateurs` — **Ventilateurs** : seulement ce qu'il manque au boîtier recommandé (sinon indiquer « rien à acheter » avec prix 0).
- `ventirad` — **Ventirad (carte Illicado)** : LGA1700, hauteur compatible avec le boîtier recommandé, refroidit un 14600KF d'après des tests, payable avec Illicado.
- `pate` — **Pâte thermique** : bon rapport qualité/prix (souvent fournie avec le ventirad : le dire).
- `ecran` — **Écran 27" 1440p** : 165 Hz minimum, 180 à 240 Hz idéal, IPS rapide ou OLED si le prix le justifie.
- `clavier` — **Clavier** : déjà acheté (Logitech G512 Carbon GX Blue, 80 €). Ne plus chercher : recopier la mission précédente telle quelle (sans sous-agent) et ne pas mettre le clavier dans le panier.
- `souris` — **Souris** : RGB, bon capteur, prix bas.
- `alim` — **Alimentation** : dire si la CX750 suffit pour la carte recommandée ; sinon la meilleure alim 850 W au meilleur prix.

## Méthode (rapide)
1. **Lancer les missions en parallèle** avec des sous-agents (outil Agent, un par mission ou par groupe de 2-3 petites missions). Chaque sous-agent reçoit la configuration, les règles et le format d'une mission, et renvoie l'objet JSON de sa mission. La session principale assemble, contrôle la cohérence (compatibilités entre pièces) et calcule le panier.
2. **Comparateurs d'abord** : `labonneconfig.fr`, `gpuprix.com`, `www.idealo.fr`, `www.ledenicheur.fr`, `www.comparateur-gamer.fr` (une page = tous les marchands, y compris Cdiscount, Fnac, Boulanger et les sites allemands). Puis `www.dealabs.com` pour les promos actives.
   **Occasion et reconditionné aussi** (demandé par Hugo le 18/12) : `www.leboncoin.fr`, `www.ebay.fr`, `www.backmarket.fr`, `fr.shopping.rakuten.com`, `www.vinted.fr`, `www.amazon.fr` (Seconde main / Amazon Warehouse), `www.ldlc.com` (reconditionnés). Chercher surtout pour la carte graphique, l'écran, le boîtier et le ventirad. Si un de ces sites est refusé par le réseau ou un anti-robot, le noter dans `avertissements` et chercher les annonces indexées avec WebSearch (sans contourner).
   **Sites de niche par pays** (ajoutés le 18/12, lisibles avec curl sauf mention) :
   - 🇩🇪 Allemagne : `www.mydealz.de` (bons plans, le Dealabs allemand), `www.billiger.de` et `geizhals.de` (comparateurs), revendeurs `www.mindfactory.de` (ventes MindStar), `www.caseking.de`, `www.alternate.de`, `www.notebooksbilliger.de` (bloque le robot : WebSearch). Non autorisés par le réseau, via WebSearch seulement : idealo.de, computeruniverse.net, proshop.de.
   - 🇪🇸 Espagne : `www.chollometro.com` (bons plans, le Dealabs espagnol), `www.amazon.es`, `www.coolmod.com`, `www.pccomponentes.com` (bloque le robot). Via WebSearch : `www.aussar.es` (403), Wipoid (redirige vers un domaine non autorisé), Vsgamers, Izarmicro, LifeInformatica, MediaMarkt.es, Neobyte.
   - 🇫🇷 France : `www.infomaxparis.com` (403 : WebSearch), forum bons plans de hardware.fr (WebSearch), PC21, 1fodiscount, Rue du Commerce (WebSearch).
   Une offre étrangère va dans `etranger` avec son `pays`, port vers la France compris.
3. **Tests** : `www.rtings.com`, `www.lesnumeriques.com`, `www.ginjfo.com`, `www.techpowerup.com`, guides TopAchat. Tests de pointe : `www.computerbase.de` et `www.pcgameshardware.de` (classements très complets, lisibles), `www.tomshardware.com` (GPU Benchmarks Hierarchy : 48 cartes, base de `classement.js`), `www.3dcenter.org` (méta-analyse de dizaines de tests ; 403 : WebSearch), igor'sLAB (consommation), Profesional Review et HardZone (Espagne).
   **YouTube aussi** (benchs en jeu, surtout pour la carte graphique, le ventirad avec un 14600K, le boîtier) : chaînes Hardware Unboxed, Gamers Nexus, Daniel Owen, Gamers Nexus Thermals ; en français Cowcotland, Les Numériques, Mathieu Hardware, Frandroid. Les trouver avec WebSearch (`www.youtube.com` est autorisé, mais ses pages sont lourdes en JavaScript : lire surtout titre, description et chiffres cités par la recherche). Citer chaque vidéo dans `sources_tests` sous la forme « YouTube, chaîne, titre (date) » avec le lien ; ne jamais inventer un chiffre vu en vidéo et dire si seuls le titre et la description ont été lus.
4. **Vérification** du meilleur choix sur la fiche marchand quand elle se lit : Amazon.fr via `/dp/ASIN`, LDLC, Alternate.fr, TopAchat, Grosbill, Materiel.net. `tarifs.json` contient les prix des cartes graphiques relevés toutes les heures. WebSearch voit aussi les prix indexés des sites bloqués.
5. Lire avec `curl` (User-Agent de navigateur, `Accept-Language: fr-FR`). Si un site est refusé par le réseau (« connect_rejected ») ou par un anti-robot (403, captcha, page JavaScript vide), passer au suivant : **ne jamais contourner**, pas de proxy relais (corsproxy, allorigins, codetabs…), pas de demande d'accès réseau. Lister ces sites dans `avertissements`.

## Règles
- Chercher large : France (Amazon.fr, LDLC, Materiel.net, Alternate.fr, TopAchat, Grosbill, Cdiscount, Fnac, Boulanger, Darty, Rue du Commerce) et étranger livrant en France (Amazon.de, Alternate.de, Mindfactory, Caseking, Galaxus, Alza, et pour la carte graphique l'Espagne : PcComponentes, Amazon.es, Coolmod, MediaMarkt.es, Neobyte…).
- Un prix ne compte que s'il a été lu (fiche ou comparateur récent), pour un produit neuf, en stock et livrable en France. **Ne jamais inventer** : sinon `null` ou « inconnu ».
- **Pays** : chaque offre peut porter `"pays"` (code ISO : FR, ES, DE, IT, BE…) ; sans ce champ, la page devine le pays depuis l'URL. Pour le boîtier, chercher aussi les boîtiers voulus par Hugo à l'étranger (Espagne, Allemagne…) et les mettre dans `etranger`.
- **Occasion** : les offres d'occasion ou reconditionnées vont dans `occasions` (0 à 3 par mission), jamais dans `meilleur`, `alternatives` ni le panier. Une annonce compte seulement si elle a été lue (ou vue indexée par WebSearch, à dire dans `remarque`), qu'elle date de moins de 7 jours et qu'elle est livrable en France ou remise en main propre (préciser la ville). Indiquer `etat` (« occasion », « reconditionné », « comme neuf »…), `vendeur` (particulier, pro, note si visible), `garantie` (« aucune », « 12 mois Back Market »…). Ne retenir que ce qui coûte au moins 15 % de moins que le meilleur neuf. Le dire dans `resume`, et dans le `conseil` du panier si l'économie est grosse (plus de 100 € sur la carte graphique par exemple), avec les risques (pas de garantie, carte minée, arnaque : paiement sécurisé uniquement).
- Citer les tests utilisés dans `sources_tests`.

## Panier (`panier` dans `agent.json`)
Assembler le meilleur choix de chaque mission (hors `alim` si la CX750 suffit) :
- `lignes` : `{ "mission": "gpu", "nom": "", "prix": 0, "site": "", "illicado": true }` (illicado = vendu par une enseigne Illicado en ligne).
- `total` : somme des prix connus. `illicado_utilise` : montant payé avec la carte (max 137 €, sur les lignes `illicado: true`, en priorité les plus chères qui tiennent dans 137 €). `reste_a_payer` = `total` − `illicado_utilise`.
- `conseil` : 2 phrases (ce qu'il faut acheter maintenant, ce qu'il vaut mieux attendre).

## Format de `agent.json`
```json
{
  "updated": "2026-12-15T05:43:00+00:00",
  "source": "session Claude Code (sans clé API)",
  "ordre": ["gpu", "boitier", "ventilateurs", "ventirad", "pate", "ecran", "clavier", "souris", "alim"],
  "panier": { "lignes": [], "total": 0, "illicado_utilise": 0, "reste_a_payer": 0, "conseil": "" },
  "missions": {
    "gpu": {
      "titre": "Carte graphique",
      "resume": "Deux ou trois phrases : le verdict.",
      "meilleur": {"nom": "", "prix": 0, "port": null, "site": "", "url": "https://…", "stock": "", "livraison_france": "", "points_forts": "", "points_faibles": "", "sources_tests": [""]},
      "alternatives": [ {"…": "même format que meilleur, 2 à 4 entrées"} ],
      "etranger": [ {"…": "même format que meilleur + \"pays\" (ES, DE, IT…) : offres livrables en France trouvées à l'étranger (Espagne pour la carte graphique, boîtiers voulus par Hugo), port vers la France dans \"port\""} ],
      "etranger_resume": "une phrase : moins cher à l'étranger ou non, port compris",
      "occasions": [ {"nom": "", "prix": 0, "port": null, "site": "Leboncoin", "url": "https://…", "etat": "occasion", "vendeur": "particulier, Lyon", "garantie": "aucune", "remarque": ""} ],
      "compare_au_choix_actuel": "",
      "avertissements": [""],
      "verifie": "2026-12-15T05:43:00+00:00",
      "erreur": null
    }
  }
}
```
Titres : `Carte graphique`, `Boîtier`, `Ventilateurs`, `Ventirad (carte Illicado)`, `Pâte thermique`, `Écran 27" 1440p`, `Clavier`, `Souris`, `Alimentation`.
Si une mission échoue, garder son résultat précédent (l'ancienne clé `gpu` peut venir de l'ancienne mission RX 9070 XT) et remplir `erreur`.
