#!/usr/bin/env python3
"""Agent de bench (Claude + recherche web) : une fois par jour, cherche sur tout le web
  - le boîtier au meilleur rapport qualité/prix, livrable en France ;
  - le ventirad au meilleur rapport qualité/prix, payable avec la carte Illicado ;
  - la RX 9070 XT neuve la moins chère, livrable en France ;
  - l'écran 27 pouces 1440p au meilleur rapport qualité/prix, livrable en France.
Écrit agent.json, lu par l'onglet Prix > Agent IA de la page.

Chaque mission se fait en deux temps : une recherche libre (recherche et lecture de pages web
côté serveur), puis une mise en forme JSON stricte de ce rapport, sans outil.
Clé : variable ANTHROPIC_API_KEY (secret du dépôt).
Usage : python3 scripts/bench_agent.py [boitier|ventirad|gpu|ecran ...]"""
import datetime, json, sys
from pathlib import Path

import anthropic

OUT = Path(__file__).resolve().parent.parent / "agent.json"
MODEL = "claude-opus-5-5"
# Prix publics par million de jetons et par recherche, pour estimer le coût d'un passage.
PRIX_ENTREE, PRIX_SORTIE, PRIX_CACHE, PRIX_RECHERCHE = 4.0, 20.0, 0.20, 0.01

CONFIG = """Configuration du PC (ne change pas) :
- Processeur Intel Core i5-14600KF (LGA1700, jusqu'à 181 W), carte mère B760 ATX, DDR5.
- Alimentation Corsair CX750 (750 W), carte graphique visée : AMD Radeon RX 9070 / 9070 XT.
- Boîtier retenu pour l'instant : HYTE Y60 (119 € sur Amazon.fr), limites : carte graphique 375 mm
  de long et 75 mm d'épaisseur, ventirad 160 mm de haut. Il est livré sans ventilateurs supplémentaires utiles.
- Ventirad retenu pour l'instant : DeepCool AG400 Digital Plus (152,7 mm, 35 € chez Darty en magasin).
- Écran retenu pour l'instant : MSI MAG 274QF X24 (27 pouces, 1440p, 240 Hz, 169,90 € chez Grosbill).
- L'acheteur habite en France. Il aime le RGB et les boîtiers vitrés type aquarium."""

REGLES = """Règles communes :
- Cherche vraiment large : grands sites français (Amazon.fr, LDLC, Materiel.net, Alternate.fr, TopAchat,
  Grosbill, Cdiscount, Fnac, Boulanger, Darty, Rue du Commerce, Rakuten, Back Market pour le neuf seulement si
  vendu neuf), sites étrangers qui livrent en France (Amazon.de/.it/.es, Alternate.de, Mindfactory, Caseking,
  Proshop, Galaxus, Alza, etc.), comparateurs (Idealo.fr, LeDénicheur, Geizhals, Dealabs pour les promos du moment).
- Vérifie chaque prix sur la fiche produit elle-même (lis la page), pas seulement dans un résultat de recherche.
- Un produit ne compte que s'il est neuf, en stock (ou expédié sous quelques jours) et livrable en France.
  Indique le prix livré en France (frais de port inclus) quand tu peux le lire ; sinon dis que les frais sont inconnus.
- Pour juger la qualité, appuie-toi sur des tests sérieux (Hardware Unboxed, Gamers Nexus, TechPowerUp,
  Les Numériques, Tom's Hardware, rtings.com, Monitors Unboxed, etc.) et cite-les.
- N'invente jamais un prix, un stock ou une caractéristique. Si tu ne l'as pas lu, dis-le.
- Termine par un rapport en français : le meilleur choix, 2 à 4 alternatives classées, et pour chacun
  le nom exact, le prix, le site, l'URL de la fiche, le stock, la livraison, et pourquoi c'est un bon rapport qualité/prix."""

