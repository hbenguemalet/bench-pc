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
    { id: 1, nom: "RTX 5070 Ti", sous: "16 Go · le bon rapport", cible: "~1 864 €", accent: "#8fd3ff",
      items: [
        { id: "p1-gpu", k: "Carte graphique", n: "MSI RTX 5070 Ti VENTUS 3X OC (16 Go)", lo: 1553, hi: 1553, s: "en stock, Alternate", u: "https://www.alternate.fr/MSI/GeForce-RTX-5070-Ti-16G-VENTUS-3X-OC-Carte-graphique/html/product/100111973" },
        { id: "p1-case", k: "Boîtier", n: "M.RED Crystal Sea Air Black (ATX, verre trempé, 7 ventilateurs ARGB fournis)", lo: 129.99, hi: 129.99, s: "Grosbill / Cybertek, 129,99 € indiqué par toi (fiches illisibles par lecture automatique) ; second choix : MUSETEX Y6 à 97,99 €, indisponible le 16/12", u: "https://www.grosbill.com/m-red-crystal-sea-air-black-169614" },
        { id: "p1-cooler", k: "Refroidissement CPU", n: "DeepCool AG400 Digital Plus (2 ventilateurs ARGB, afficheur)", lo: 35, hi: 35, s: "Darty, 35 € relevé par toi (carte Illicado : en magasin)", u: "https://www.darty.com/nav/achat/informatique/composant_informatique/ventilateur_processeur/marque__deepcool__MP_deepcool.html" },
        { id: "p1-paste", k: "Pâte thermique", n: "À choisir", lo: 10, hi: 10, s: "non vérifié", u: null },
        { id: "ecran-msi", k: "Écran principal", n: "MSI MAG 274QF X24 (27\" 1440p · 240 Hz · Fast IPS)", lo: 169.9, hi: 169.9, s: "Grosbill, relevé auto", u: "https://www.grosbill.com/msi-mag-274qf-x24-161128" }
      ],
      alt: { id: "p1-alt", n: "Zotac RTX 5070 Ti SOLID OC SFF", p: 1385, s: "en stock, Alternate", u: "https://www.alternate.fr/ZOTAC/GeForce-RTX-5070-Ti-SOLID-OC-SFF-Carte-graphique/html/product/100123137", note: "Format compact : vérifier la place dans le boîtier." } },
    { id: 2, nom: "RTX 5080", sous: "16 Go · la puissance", cible: "~2 369 €", accent: "#b9a6ff",
      items: [
        { id: "p2-gpu", k: "Carte graphique", n: "Zotac RTX 5080 SOLID CORE OC (16 Go)", lo: 1939, hi: 1939, s: "en stock, Alternate", u: "https://www.alternate.fr/ZOTAC/GeForce-RTX-5080-SOLID-CORE-OC-Carte-graphique/html/product/100119363" },
        { id: "p2-psu", k: "Alimentation", n: "be quiet! Pure Power 12 850 W, 80+ Gold", lo: 119.95, hi: 119.95, s: "en stock, LDLC", u: "https://www.ldlc.com/fiche/PB00652458.html", w: "Lien commun aux trois puissances : vérifier la variante." },
        { id: "p2-case", k: "Boîtier", n: "M.RED Crystal Sea Air Black (ATX, verre trempé, 7 ventilateurs ARGB fournis)", lo: 129.99, hi: 129.99, s: "Grosbill / Cybertek, 129,99 € indiqué par toi (fiches illisibles par lecture automatique) ; second choix : MUSETEX Y6 à 97,99 €, indisponible le 16/12", u: "https://www.grosbill.com/m-red-crystal-sea-air-black-169614" },
        { id: "p2-cooler", k: "Refroidissement CPU", n: "DeepCool AG400 Digital Plus (2 ventilateurs ARGB, afficheur)", lo: 35, hi: 35, s: "Darty, 35 € relevé par toi (carte Illicado : en magasin)", u: "https://www.darty.com/nav/achat/informatique/composant_informatique/ventilateur_processeur/marque__deepcool__MP_deepcool.html" },
        { id: "p2-paste", k: "Pâte thermique", n: "À choisir", lo: 10, hi: 10, s: "non vérifié", u: null },
        { id: "ecran-msi", k: "Écran principal", n: "MSI MAG 274QF X24 (27\" 1440p · 240 Hz · Fast IPS)", lo: 169.9, hi: 169.9, s: "Grosbill, relevé auto", u: "https://www.grosbill.com/msi-mag-274qf-x24-161128" }
      ],
      alt: { id: "p2-alt", n: "ASUS PRIME RTX 5080 OC", p: 2205, s: "en stock, Alternate", u: "https://www.alternate.fr/ASUS/PRIME-GeForce-RTX-5080-OC-Carte-graphique/html/product/100108203", note: "Autre option pour le même budget." } },
    { id: 3, nom: "RTX 5090", sous: "32 Go · sans limite", cible: "~9 659 €", accent: "#ffb877",
      items: [
        { id: "p3-gpu", k: "Carte graphique", n: "MSI RTX 5090 VENTUS 3X OC (32 Go)", lo: 9199.99, hi: 9199.99, s: "en stock, Topachat", u: "https://www.topachat.com/pages/detail2_cat_est_micro_puis_rubrique_est_wgfx_pcie_puis_ref_est_in20026881.html" },
        { id: "p3-psu", k: "Alimentation", n: "be quiet! Pure Power 12 1000 W, 80+ Gold", lo: 149.95, hi: 149.95, s: "en stock, LDLC", u: "https://www.ldlc.com/fiche/PB00652458.html", w: "Lien commun aux trois puissances : vérifier la variante." },
        { id: "p3-case", k: "Boîtier", n: "M.RED Crystal Sea Air Black (ATX, verre trempé, 7 ventilateurs ARGB fournis)", lo: 129.99, hi: 129.99, s: "Grosbill / Cybertek, 129,99 € indiqué par toi (fiches illisibles par lecture automatique) ; second choix : MUSETEX Y6 à 97,99 €, indisponible le 16/12", u: "https://www.grosbill.com/m-red-crystal-sea-air-black-169614" },
        { id: "p3-cooler", k: "Refroidissement CPU", n: "DeepCool AG400 Digital Plus (AIO 360 mm à chercher)", lo: 35, hi: 35, s: "Darty, 35 € relevé par toi (carte Illicado : en magasin)", u: "https://www.darty.com/nav/achat/informatique/composant_informatique/ventilateur_processeur/marque__deepcool__MP_deepcool.html" },
        { id: "p3-paste", k: "Pâte thermique", n: "À choisir", lo: 10, hi: 10, s: "non vérifié", u: null },
        { id: "ecran-msi", k: "Écran principal", n: "MSI MAG 274QF X24 (27\" 1440p · 240 Hz · Fast IPS)", lo: 169.9, hi: 169.9, s: "Grosbill, relevé auto", u: "https://www.grosbill.com/msi-mag-274qf-x24-161128" }
      ],
      alt: null, msrp: 2099 }
  ],
  ecrans: [
    { id: "ecran-aoc", n: "AOC Q27G42XE", spec: "27\" QHD · 180 Hz · Fast IPS · 0,5 ms · G-Sync compatible", d: "Le moins cher : 180 Hz pour le prix d'un 144 Hz", p: 119.9, s: "Grosbill, relevé du 07/12", u: "https://www.grosbill.com/aoc-q27g42xe-151469", tag: "Moins cher" },
    { id: "ecran-iiyama", n: "iiyama G-Master G2741QSU-B1", spec: "27\" QHD · 144 Hz · IPS · 1 ms · FreeSync / G-Sync compatible", d: "Choix de TopAchat pour le rapport qualité/prix, mais seulement 144 Hz", p: 144.9, s: "Grosbill, relevé du 07/12", u: "https://www.grosbill.com/iiyama-g-master-g2741qsu-b1-157275", tag: "Valeur sûre" },
    { id: "ecran-asus", n: "ASUS TUF Gaming VG27AQE5A", spec: "27\" QHD · 165 Hz · IPS", d: "Marque connue, 165 Hz", p: 162.9, s: "Alternate, relevé du 07/12", u: "https://www.alternate.fr/ASUS/TUF-Gaming-VG27AQE5A-2Zoll-Moniteur/html/product/100181298", tag: "165 Hz" },
    { id: "ecran-msi", n: "MSI MAG 274QF X24", spec: "27\" QHD · 240 Hz · Fast IPS · 0,5 ms · FreeSync Premium", d: "Choisi : le plus rapide pour le prix (240 Hz pour environ 170 €), même marque que ton MSI G2442C qui devient le second écran", p: 169.9, s: "Grosbill, relevé du 07/12", u: "https://www.grosbill.com/msi-mag-274qf-x24-161128", tag: "Choisi" },
    { id: "ecran-oled", n: "AOC Q27G41ZDF (QD-OLED)", spec: "27\" QHD · 240 Hz · QD-OLED · 0,03 ms", d: "Option OLED : contraste et noirs parfaits, mais plus cher et risque de marquage", p: 379.9, s: "Grosbill, relevé du 07/12", u: "https://www.grosbill.com/aoc-q27g41zdf-168387", tag: "OLED" }
  ],
  achats: {
    carte: 137,
    releve: "10/12/2026",
    cats: [
      { id: "ventirad", n: "Ventirad", why: "Le Pure Rock Slim 2 est donné pour ~145 W, ton i5-14600KF monte à 181 W : il bride le processeur. Max 162 mm dans l'Aerocool P500C.", opts: [
        { n: "DeepCool AG400 Digital Plus", spec: "152,7 mm · 4 caloducs · 2 ventilateurs 120 mm ARGB PWM · afficheur", d: "Choisi : RGB, silencieux (31,6 dB max), afficheur de température. Il faut un connecteur USB 2.0 interne libre pour l'afficheur.", tag: "Choisi", sans: { p: 35, s: "Darty", u: "https://www.darty.com/nav/achat/informatique/composant_informatique/ventilateur_processeur/marque__deepcool__MP_deepcool.html" }, avec: { p: 35, s: "Darty", u: "https://www.darty.com/nav/achat/informatique/composant_informatique/ventilateur_processeur/marque__deepcool__MP_deepcool.html", note: "carte utilisable en magasin seulement" } }
      ] },
      { id: "boitier", n: "Boîtier", why: "ATX, noir, ventilateurs ARGB inclus, avec place pour la RX 9070 et le ventirad, et de l'air qui passe (façade maillée).", opts: [
        { n: "M.RED Crystal Sea Air Black", spec: "ATX / Micro-ATX / Mini-ITX · carte graphique 400 mm · ventirad 160 mm · alimentation 180 mm · 7 ventilateurs ARGB 120 mm fournis · façade et côté en verre trempé · radiateur 360 mm en haut et en bas · USB 3.0 + USB 2.0 (pas de USB-C) · 277 × 415 × 415 mm, 8,65 kg", d: "Choisi par toi. Prix indiqué par toi : 129,99 € chez Grosbill / Cybertek (leurs fiches bloquent la lecture automatique). Fiche Grosbill : carte jusqu'à 400 mm (la RX 9070 XT Pulse fait 320 mm, ça passe) et ventirad jusqu'à 160 mm (l'AG400 fait 152,7 mm, 7 mm de marge). Alimentation 180 mm maximum : vérifie la longueur de ta CX750.", tag: "Choisi", sans: { p: 129.99, s: "Grosbill / Cybertek (prix indiqué par toi)", u: "https://www.grosbill.com/m-red-crystal-sea-air-black-169614" }, avec: null },
        { n: "MUSETEX Y6 noir", spec: "ATX · GPU 410 mm · ventirad 160 mm · alim 230 mm · vitres panoramiques 270° · 7 ventilateurs ARGB Infinity Mirror (3 côté inversés, 3 haut, 1 arrière)", d: "Second choix : l'effet anneaux lumineux que tu veux, ventilateurs fournis donc rien à racheter, 32 € de moins que l'Air. Indisponible sur Amazon.fr le 16/12. L'AG400 (152,7 mm) passe avec 7 mm de marge. Éclairage piloté par la carte mère (prise ARGB 5 V 3 broches).", tag: "Second choix", sans: { p: 97.99, s: "Amazon.fr (prix indiqué par toi)", u: "https://www.amazon.fr/dp/B0GDFFSFTF" }, avec: { p: 97.99, s: "Amazon.fr", u: "https://www.amazon.fr/dp/B0GDFFSFTF", note: "Amazon est une enseigne Illicado : la carte peut payer le boîtier si l'offre est vendue par Amazon.fr (vendeur non vérifié)." } },
        { n: "HYTE Y60 noir", spec: "ATX / E-ATX · GPU 375 mm (75 mm d'épaisseur) · ventirad 160 mm · 3 ventilateurs sans RGB", d: "Ancien choix : il faut racheter des ventilateurs ARGB pour l'effet anneaux. 131,90 € + port chez Alternate.fr (relevé de l'agent le 15/12).", tag: "Ancien choix", sans: { p: 131.9, s: "Alternate.fr", u: "https://www.alternate.fr/HYTE/Y60-bo%C3%AEtier-midi-tower/html/product/1820356" }, avec: null },
        { n: "Aerocool P500C noir", spec: "ATX · GPU 450 mm · ventirad 162 mm · façade maillée + vitre latérale · 4 ventilos ARGB fournis", d: "Moins cher : double chambre, 3 ventilateurs ARGB à pales inversées sur le côté et 1 à l'arrière. Ton AG400 (152,7 mm) passe.", tag: "Alternative", sans: { p: 84.99, s: "TopAchat", u: "https://www.topachat.com/pages/detail2_cat_est_micro_puis_rubrique_est_w_boi_sa_puis_ref_est_in20026115.html" }, avec: null }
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
  de: {
    releve: "10/12/2026",
    cartes: [
      { carte: "RX 9070", n: "Gigabyte Radeon RX 9070 Gaming 16G", p: 760.9, s: "Geizhals (comparateur)", d: "relevé du 06/11", u: "https://geizhals.de/gigabyte-radeon-rx-9070-gaming-16g-gv-r9070gaming-16gd-a3650651.html" },
      { carte: "RX 9070", n: "Gigabyte Radeon RX 9070 Gaming OC 16G", p: 811.25, s: "Geizhals (comparateur)", d: "relevé récent, daté de fin 2026", u: "https://geizhals.de/gigabyte-radeon-rx-9070-gaming-oc-16g-gv-r9070gaming-oc-16gd-a3430841.html" },
      { carte: "RX 9070", n: "ASRock Radeon RX 9070 Challenger 16GB", p: 825.94, s: "Geizhals (comparateur)", d: "relevé du 09/11", u: "https://geizhals.de/asrock-radeon-rx-9070-challenger-16gb-a3430118.html" },
      { carte: "RX 9070 XT", n: "XFX Swift Radeon RX 9070 XT Triple Fan", p: 949.9, s: "Geizhals (comparateur)", d: "relevé du 10/12", u: "https://geizhals.de/xfx-swift-radeon-rx-9070-xt-triple-fan-gaming-edition-rx-97tswf3b9-a3431083.html" },
      { carte: "RX 9070 XT", n: "XFX Swift Radeon RX 9070 XT Triple Fan", p: 1059, s: "Mindfactory", d: "vu dans une recherche", u: "https://www.mindfactory.de/Produkte/AMD_Radeon_9000_Series" },
      { carte: "RX 9070 XT", n: "XFX Swift Radeon RX 9070 XT Triple Fan", p: 1079, s: "Caseking", d: "ta fiche, vu dans une recherche", u: "https://www.caseking.de/xfx-swift-radeon-rx-9070-xt-triple-fan-gaming-edition-16384-mb-gddr6/GCXF-166.html" }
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
    "Le DeepCool AG400 Digital Plus mesure 152,7 mm de haut : le MUSETEX Y6 accepte 160 mm (7 mm de marge) ; le Crystal Sea Air Black accepte aussi 160 mm (fiche Grosbill). L'afficheur demande un connecteur USB 2.0 interne libre sur la carte mère.",
    "Le Crystal Sea Air Black (7 ventilateurs ARGB fournis, contrôleur NOVA by M.RED, carte jusqu'à 400 mm, alimentation jusqu'à 180 mm) et le MUSETEX Y6 (7 ventilateurs ARGB Infinity Mirror, carte jusqu'à 410 mm, alimentation jusqu'à 230 mm) se pilotent par la prise ARGB 5 V (3 broches) de la carte mère : vérifie qu'elle existe sur ta B760.",
    "Dépoussiérer filtres et ventilateurs, et contrôler les températures avec HWiNFO avant et après."
  ]
};
