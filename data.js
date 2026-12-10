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
    { id: 1, nom: "RTX 5070 Ti", sous: "16 Go · le bon rapport", cible: "~1 660 €", accent: "#8fd3ff",
      items: [
        { id: "p1-gpu", k: "Carte graphique", n: "MSI RTX 5070 Ti VENTUS 3X OC (16 Go)", lo: 1553, hi: 1553, s: "en stock, Alternate", u: "https://www.alternate.fr/MSI/GeForce-RTX-5070-Ti-16G-VENTUS-3X-OC-Carte-graphique/html/product/100111973" },
        { id: "p1-case", k: "Boîtier", n: "Montech X5 blanc (4 ventilateurs ARGB inclus)", lo: 45.9, hi: 45.9, s: "en stock, Alternate", u: "https://www.alternate.fr/Montech/X5-bo%C3%AEtier-midi-tower/html/product/100141534" },
        { id: "p1-cooler", k: "Refroidissement CPU", n: "Thermalright Peerless Assassin 120 SE ARGB Blanc", lo: 49.99, hi: 49.99, s: "en stock, Topachat", u: "https://www.topachat.com/pages/detail2_cat_est_micro_puis_rubrique_est_w_ven_puis_ref_est_in20020816.html" },
        { id: "p1-paste", k: "Pâte thermique", n: "À choisir", lo: 10, hi: 10, s: "non vérifié", u: null }
      ],
      alt: { id: "p1-alt", n: "Zotac RTX 5070 Ti SOLID OC SFF", p: 1385, s: "en stock, Alternate", u: "https://www.alternate.fr/ZOTAC/GeForce-RTX-5070-Ti-SOLID-OC-SFF-Carte-graphique/html/product/100123137", note: "Format compact : vérifier la place dans le boîtier." } },
    { id: 2, nom: "RTX 5080", sous: "16 Go · la puissance", cible: "~2 165 €", accent: "#b9a6ff",
      items: [
        { id: "p2-gpu", k: "Carte graphique", n: "Zotac RTX 5080 SOLID CORE OC (16 Go)", lo: 1939, hi: 1939, s: "en stock, Alternate", u: "https://www.alternate.fr/ZOTAC/GeForce-RTX-5080-SOLID-CORE-OC-Carte-graphique/html/product/100119363" },
        { id: "p2-psu", k: "Alimentation", n: "be quiet! Pure Power 12 850 W, 80+ Gold", lo: 119.95, hi: 119.95, s: "en stock, LDLC", u: "https://www.ldlc.com/fiche/PB00652458.html", w: "Lien commun aux trois puissances : vérifier la variante." },
        { id: "p2-case", k: "Boîtier", n: "Montech X5 blanc (4 ventilateurs ARGB inclus)", lo: 45.9, hi: 45.9, s: "en stock, Alternate", u: "https://www.alternate.fr/Montech/X5-bo%C3%AEtier-midi-tower/html/product/100141534" },
        { id: "p2-cooler", k: "Refroidissement CPU", n: "Thermalright Peerless Assassin 120 SE ARGB Blanc", lo: 49.99, hi: 49.99, s: "en stock, Topachat", u: "https://www.topachat.com/pages/detail2_cat_est_micro_puis_rubrique_est_w_ven_puis_ref_est_in20020816.html" },
        { id: "p2-paste", k: "Pâte thermique", n: "À choisir", lo: 10, hi: 10, s: "non vérifié", u: null }
      ],
      alt: { id: "p2-alt", n: "ASUS PRIME RTX 5080 OC", p: 2205, s: "en stock, Alternate", u: "https://www.alternate.fr/ASUS/PRIME-GeForce-RTX-5080-OC-Carte-graphique/html/product/100108203", note: "Autre option pour le même budget." } },
    { id: 3, nom: "RTX 5090", sous: "32 Go · sans limite", cible: "~9 455 €", accent: "#ffb877",
      items: [
        { id: "p3-gpu", k: "Carte graphique", n: "MSI RTX 5090 VENTUS 3X OC (32 Go)", lo: 9199.99, hi: 9199.99, s: "en stock, Topachat", u: "https://www.topachat.com/pages/detail2_cat_est_micro_puis_rubrique_est_wgfx_pcie_puis_ref_est_in20026881.html" },
        { id: "p3-psu", k: "Alimentation", n: "be quiet! Pure Power 12 1000 W, 80+ Gold", lo: 149.95, hi: 149.95, s: "en stock, LDLC", u: "https://www.ldlc.com/fiche/PB00652458.html", w: "Lien commun aux trois puissances : vérifier la variante." },
        { id: "p3-case", k: "Boîtier", n: "Montech X5 blanc (4 ventilateurs ARGB inclus)", lo: 45.9, hi: 45.9, s: "en stock, Alternate", u: "https://www.alternate.fr/Montech/X5-bo%C3%AEtier-midi-tower/html/product/100141534" },
        { id: "p3-cooler", k: "Refroidissement CPU", n: "Thermalright Peerless Assassin 120 SE ARGB Blanc (AIO 360 mm à chercher)", lo: 49.99, hi: 49.99, s: "en stock, Topachat", u: "https://www.topachat.com/pages/detail2_cat_est_micro_puis_rubrique_est_w_ven_puis_ref_est_in20020816.html" },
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
  achats: {
    carte: 137,
    releve: "10/12/2026",
    cats: [
      { id: "ventirad", n: "Ventirad", why: "Le Pure Rock Slim 2 est donné pour ~145 W, ton i5-14600KF monte à 181 W : il bride le processeur. Max 165 mm dans le Montech X5.", opts: [
        { n: "Thermalright Peerless Assassin 120 SE", spec: "155 mm · 6 caloducs · 120 mm PWM", d: "Le plus performant de la liste à ce prix (3,3 °C de moins que le Freezer 36 chez GamersNexus)", tag: "Meilleur refroidissement", sans: { p: 40.49, s: "TopAchat", u: "https://www.topachat.com/pages/detail2_cat_est_micro_puis_rubrique_est_w_ven_puis_ref_est_in20020816.html" }, avec: { p: 51.95, s: "Cdiscount", u: "https://www.cdiscount.com/informatique/r-thermalright+peerless+assassin+120+se.html", note: "vendeur tiers possible : prends « vendu et expédié par Cdiscount »" } },
        { n: "Arctic Freezer 36", spec: "~159 mm · double tour · 120 mm PWM", d: "Plus silencieux que le Peerless (PC Gamer), un peu moins efficace", tag: "Le plus silencieux", sans: { p: 25.79, s: "Alternate", u: "https://www.alternate.fr/listing.xhtml?q=arctic+freezer+36" }, avec: { p: 33.99, s: "Cdiscount (Freezer 36 CO)", u: "https://www.cdiscount.com/informatique/r-arctic+freezer.html", note: "variante CO, vérifie la fiche" } },
        { n: "DeepCool AK620 Digital SE", spec: "161 mm · double tour · écran température", d: "Très costaud mais à 4 mm de la limite du boîtier", tag: "Haut de gamme air", sans: { p: 49.99, s: "Grosbill", u: "https://www.grosbill.com/" }, avec: { p: 69.99, s: "Cdiscount (version Zero Dark)", u: "https://www.cdiscount.com/informatique/r-deepcool+ak620.html", note: "autre variante, plus chère" } },
        { n: "DeepCool AK500S Digital SE", spec: "160 mm · simple tour · écran température", d: "Moins cher que l'AK620, suffisant pour un 14600KF", tag: "Petit prix", sans: { p: 29.99, s: "Grosbill", u: "https://www.grosbill.com/" }, avec: null },
        { n: "Thermalright Assassin X 120R SE Plus", spec: "~148 mm · 4 caloducs · 120 mm PWM", d: "Le moins cher correct, un cran en dessous du Peerless", tag: "Budget", sans: { p: 26, s: "Amazon.fr", u: "https://www.amazon.fr/Thermalright-Refroidisseur-processeur-ventilateurs-technologie/dp/B0C7C4H6NV" }, avec: { p: 26, s: "Amazon.fr", u: "https://www.amazon.fr/Thermalright-Refroidisseur-processeur-ventilateurs-technologie/dp/B0C7C4H6NV", note: "peut venir de l'étranger : vérifie le vendeur" } }
      ] },
      { id: "boitier", n: "Boîtier", why: "Il doit loger la RX 9070 (≈ 330 mm) et un ventirad de 155–165 mm, avec de l'air qui passe (façade maillée, ventilos ARGB).", opts: [
        { n: "Montech X5 blanc", spec: "GPU 410 mm · ventirad 165 mm · façade maillée · 4 ventilos ARGB fournis", d: "Ton choix actuel : de loin le moins cher, ventilos inclus", tag: "Meilleur rapport", sans: { p: 45.9, s: "Alternate", u: "https://www.alternate.fr/Montech/X5-bo%C3%AEtier-midi-tower/html/product/100141534" }, avec: null },
        { n: "Corsair 3200D RS", spec: "GPU 400 mm · ventirad 170 mm", d: "Marque sérieuse, bonne finition", tag: "Valeur sûre", sans: { p: 67.9, s: "Alternate", u: "https://www.alternate.fr/listing.xhtml?q=corsair+3200d+rs" }, avec: null },
        { n: "Montech AIR 903 MAX noir", spec: "GPU 400 mm · ventirad 180 mm · façade maillée", d: "Plus de place pour le ventirad ; rupture de stock au dernier relevé", tag: "Ventirad XL", sans: { p: 76.9, s: "Alternate (rupture)", u: "https://www.alternate.fr/listing.xhtml?q=montech+air+903+max" }, avec: null },
        { n: "Fractal Design Pop Air", spec: "GPU 405 mm · ventirad 170 mm · façade maillée", d: "Design soigné, ventilos non ARGB", tag: "Design", sans: { p: 85.9, s: "Alternate", u: "https://www.alternate.fr/listing.xhtml?q=fractal+pop+air" }, avec: null },
        { n: "Lian Li Lancool 216", spec: "GPU 392 mm · ventirad 180 mm · 2 gros ventilos 160 mm", d: "Excellent flux d'air, le seul de la liste que l'on trouve chez les enseignes Illicado", tag: "Disponible avec la carte", sans: { p: 96.2, s: "Cdiscount", u: "https://www.cdiscount.com/informatique/boitiers-pc-alimentations/lian-li-lancool-216-boitier-d-ordinateur-atx-en-ac/f-10766-lia1696432409625.html" }, avec: { p: 96.2, s: "Cdiscount", u: "https://www.cdiscount.com/informatique/boitiers-pc-alimentations/lian-li-lancool-216-boitier-d-ordinateur-atx-en-ac/f-10766-lia1696432409625.html", note: "Amazon.fr 101,30 € · Fnac 102,67 € · Boulanger 120,37 €" } }
      ] },
      { id: "clavier", n: "Clavier mécanique hot-swap RGB", why: "Hot-swap = tu changes les switches sans souder. Seules les références ci-dessous sont confirmées hot-swap et RGB sur la fiche produit ou le titre de l'offre.", opts: [
        { n: "Mars Gaming MKMINIPRO", spec: "60 % · hot-swap · RGB · USB-C", d: "Le moins cher. Attention : certaines offres sont en disposition US (pas d'AZERTY)", tag: "Petit prix", sans: { p: 26.9, s: "Cdiscount (dès)", u: "https://www.cdiscount.com/informatique/clavier-souris-webcam/mars-gaming-mkminipro/f-1070215-aaame57862.html?idOffre=4181244868" }, avec: { p: 26.9, s: "Cdiscount (dès)", u: "https://www.cdiscount.com/informatique/clavier-souris-webcam/mars-gaming-mkminipro/f-1070215-aaame57862.html?idOffre=4181244868", note: "jusqu'à 41,49 € selon la finition" } },
        { n: "G-Lab Keyz Titanium HE", spec: "65 % AZERTY · magnétique (Hall) · hot-swap · RGB", d: "Switchs magnétiques : réglage de la sensibilité, très bien pour jouer", tag: "Meilleur rapport", sans: { p: 59.95, s: "LDLC", u: "https://www.ldlc.com/fiche/PB00745961.html" }, avec: { p: 59.95, s: "Cdiscount", u: "https://www.cdiscount.com/informatique/r-clavier+hot+swappable.html", note: "même prix qu'en boutique ; vérifie le vendeur" } },
        { n: "G-Lab Keyz Elite 200", spec: "65 % sans fil · hot-swap · RGB", d: "Sans fil, noir ou blanc", tag: "Sans fil", sans: { p: 79.95, s: "LDLC", u: "https://www.ldlc.com/fiche/PB00750300.html" }, avec: null },
        { n: "Royal Kludge R98 Pro", spec: "96 % AZERTY · hot-swap · RGB · gasket", d: "Format complet avec pavé numérique, sensations plus premium", tag: "Format 96 %", sans: { p: 79.99, s: "Cdiscount", u: "https://www.cdiscount.com/informatique/r-clavier+mecanique+azerty+hot+swappable.html" }, avec: { p: 79.99, s: "Cdiscount", u: "https://www.cdiscount.com/informatique/r-clavier+mecanique+azerty+hot+swappable.html", note: "vendeur tiers probable" } },
        { n: "Cooler Master MK770", spec: "96 % · hot-swap · RGB · sans fil", d: "La marque la plus connue de la liste", tag: "Marque connue", sans: { p: 89.99, s: "TopAchat", u: "https://www.topachat.com/" }, avec: null }
      ] },
      { id: "souris", n: "Souris RGB", why: "Tu as dit que la marque t'était égale : on prend les valeurs sûres, filaires et RGB.", opts: [
        { n: "Logitech G203 Lightsync", spec: "filaire · 8 000 DPI · RGB", d: "La référence pas chère", tag: "Meilleur rapport", sans: { p: 22.19, s: "Alternate", u: "https://www.alternate.fr/listing.xhtml?q=logitech+g203+lightsync" }, avec: { p: 23.31, s: "Cdiscount", u: "https://www.cdiscount.com/informatique/r-logitech+g203+lightsync.html", note: "Boulanger 27,85 € (noir), Fnac 44,99 €" } },
        { n: "Logitech G502 Hero", spec: "filaire · 25 600 DPI · RGB · 11 boutons", d: "La plus complète, très répandue", tag: "Plus complète", sans: { p: 34.99, s: "Alternate", u: "https://www.alternate.fr/listing.xhtml?q=logitech+g502+hero" }, avec: { p: 34.99, s: "Fnac", u: "https://www.fnac.com/", note: "Amazon.fr 39,95 €" } },
        { n: "Corsair Katar Pro XT", spec: "filaire · 18 000 DPI · RGB · 69 g", d: "Légère, bien pour les jeux de tir", tag: "Légère", sans: { p: 33.9, s: "LDLC", u: "https://www.ldlc.com/" }, avec: null },
        { n: "Razer DeathAdder Essential", spec: "filaire · 6 400 DPI · LED verte (pas RGB)", d: "Ergonomique mais éclairage vert seulement : écartée si tu veux du RGB", tag: "Pas RGB", sans: { p: 26.95, s: "LDLC", u: "https://www.ldlc.com/" }, avec: null }
      ] }
    ]
  },
  bonsPlans: [
    { t: "Le moins cher : Zotac RTX 5070 Ti SOLID OC SFF", p: "1 385 €", d: "En stock chez Alternate. Soit 168 € de moins que la MSI du palier 1.", u: "https://www.alternate.fr/ZOTAC/GeForce-RTX-5070-Ti-SOLID-OC-SFF-Carte-graphique/html/product/100123137", tag: "Bon plan" },
    { t: "Alternative 5080 : ASUS PRIME RTX 5080 OC", p: "2 205 €", d: "En stock chez Alternate, pour comparer avec la Zotac à 1 939 €.", u: "https://www.alternate.fr/ASUS/PRIME-GeForce-RTX-5080-OC-Carte-graphique/html/product/100108203", tag: "Option" },
    { t: "RTX 5090 : à ne pas acheter à ce prix", p: "9 199,99 €", d: "Prix conseillé : 2 099 €. Il est raisonnable d'attendre une baisse.", u: null, tag: "Attendre", warn: true }
  ],
  verifs: [
    "Le stock et les prix peuvent changer entre le relevé et la commande.",
    "Vérifier la longueur de la carte graphique et de l'alimentation par rapport au boîtier.",
    "Le Peerless Assassin mesure 155 mm de haut : le Montech X5 accepte 165 mm, ça passe.",
    "Le Montech X5 vient avec 3 ventilateurs ARGB de 140 mm devant et 1 de 120 mm derrière : tes Pure Wings 2 peuvent aller au-dessus (3 × 120 mm ou 2 × 140 mm).",
    "Dépoussiérer filtres et ventilateurs, et contrôler les températures avec HWiNFO avant et après."
  ]
};