MISSIONS = {
    "boitier": {
        "titre": "Boîtier",
        "consigne": """Mission : trouve le boîtier PC moyen tour ATX au meilleur rapport qualité/prix, achetable n'importe où
mais livrable en France. Compare-le au HYTE Y60 à 119 €.
Critères, dans l'ordre : compatibilité (ATX, carte graphique d'au moins 340 mm, ventirad d'au moins 155 mm),
qualité de refroidissement mesurée dans des tests, finition et vitrage (style aquarium apprécié), nombre de
ventilateurs fournis (sinon compte 30 à 60 € de ventilateurs en plus dans le coût réel), puis prix livré.""",
    },
    "ventirad": {
        "titre": "Ventirad (carte Illicado)",
        "consigne": """Mission : trouve le ventirad processeur au meilleur rapport qualité/prix qu'on peut payer avec la carte
cadeau Illicado. Seules comptent les enseignes Illicado en ligne : Amazon.fr, Boulanger, Cdiscount, Fnac,
Électro Dépôt (et Darty seulement en magasin, à signaler comme tel). Vérifie si d'autres enseignes Illicado
vendent des ventirads en ligne, en partant de la liste officielle des enseignes sur illicado.com.
Sur Amazon.fr et Cdiscount, préfère les offres vendues ou expédiées par l'enseigne elle-même et signale les
vendeurs tiers. Contraintes : socket LGA1700, hauteur 160 mm maximum (HYTE Y60), refroidir correctement
un i5-14600KF (181 W) d'après des tests. Compare au DeepCool AG400 Digital Plus à 35 €.
Le RGB est un plus, pas une obligation.""",
    },
    "gpu": {
        "titre": "RX 9070 XT",
        "consigne": """Mission : trouve la AMD Radeon RX 9070 XT neuve la moins chère livrable en France, tous modèles
partenaires confondus (Sapphire, PowerColor, XFX, ASRock, ASUS, Gigabyte, MSI...). Fouille le plus de sites
possible, France et étranger. Pour chaque offre, vérifie la longueur et l'épaisseur de la carte : elle doit
faire au plus 375 mm de long et 75 mm d'épaisseur (HYTE Y60), et se brancher sur une alimentation 750 W
(connecteurs 8 broches PCIe préférés à 12V-2x6). Classe les offres par prix livré en France, du moins cher
au plus cher, et signale les cartes très bruyantes ou mal notées dans les tests.""",
    },
    "ecran": {
        "titre": "Écran 27\" 1440p",
        "consigne": """Mission : trouve l'écran 27 pouces 1440p (2560x1440) au meilleur rapport qualité/prix, livrable en France,
pour jouer avec une RX 9070 XT. Critères : dalle (IPS rapide ou QD-OLED/OLED si le prix le permet), fréquence
(165 Hz minimum, 180 à 240 Hz idéal), temps de réponse et qualité mesurés par des tests (rtings.com,
Monitors Unboxed, Les Numériques), FreeSync, puis prix livré. Compare au MSI MAG 274QF X24 à 169,90 €.""",
    },
}

