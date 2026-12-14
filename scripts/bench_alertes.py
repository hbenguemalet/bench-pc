#!/usr/bin/env python3
"""Compare les relevés (prices.json, tarifs.json) à la version commitée juste avant, et écrit alertes.md
s'il y a une baisse d'au moins 3 % ou un retour en stock. Le workflow poste alors un commentaire sur un
ticket GitHub : l'appli GitHub Mobile envoie la notification. Sans IA, sans coût de jetons."""
import json, os, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SEUIL = 0.03
SITE = "https://hbenguemalet.github.io/bench-pc/"
NOMS = {"gpu": "Carte graphique", "alt": "Carte alternative", "cooler": "DeepCool AG400 Digital Plus", "fans": "Ventilateurs", "case": "HYTE Y60"}
CARTES = {"p1-gpu": "MSI RTX 5070 Ti VENTUS 3X OC", "p1-alt": "Zotac RTX 5070 Ti SOLID OC SFF", "p2-gpu": "Zotac RTX 5080 SOLID CORE OC",
          "p2-alt": "ASUS PRIME RTX 5080 OC", "p3-gpu": "MSI RTX 5090 VENTUS 3X OC",
          "ecran-aoc": "Écran AOC Q27G42XE", "ecran-iiyama": "Écran iiyama G2741QSU", "ecran-asus": "Écran ASUS VG27AQE5A",
          "ecran-msi": "Écran MSI MAG 274QF X24", "ecran-oled": "Écran AOC Q27G41ZDF (QD-OLED)"}

def eur(x):
    return f"{x:,.2f}".replace(",", " ").replace(".", ",").replace(",00", "") + " €"

def avant(path):
    r = subprocess.run(["git", "show", f"HEAD:{path}"], cwd=ROOT, capture_output=True, text=True)
    return json.loads(r.stdout) if r.returncode == 0 and r.stdout.strip() else None

def apres(path):
    try:
        return json.loads((ROOT / path).read_text())
    except Exception:
        return None

def alertes_prix(old, new):
    out = []
    for k, n in (new or {}).get("items", {}).items():
        o = (old or {}).get("items", {}).get(k)
        if not o or o.get("source") != "site" or n.get("source") != "site" or k.endswith("-psu"):
            continue  # alims : lien partagé entre 3 puissances, relevé non fiable
        nom = CARTES.get(k) or NOMS.get(k.split("-", 1)[1], k)
        if n["price"] <= o["price"] * (1 - SEUIL):
            pct = (1 - n["price"] / o["price"]) * 100
            out.append(f"- **{nom}** : {eur(o['price'])} → **{eur(n['price'])}** (−{pct:.1f} %) · [voir l'offre]({n['url']})")
        elif o.get("stock") is False and n.get("stock") is True:
            out.append(f"- **{nom}** est de nouveau **en stock** à {eur(n['price'])} · [voir l'offre]({n['url']})")
    return out

def meilleur(carte):
    best = None
    for o in (carte or {}).get("offres", []):
        m = o.get("meilleur")
        if m and (best is None or m["prix"] < best[0]):
            best = (m["prix"], o["site"], m["url"], m["nom"])
    return best

def alertes_tarifs(old, new):
    out = []
    for nom, c in (new or {}).get("cartes", {}).items():
        if not old or nom not in old.get("cartes", {}):
            continue
        a, b = meilleur(old["cartes"][nom]), meilleur(c)
        if b and not a:
            out.append(f"- **{nom}** : de nouveau en stock, dès **{eur(b[0])}** chez {b[1]} · [voir l'offre]({b[2]})")
        elif a and b and b[0] <= a[0] * (1 - SEUIL):
            pct = (1 - b[0] / a[0]) * 100
            out.append(f"- **{nom}** : meilleur prix {eur(a[0])} → **{eur(b[0])}** (−{pct:.1f} %) chez {b[1]} · [voir l'offre]({b[2]})")
    return out

def main():
    lignes = alertes_prix(avant("prices.json"), apres("prices.json")) \
        + alertes_tarifs(avant("tarifs.json"), apres("tarifs.json"))
    f = ROOT / "alertes.md"
    if lignes:
        f.write_text("@hbenguemalet baisse de prix ou retour en stock (seuil 3 %) :\n\n" + "\n".join(lignes) + f"\n\n[Ouvrir Bench PC]({SITE})\n")
    elif f.exists():
        f.unlink()
    print(len(lignes))
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a") as o:
            o.write(f"n={len(lignes)}\n")

if __name__ == "__main__":
    sys.exit(main())
