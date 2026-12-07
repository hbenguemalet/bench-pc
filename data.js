// Données du plan d'achat — relevé du 27/11/2026. Les prix changent vite : vérifier avant commande.
window.BENCH = {
  releve: "27/11/2026",
  actuel: { cpu: "Intel Core i5-14600KF", gpu: "GTX 1070 (8 Go)", psu: "Corsair CX750 (750 W)", ram: "Corsair Vengeance DDR5-6000 CL36 (2×16 Go)", carte: "Carte mère B760" },
  gardes: [
    ["Processeur", "i5-14600KF", "Suffisant pour le 4K : le GPU est le facteur limitant."],
    ["Carte mère", "B760", "BIOS déjà à jour : stabilité des 13e et 14e générations couverte."],
    ["Mémoire", "Corsair Vengeance 32 Go DDR5-6000 CL36", "Suffisant."],
    ["Stockage", "Crucial P310 1 To", "NVMe Gen4, 7 100 Mo/s : largement suffisant."]
  ],
  // Fiches constructeur (généralités), pas des mesures.
  gpus: [
    { nom: "GTX 1070", vram: 8, type: "GDDR5", bus: 256, w: 150, actuel: true },
    { nom: "RTX 5070 Ti", vram: 16, type: "GDDR7", bus: 256, w: 300 },
    { nom: "RTX 5080", vram: 16, type: "GDDR7", bus: 256, w: 360 },
    { nom: "RTX 5090", vram: 32, type: "GDDR7", bus: 512, w: 575 }
  ],
  paliers: [
    { id: 1, nom: "RTX 5070 Ti", sous: "16 Go · le bon rapport", cible: "~1 720 €", accent: "#8fd3ff",
      items: [
        { id: "p1-gpu", k: "Carte graphique", n: "MSI RTX 5070 Ti VENTUS 3X OC (16 Go)", lo: 1553, hi: 1553, s: "en stock, Alternate", u: "https://www.alternate.fr/MSI/GeForce-RTX-5070-Ti-16G-VENTUS-3X-OC-Carte-graphique/html/product/100111973" },
        { id: "p1-case", k: "Boîtier", n: "Montech AIR 903 MAX noir (4 ventilateurs 140 mm inclus)", lo: 76.9, hi: 76.9, s: "Alternate, pas en stock au relevé", u: "https://www.alternate.fr/Montech/AIR-903-MAX-bo%C3%AEtier-midi-tower/html/product/100047729" },
        { id: "p1-cooler", k: "Refroidissement CPU", n: "Thermalright Peerless Assassin 120 SE ARGB Blanc", lo: 49.99, hi: 49.99, s: "en stock, Topachat", u: "https://www.topachat.com/pages/detail2_cat_est_micro_puis_rubrique_est_w_ven_puis_ref_est_in20020816.html" },
        { id: "p1-fans", k: "Ventilateurs", n: "Montech HP140 ARGB PWM 140 mm × 3 (2 au-dessus, 1 à l'arrière)", q: 3, lo: 9.99, hi: 9.99, s: "9,99 € pièce, en stock, Alternate", u: "https://www.alternate.fr/Montech/HP140-ARGB-PWM-140x140x25-ventilateur-de-bo%C3%AEtier/html/product/100097457" },
        { id: "p1-paste", k: "Pâte thermique", n: "À choisir", lo: 10, hi: 10, s: "non vérifié", u: null }
      ],
      alt: { id: "p1-alt", n: "Zotac RTX 5070 Ti SOLID OC SFF", p: 1385, s: "en stock, Alternate", u: "https://www.alternate.fr/ZOTAC/GeForce-RTX-5070-Ti-SOLID-OC-SFF-Carte-graphique/html/product/100123137", note: "Format compact : vérifier la place dans le boîtier." } },
    { id: 2, nom: "RTX 5080", sous: "16 Go · la puissance", cible: "~2 225 €", accent: "#b9a6ff",
      items: [
        { id: "p2-gpu", k: "Carte graphique", n: "Zotac RTX 5080 SOLID CORE OC (16 Go)", lo: 1939, hi: 1939, s: "en stock, Alternate", u: "https://www.alternate.fr/ZOTAC/GeForce-RTX-5080-SOLID-CORE-OC-Carte-graphique/html/product/100119363" },
        { id: "p2-psu", k: "Alimentation", n: "be quiet! Pure Power 12 850 W, 80+ Gold", lo: 119.95, hi: 119.95, s: "en stock, LDLC", u: "https://www.ldlc.com/fiche/PB00652458.html", w: "Lien commun aux trois puissances : vérifier la variante." },
        { id: "p2-case", k: "Boîtier", n: "Montech AIR 903 MAX noir (4 ventilateurs 140 mm inclus)", lo: 76.9, hi: 76.9, s: "Alternate, pas en stock au relevé", u: "https://www.alternate.fr/Montech/AIR-903-MAX-bo%C3%AEtier-midi-tower/html/product/100047729" },
        { id: "p2-cooler", k: "Refroidissement CPU", n: "Thermalright Peerless Assassin 120 SE ARGB Blanc", lo: 49.99, hi: 49.99, s: "en stock, Topachat", u: "https://www.topachat.com/pages/detail2_cat_est_micro_puis_rubrique_est_w_ven_puis_ref_est_in20020816.html" },
        { id: "p2-fans", k: "Ventilateurs", n: "Montech HP140 ARGB PWM 140 mm × 3 (2 au-dessus, 1 à l'arrière)", q: 3, lo: 9.99, hi: 9.99, s: "9,99 € pièce, en stock, Alternate", u: "https://www.alternate.fr/Montech/HP140-ARGB-PWM-140x140x25-ventilateur-de-bo%C3%AEtier/html/product/100097457" },
        { id: "p2-paste", k: "Pâte thermique", n: "À choisir", lo: 10, hi: 10, s: "non vérifié", u: null }
      ],
      alt: { id: "p2-alt", n: "ASUS PRIME RTX 5080 OC", p: 2205, s: "en stock, Alternate", u: "https://www.alternate.fr/ASUS/PRIME-GeForce-RTX-5080-OC-Carte-graphique/html/product/100108203", note: "Autre option pour le même budget." } },
    { id: 3, nom: "RTX 5090", sous: "32 Go · sans limite", cible: "~9 515 €", accent: "#ffb877",
      items: [
        { id: "p3-gpu", k: "Carte graphique", n: "MSI RTX 5090 VENTUS 3X OC (32 Go)", lo: 9199.99, hi: 9199.99, s: "en stock, Topachat", u: "https://www.topachat.com/pages/detail2_cat_est_micro_puis_rubrique_est_wgfx_pcie_puis_ref_est_in20026881.html" },
        { id: "p3-psu", k: "Alimentation", n: "be quiet! Pure Power 12 1000 W, 80+ Gold", lo: 149.95, hi: 149.95, s: "en stock, LDLC", u: "https://www.ldlc.com/fiche/PB00652458.html", w: "Lien commun aux trois puissances : vérifier la variante." },
        { id: "p3-case", k: "Boîtier", n: "Montech AIR 903 MAX noir (4 ventilateurs 140 mm inclus)", lo: 76.9, hi: 76.9, s: "Alternate, pas en stock au relevé", u: "https://www.alternate.fr/Montech/AIR-903-MAX-bo%C3%AEtier-midi-tower/html/product/100047729" },
        { id: "p3-cooler", k: "Refroidissement CPU", n: "Thermalright Peerless Assassin 120 SE ARGB Blanc (AIO 360 mm à chercher)", lo: 49.99, hi: 49.99, s: "en stock, Topachat", u: "https://www.topachat.com/pages/detail2_cat_est_micro_puis_rubrique_est_w_ven_puis_ref_est_in20020816.html" },
        { id: "p3-fans", k: "Ventilateurs", n: "Montech HP140 ARGB PWM 140 mm × 3 (2 au-dessus, 1 à l'arrière)", q: 3, lo: 9.99, hi: 9.99, s: "9,99 € pièce, en stock, Alternate", u: "https://www.alternate.fr/Montech/HP140-ARGB-PWM-140x140x25-ventilateur-de-bo%C3%AEtier/html/product/100097457" },
        { id: "p3-paste", k: "Pâte thermique", n: "À choisir", lo: 10, hi: 10, s: "non vérifié", u: null }
      ],
      alt: null, msrp: 2099 }
  ],
  ecrans: [
    { id: "ecran-aoc", n: "AOC Q27G42XE", spec: "27\" QHD · 180 Hz · Fast IPS · 0,5 ms · G-Sync compatible", d: "Le moins cher : 180 Hz pour le prix d'un 144 Hz", p: 119.9, s: "Grosbill, relevé du 07/12", u: "https://www.grosbill.com/aoc-q27g42xe-151469", tag: "Moins cher" },
    { id: "ecran-iiyama", n: "iiyama G-Master G2741QSU-B1", spec: "27\" QHD · 144 Hz · IPS · 1 ms · FreeSync / G-Sync compatible", d: "Choix de TopAchat pour le rapport qualité/prix, mais seulement 144 Hz", p: 144.9, s: "Grosbill, relevé du 07/12", u: "https://www.grosbill.com/iiyama-g-master-g2741qsu-b1-157275", tag: "Valeur sûre" },
    { id: "ecran-asus", n: "ASUS TUF Gaming VG27AQE5A", spec: "27\" QHD · 165 Hz · IPS", d: "Marque connue, 165 Hz", p: 162.9, s: "Alternate, relevé du 07/12", u: "https://www.alternate.fr/ASUS/TUF-Gaming-VG27AQE5A-2Zoll-Moniteur/html/product/100181298", tag: "165 Hz" },
    { id: "ecran-msi", n: "MSI MAG 274QF X24", spec: "27\" QHD · 240 Hz · Fast IPS · 0,5 ms · FreeSync Premium", d: "Le plus rapide pour le prix : 240 Hz pour environ 170 €", p: 169.9, s: "Grosbill, relevé du 07/12", u: "https://www.grosbill.com/msi-mag-274qf-x24-161128", tag: "Meilleur rapport" },
    { id: "ecran-oled", n: "AOC Q27G41ZDF (QD-OLED)", spec: "27\" QHD · 240 Hz · QD-OLED · 0,03 ms", d: "Option OLED : contraste et noirs parfaits, mais plus cher et risque de marquage", p: 379.9, s: "Grosbill, relevé du 07/12", u: "https://www.grosbill.com/aoc-q27g41zdf-168387", tag: "OLED" }
  ],
  bonsPlans: [
    { t: "Le moins cher : Zotac RTX 5070 Ti SOLID OC SFF", p: "1 385 €", d: "En stock chez Alternate. Soit 168 € de moins que la MSI du palier 1.", u: "https://www.alternate.fr/ZOTAC/GeForce-RTX-5070-Ti-SOLID-OC-SFF-Carte-graphique/html/product/100123137", tag: "Bon plan" },
    { t: "Alternative 5080 : ASUS PRIME RTX 5080 OC", p: "2 205 €", d: "En stock chez Alternate, pour comparer avec la Zotac à 1 939 €.", u: "https://www.alternate.fr/ASUS/PRIME-GeForce-RTX-5080-OC-Carte-graphique/html/product/100108203", tag: "Option" },
    { t: "RTX 5090 : à ne pas acheter à ce prix", p: "9 199,99 €", d: "Prix conseillé : 2 099 €. Il est raisonnable d'attendre une baisse.", u: null, tag: "Attendre", warn: true }
  ],
  verifs: [
    "Le stock et les prix peuvent changer entre le relevé et la commande.",
    "Vérifier la longueur de la carte graphique et de l'alimentation par rapport au boîtier.",
    "Le Peerless Assassin mesure 155 mm de haut : le Montech Air 903 Max accepte 180 mm, ça passe.",
    "Le Montech Air 903 Max noir n'était pas en stock chez Alternate au dernier relevé (le blanc coûte 90,90 €) : surveille le retour en stock.",
    "Dépoussiérer filtres et ventilateurs, et contrôler les températures avec HWiNFO avant et après."
  ]
};