SCHEMA_OFFRE = {
    "type": "object",
    "properties": {
        "nom": {"type": "string"},
        "prix": {"type": ["number", "null"], "description": "Prix en euros lu sur la fiche, null si non lu"},
        "port": {"type": ["number", "null"], "description": "Frais de port vers la France, null si inconnus"},
        "site": {"type": "string"},
        "url": {"type": ["string", "null"]},
        "stock": {"type": "string", "description": "en stock, sous X jours, inconnu..."},
        "livraison_france": {"type": "string"},
        "points_forts": {"type": "string"},
        "points_faibles": {"type": "string"},
        "sources_tests": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["nom", "prix", "port", "site", "url", "stock", "livraison_france",
                 "points_forts", "points_faibles", "sources_tests"],
    "additionalProperties": False,
}
SCHEMA = {
    "type": "object",
    "properties": {
        "resume": {"type": "string", "description": "Deux ou trois phrases : le verdict"},
        "meilleur": SCHEMA_OFFRE,
        "alternatives": {"type": "array", "items": SCHEMA_OFFRE},
        "compare_au_choix_actuel": {"type": "string"},
        "avertissements": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["resume", "meilleur", "alternatives", "compare_au_choix_actuel", "avertissements"],
    "additionalProperties": False,
}

TOOLS = [
    {"type": "web_search_20260318", "name": "web_search", "max_uses": 20,
     "user_location": {"type": "approximate", "country": "FR", "timezone": "Europe/Paris"}},
    {"type": "web_fetch_20260318", "name": "web_fetch", "max_uses": 25},
]


def cout(u):
    """Coût estimé d'une réponse, en dollars."""
    if not u:
        return 0.0
    st = getattr(u, "server_tool_use", None)
    rech = (getattr(st, "web_search_requests", 0) or 0) if st else 0
    return ((u.input_tokens or 0) * PRIX_ENTREE + (u.cache_creation_input_tokens or 0) * PRIX_ENTREE * 1.25
            + (u.cache_read_input_tokens or 0) * PRIX_CACHE + (u.output_tokens or 0) * PRIX_SORTIE) / 1e6 \
        + rech * PRIX_RECHERCHE


def rechercher(client, mission):
    """Recherche libre avec les outils web côté serveur. Renvoie (rapport texte, coût)."""
    system = "Tu es un acheteur de matériel PC expert et méticuleux, pour un particulier en France.\n\n" \
        + CONFIG + "\n\n" + REGLES
    messages = [{"role": "user", "content": mission["consigne"]
                 + f"\n\nDate du jour : {datetime.date.today().isoformat()}."}]
    total, container = 0.0, None
    for _ in range(8):  # reprises plafonnées après pause_turn
        extra = {"container": container} if container else {}
        with client.messages.stream(
            model=MODEL, max_tokens=64000, system=system, messages=messages, tools=TOOLS,
            thinking={"type": "adaptive"}, output_config={"effort": "high"}, **extra,
        ) as stream:
            rep = stream.get_final_message()
        total += cout(rep.usage)
        if getattr(rep, "container", None):
            container = rep.container.id
        if rep.stop_reason == "refusal":
            raise RuntimeError(f"refus du modèle : {rep.stop_details}")
        if rep.stop_reason != "pause_turn":
            break
        messages.append({"role": "assistant", "content": rep.content})
    else:
        raise RuntimeError("recherche toujours en pause après 8 reprises")
    texte = "\n".join(b.text for b in rep.content if b.type == "text").strip()
    if not texte:
        raise RuntimeError(f"pas de rapport (arrêt : {rep.stop_reason})")
    return texte, total


def structurer(client, mission, rapport):
    """Met le rapport au format JSON strict, sans rien ajouter. Renvoie (dict, coût)."""
    rep = client.messages.create(
        model=MODEL, max_tokens=16000, output_config={"effort": "low", "format": {"type": "json_schema", "schema": SCHEMA}},
        messages=[{"role": "user", "content":
                   f"Voici un rapport d'achat ({mission['titre']}). Transcris-le fidèlement dans le format demandé, "
                   "en français, sans rien inventer : un prix, une URL ou un stock absent du rapport vaut null ou "
                   "« inconnu ».\n\n<rapport>\n" + rapport + "\n</rapport>"}],
    )
    if rep.stop_reason == "refusal":
        raise RuntimeError(f"refus du modèle : {rep.stop_details}")
    texte = next(b.text for b in rep.content if b.type == "text")
    return json.loads(texte), cout(rep.usage)


def main():
    noms = sys.argv[1:] or list(MISSIONS)
    ancien = json.loads(OUT.read_text()) if OUT.exists() else {}
    res = {"updated": None, "model": MODEL, "cout_usd": 0.0, "missions": ancien.get("missions", {})}
    client = anthropic.Anthropic()
    total, erreurs = 0.0, 0
    for cle in noms:
        m = MISSIONS[cle]
        print(f"== {m['titre']}", flush=True)
        try:
            rapport, c1 = rechercher(client, m)
            data, c2 = structurer(client, m, rapport)
            data.update(titre=m["titre"], verifie=datetime.datetime.now(datetime.timezone.utc)
                        .isoformat(timespec="seconds"), cout_usd=round(c1 + c2, 2), erreur=None)
            res["missions"][cle] = data
            total += c1 + c2
            print(f"   {data['meilleur']['nom']} : {data['meilleur']['prix']} € ({data['meilleur']['site']}), "
                  f"coût ~{c1 + c2:.2f} $", flush=True)
        except (anthropic.APIError, RuntimeError, ValueError, StopIteration) as e:
            erreurs += 1
            print(f"   échec : {e}", file=sys.stderr, flush=True)
            prev = res["missions"].get(cle) or {"titre": m["titre"]}
            prev["erreur"] = f"Dernier passage en échec : {str(e)[:300]}"
            res["missions"][cle] = prev
    res["updated"] = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    res["cout_usd"] = round(total, 2)
    OUT.write_text(json.dumps(res, ensure_ascii=False, indent=1) + "\n")
    print(f"Coût estimé du passage : {total:.2f} $")
    if erreurs == len(noms):
        sys.exit(1)


if __name__ == "__main__":
    main()
