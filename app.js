(function(){
var D=window.BENCH,C=window.BENCH2,$=function(i){return document.getElementById(i)};
var eur=function(n){return n.toLocaleString("fr-FR",{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})+"\u00a0€"};
var ls={get:function(k,d){try{var v=localStorage.getItem("benchpc:"+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem("benchpc:"+k,JSON.stringify(v))}catch(e){}}};
var S={tab:ls.get("tab","config"),card:ls.get("card","RX 9070"),comp:ls.get("comp","gpu"),gpu:ls.get("gpu",0),res:ls.get("res","1440p"),psec:ls.get("psec","panier"),bsec:ls.get("bsec","cartes"),garde:ls.get("garde","cpu"),resale:ls.get("resale",0),pays:ls.get("pays","all"),rkm:ls.get("rkm","r"),rkr:ls.get("rkr",1),rkt:ls.get("rkt","perf"),rkb:ls.get("rkb","all")};
var P={items:{},updated:null},T={cartes:{}},AG=null;
var PSEG=[["panier","Mon panier"],["agent","Agent IA"],["bench","Bench tarifaire"],["ecrans","Écrans 1440p"],["achats","Carte Illicado"]];
var COMPS=[["gpu","Carte graphique"],["psu","Alimentation"],["case","Boîtier"],["cooler","Refroidissement"],["fans","Ventilateurs"],["paste","Pâte"],["msi","Écran"]];
var MAPMA={gpu:"gpu",psu:"psu",case:"case",cooler:"cool",fans:"cool",paste:"cool",msi:"screen"};
var ICON={config:'<path d="M4 5h16v11H4zM9 20h6M12 16v4"/>',objectif:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>',compo:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',bench:'<path d="M5 20V10M12 20V4M19 20v-7"/>',goulot:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',prix:'<path d="M3 12l9-9h8v8l-9 9z"/><circle cx="15.5" cy="8.5" r="1.3"/>'};
var TABS=[["config","Ma config"],["objectif","Objectif"],["compo","Pièces"],["bench","Bench"],["goulot","Goulot"],["prix","Prix"]];
function save(k,v){S[k]=v;ls.set(k,v)}
var TIER=["RTX 5070 Ti","RTX 5080","RTX 5090"];
function slug(n){return n.toLowerCase().replace(/[^a-z0-9]+/g,"-")}
function tbest(n){var e=T.cartes&&T.cartes[n],b=null;if(!e)return null;e.offres.forEach(function(o){if(o.meilleur&&(!b||o.meilleur.prix<b.prix))b={prix:o.meilleur.prix,site:o.site,url:o.meilleur.url}});return b}
function manual(n){return +ls.get("gpuprice:"+n,0)||0}
function G(n){return C.cartes.filter(function(c){return c.n===n})[0]}
function item(p,k){for(var i=0;i<p.items.length;i++){var id=p.items[i].id;if(id.slice(-k.length-1)==="-"+k)return p.items[i]}return null}
/* l'ensemble d'achat dépend de la carte choisie : paliers du document pour 5070 Ti/5080/5090, sinon même base avec l'alim conseillée */
function pal(){var n=S.card,ti=TIER.indexOf(n);if(ti>=0)return D.paliers[ti];
  var g=G(n)||G(TIER[0]),mp=manual(g.n),tb=tbest(g.n),pr0=mp||(tb?tb.prix:0),psuP=g.psu<=750?{items:[]}:D.paliers[g.psu<=850?1:2];
  return {id:0,nom:g.n,sous:g.vram+" Go "+g.type,cible:"à calculer",accent:"#8fd3ff",custom:true,alt:null,
    items:D.paliers[0].items.map(function(it){
      if(it.k==="Carte graphique")return {id:"x-"+slug(g.n)+"-gpu",k:"Carte graphique",n:g.n,lo:pr0,hi:pr0,s:mp?"prix saisi par toi":tb?"meilleur prix en stock : "+tb.site+" (relevé)":T.updated?"aucune offre neuve en stock chez Alternate, LDLC, Materiel.net, Grosbill":"prix à relever",u:mp?null:(tb?tb.url:null),inconnu:!pr0};
      return it}).reduce(function(o,it){o.push(it);var q=item(psuP,"psu");if(it.k==="Carte graphique"&&q)o.push(q);return o},[])}}
/* prix : valeur relevée si dispo, sinon valeur du document */
function pr(it){var r=pr1(it),q=it.q||1;return q>1?{lo:r.lo*q,hi:r.hi*q,live:r.live,stock:r.stock,checked:r.checked,unknown:r.unknown}:r}
function pr1(it){if(it.inconnu)return{lo:0,hi:0,live:false,unknown:true};var r=it.w?null:P.items[it.id];
  if(it.lo!==it.hi&&!(r&&r.source==="site"))return{lo:it.lo,hi:it.hi,live:false};
  if(r&&r.source==="site")return{lo:r.price,hi:r.price,live:true,stock:r.stock,checked:r.checked};
  return{lo:it.lo,hi:it.hi,live:false}}
function total(p){var lo=0,hi=0;p.items.forEach(function(i){var x=pr(i);lo+=x.lo;hi+=x.hi});return{lo:lo,hi:hi}}
function tl(p,t){return p.items.some(function(i){return i.inconnu})?eur(Math.round(t.lo))+" + carte":rng(t)}
function rng(t){return t.lo===t.hi?eur(t.lo):eur(Math.round(t.lo))+" – "+eur(Math.round(t.hi))}
function ago(iso){var m=Math.round((Date.now()-new Date(iso))/60000);if(m<2)return "à l'instant";if(m<60)return "il y a "+m+" min";var h=Math.round(m/60);if(h<48)return "il y a "+h+" h";return "il y a "+Math.round(h/24)+" j"}
function fmtDate(iso){return new Date(iso).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}
/* ===== Filtre par pays ===== */
var PAYS=[["all","Tous pays"],["FR","🇫🇷 France"],["ES","🇪🇸 Espagne"],["DE","🇩🇪 Allemagne"],["EU","🇪🇺 Autres"]];
var PNOM={FR:"France",ES:"Espagne",DE:"Allemagne",IT:"Italie",BE:"Belgique",NL:"Pays-Bas",AT:"Autriche",CZ:"Tchéquie",PL:"Pologne",PT:"Portugal",CH:"Suisse"};
var PFLAG={FR:"🇫🇷",ES:"🇪🇸",DE:"🇩🇪",IT:"🇮🇹",BE:"🇧🇪",NL:"🇳🇱",AT:"🇦🇹",CZ:"🇨🇿",PL:"🇵🇱",PT:"🇵🇹",CH:"🇨🇭"};
function paysOf(o){if(!o)return "FR";if(o.pays)return String(o.pays).toUpperCase();var t=((o.url||o.u||"")+" "+(o.site||o.s||"")).toLowerCase();
  if(/amazon\.es|pccomponentes|coolmod|mediamarkt\.es|neobyte|idealo\.es|\.es\//.test(t))return "ES";
  if(/amazon\.de|alternate\.de|mindfactory|caseking|geizhals|alza\.de|notebooksbilliger|computeruniverse|proshop\.de|\.de\//.test(t))return "DE";
  if(/amazon\.it|\.it\//.test(t))return "IT";if(/amazon\.com\.be|\.be\//.test(t))return "BE";if(/\.nl\//.test(t))return "NL";return "FR"}
function pcat(c){return c==="FR"||c==="ES"||c==="DE"?c:"EU"}
function pOk(o){return S.pays==="all"||pcat(paysOf(o))===S.pays}
function pOkC(c){return S.pays==="all"||pcat(c)===S.pays}
function paysBar(){return '<div class="pays-bar"><span class="mute small">Pays</span>'+seg(PAYS,S.pays,"pays","small")+'</div>'}
function pFlag(o){var c=paysOf(o);return c==="FR"?"":' <span class="pill mid" title="'+(PNOM[c]||c)+'">'+(PFLAG[c]||"")+" "+(PNOM[c]||c)+'</span>'}
function pVide(){return '<div class="mute small" style="margin:6px 0">Aucune offre '+(S.pays==="FR"?"en France":S.pays==="ES"?"en Espagne":S.pays==="DE"?"en Allemagne":"dans un autre pays")+' pour cette pièce.</div>'}
/* liste filtrée d'une mission : meilleur + alternatives + étranger + occasions */
function agListe(m){var h="",n=0,b=m.meilleur;
  if(b&&pOk(b)){h+=agOffre(b,true);n++}else if(b)h+='<div class="mute small" style="margin:6px 0">Meilleur choix ('+(PNOM[paysOf(b)]||paysOf(b))+') masqué par le filtre : '+esc(b.nom)+(b.prix!=null?' à '+eur(b.prix):'')+'.</div>';
  var al=(m.alternatives||[]).filter(pOk);n+=al.length;h+=al.map(function(x){return agOffre(x,false)}).join("");
  var et=(m.etranger||[]).filter(pOk);if(et.length){n+=et.length;h+='<div class="mute small" style="margin:10px 0 2px"><b>À l\'étranger</b> (livrable en France, port à ajouter'+(m.etranger_resume?' : '+esc(m.etranger_resume):'')+')</div>'+et.map(function(x){return agOffre(x,false)}).join("")}
  var oc=(m.occasions||[]).filter(pOk);if(oc.length){n+=oc.length;h+=agOcc({occasions:oc})}
  if(!n&&S.pays!=="all")h+=pVide();return h}
function seg(arr,cur,key,cls){return '<div class="seg '+(cls||"")+'">'+arr.map(function(a){return '<button data-k="'+key+'" data-v="'+a[0]+'" class="'+(String(a[0])===String(cur)?"on":"")+'">'+a[1]+'</button>'}).join("")+'</div>'}
function bars(){requestAnimationFrame(function(){requestAnimationFrame(function(){document.querySelectorAll(".view.on .fill").forEach(function(f){f.style.width=f.dataset.w+"%"})})})}
function palSeg(){return seg(C.cartes.filter(function(c){return !c.actuel}).map(function(c){return [c.n,c.n]}),S.card,"card")}
function gpuInput(p){return p.custom?'<div class="row2"><span>Ton prix pour la '+p.nom+' (€), facultatif</span><input id="gpuprice" type="number" inputmode="numeric" min="0" placeholder="0" value="'+(manual(p.nom)||"")+'" style="width:100px;background:#101217;border:1px solid var(--line);border-radius:10px;padding:9px 10px;color:var(--fg);font-size:16px"></div>':""}

/* ===== Agent IA partout : helpers ===== */
var MA2AG={gpu:"gpu",psu:"alim",case:"boitier",cool:"ventirad",kb:"clavier",mouse:"souris",screen:"ecran"};
var CP2AG={gpu:"gpu",psu:"alim",case:"boitier",cooler:"ventirad",fans:"ventilateurs",paste:"pate",msi:"ecran",clavier:"clavier",souris:"souris"};
var AGCOMPS=[["gpu","Carte graphique"],["case","Boîtier"],["fans","Ventilateurs"],["cooler","Ventirad"],["paste","Pâte"],["msi","Écran"],["clavier","Clavier"],["souris","Souris"],["psu","Alimentation"]];
function agOn(){return !!(AG&&AG.updated&&AG.missions)}
function agM(k){var m=agOn()&&AG.missions[k];return m&&m.meilleur?m:null}
function agPx(o){return o&&o.prix!=null?eur(o.prix):"prix non lu"}
function agStamp(){return 'Bench refait par l\'agent IA '+ago(AG.updated)+' ('+fmtDate(AG.updated)+')'}
function agPick(k,lab){var m=agM(k);if(!m)return "";var o=m.meilleur,u=safeUrl(o.url);
  return '<div class="row2"><span><span class="pill good">Agent IA</span> <b>'+esc(o.nom)+'</b><br><span class="mute small">'+esc(o.site)+'</span></span><span class="r"><b>'+agPx(o)+'</b>'+(u?'<br><a class="lnk small" href="'+u+'" target="_blank" rel="noopener noreferrer">Voir →</a>':'')+'</span></div>'}
function agPanier(){var pa=AG&&AG.panier;if(!pa||!pa.lignes||!pa.lignes.length)return "";
  return '<div class="card"><b style="font-size:17px">Panier conseillé par l\'agent</b>'+pa.lignes.map(function(l){var m=agM(l.mission),u=m?safeUrl(m.meilleur.url):null;
      return '<div class="row2"><span><b>'+esc(l.nom)+'</b><br><span class="mute small">'+esc(m?m.titre:l.mission)+' · '+esc(l.site)+(l.illicado?' · carte Illicado possible':'')+'</span></span><span class="r"><b>'+(l.prix!=null?eur(l.prix):"prix non lu")+'</b>'+(u?'<br><a class="lnk small" href="'+u+'" target="_blank" rel="noopener noreferrer">Voir →</a>':'')+'</span></div>'}).join("")+
    '<div class="row2"><span><b>Total</b>'+(pa.illicado_utilise?'<br><span class="mute small">dont '+eur(pa.illicado_utilise)+' sur la carte Illicado</span>':'')+'</span><span class="r"><b>'+eur(pa.total||0)+'</b>'+(pa.reste_a_payer!=null?'<br><span class="small">reste à payer '+eur(pa.reste_a_payer)+'</span>':'')+'</span></div>'+
    (pa.conseil?'<p class="small" style="margin:8px 0 0">'+esc(pa.conseil)+'</p>':'')+'</div>'}

/* ===== Ma config ===== */
function vConfig(){
  var chg=C.ma.filter(function(c){return c.statut==="change"}).length;
  var pa=agOn()&&AG.panier;
  return '<h2>Ce que j\'ai</h2><p class="sub">'+(C.ma.length-chg)+' pièces à garder, '+chg+' à changer.'+(pa?' '+agStamp()+' : panier à '+eur(pa.total||0)+'.':'')+'</p><div class="grid g2">'+C.ma.map(function(c){var m=agM(MA2AG[c.id]),o=m&&m.meilleur;
    var note=o?'<p style="color:var(--fg)"><span class="pill good">Agent IA</span> '+(c.id==="screen"?'Écran principal : ':c.id==="psu"?'':'Remplacé par ')+'<b>'+esc(o.nom)+'</b>'+(o.prix?' · '+eur(o.prix)+' ('+esc(o.site)+')':o.prix==null?' · prix non lu ('+esc(o.site)+')':'')+'</p><p class="mute small">'+esc(m.compare_au_choix_actuel||m.resume)+'</p>':'<p style="color:var(--fg)">'+c.note+'</p>';
    return '<div class="card cfg"><div class="top"><h3>'+c.nom+'</h3><span class="pill '+c.statut+'">'+(c.statut==="garde"?"Je garde":c.statut==="achete"?"Acheté":"À changer")+'</span></div><b>'+c.val+'</b><p>'+c.detail+'</p>'+note+'</div>'}).join("")+'</div>'}

/* ===== Objectif ===== */
function vObjectif(){if(agOn()&&AG.panier)return vObjectifAg()+'<h2 style="margin-top:30px;font-size:20px">Simuler une autre carte</h2><p class="sub">Ancien calcul : paliers du document et relevé horaire des prix.</p>'+vObjectifDoc(true);return vObjectifDoc(false)}
var HORS_OBJ=["ecran","clavier","souris"];
function vObjectifAg(){var pa0=AG.panier,r=S.resale,alim=agM("alim");var lg=pa0.lignes.filter(function(l){return HORS_OBJ.indexOf(l.mission)<0});var tot=Math.round(lg.reduce(function(s,l){return s+(l.prix||0)},0)*100)/100,used=pa0.illicado_utilise||0,rest=Math.round((tot-used)*100)/100,pa={lignes:lg,total:tot,illicado_utilise:used,reste_a_payer:rest};
  var h='<h2>Ce que je dois avoir</h2><p class="sub">'+agStamp()+' : le meilleur choix de chaque pièce, revérifié chaque jour.</p>'+
  '<div class="card"><div class="mute small">Total du panier de l\'agent</div><div class="big" style="color:#8fd3ff">'+eur(pa.total||0)+'</div><div class="mute small">'+(pa.illicado_utilise?'dont '+eur(pa.illicado_utilise)+' sur la carte Illicado · reste à payer '+eur(rest):'carte Illicado pas encore utilisée dans ce total')+(pa.lignes.some(function(l){return l.prix==null})?' · certains prix non lus, non comptés':'')+'</div>'+
  '<div class="row2" style="margin-top:14px"><span>Revente de la 1070 et de l\'alim (€)</span><input id="resale" type="number" inputmode="numeric" min="0" placeholder="0" value="'+(r||"")+'" style="width:100px;background:#101217;border:1px solid var(--line);border-radius:10px;padding:9px 10px;color:var(--fg);font-size:16px"></div>'+
  (r?'<div class="row2"><span>Reste à payer après revente</span><span class="r"><b>'+eur(Math.max(0,Math.round((rest-r)*100)/100))+'</b></span></div>':'')+'</div>'+
  '<div class="mute small" style="margin:8px 0">Écran, clavier et souris : voir Prix &gt; Mon panier.</div>';
  h+='<div id="pc3d-slot"></div><h2 style="margin-top:26px;font-size:20px">À acheter</h2><div class="grid">'+pa.lignes.map(function(l){var m=agM(l.mission),u=m?safeUrl(m.meilleur.url):null;
    return '<div class="card"><div class="mute small">'+esc(m?m.titre:l.mission)+'</div><b style="font-size:17px">'+esc(l.nom)+'</b><div class="price-line"><span class="big" style="font-size:24px">'+(l.prix!=null?eur(l.prix):"Prix non lu")+'</span><span class="small mute">'+esc(l.site)+(l.illicado?' · carte Illicado':'')+'</span></div>'+(u?'<a class="lnk small" href="'+u+'" target="_blank" rel="noopener noreferrer">Voir l\'offre →</a>':'')+'</div>'}).join("")+'</div>';
  h+='<h2 style="margin-top:26px;font-size:20px">Je garde</h2><div class="card">'+(alim?'<div class="row2"><span><b>Alimentation</b><br><span class="mute small">'+esc(alim.resume)+'</span></span><span class="r">'+esc(alim.meilleur.nom)+'</span></div>':'')+D.gardes.map(function(g){return '<div class="row2"><span><b>'+g[0]+'</b><br><span class="mute small">'+g[2]+'</span></span><span class="r">'+g[1]+'</span></div>'}).join("")+'</div>';
  return h}
function vObjectifDoc(sim){var p0=pal(),p=Object.assign({},p0,{items:p0.items.filter(function(i){return i.k!=="Écran principal"})}),t=total(p);var r=sim?0:S.resale;var net={lo:Math.max(0,t.lo-r),hi:Math.max(0,t.hi-r)};
  return (sim?'':'<h2>Ce que je dois avoir</h2><p class="sub">Choisis une carte : tout le site se cale dessus (alimentation comprise).</p>')+palSeg()+
  '<div class="card"><div class="mute small">'+(p.custom?(p.items.some(function(i){return i.inconnu})?'Total hors carte graphique : aucun prix en stock trouvé, saisis le tien':(manual(p.nom)?'Total avec la carte à ton prix':'Total avec la carte à son meilleur prix en stock')):'Budget annoncé (écran compris) '+p.cible)+'</div><div class="big" style="color:'+p.accent+'">'+tl(p,t)+'</div><div class="mute small">total estimé · '+p.sous+'</div>'+gpuInput(p)+
  (sim?'':'<div class="row2" style="margin-top:14px"><span>Revente de la 1070 et de l\'alim (€)</span><input id="resale" type="number" inputmode="numeric" min="0" placeholder="0" value="'+(r||"")+'" style="width:100px;background:#101217;border:1px solid var(--line);border-radius:10px;padding:9px 10px;color:var(--fg);font-size:16px"></div>')+
  (r?'<div class="row2"><span>Total après revente</span><span class="r"><b>'+tl(p,net)+'</b></span></div>':'')+'</div>'+
  (sim?'':'<div id="pc3d-slot"></div>')+'<h2 style="margin-top:26px;font-size:20px">À acheter</h2><div class="grid">'+p.items.map(function(it){var x=pr(it);
    return '<div class="card"><div class="mute small">'+it.k+'</div><b style="font-size:17px">'+it.n+'</b><div class="price-line"><span class="big" style="font-size:24px">'+(it.inconnu?'À relever':it.lo===it.hi?eur(x.lo):"env. "+eur(it.lo)+" à "+eur(it.hi))+'</span><span class="small mute">'+(x.live?"relevé "+ago(x.checked):it.s)+'</span></div></div>'}).join("")+'</div>'+
  deBlock([S.card],"Ta carte en Allemagne")+(sim?'':
  '<h2 style="margin-top:26px;font-size:20px">Je garde</h2><div class="card">'+D.gardes.map(function(g){return '<div class="row2"><span><b>'+g[0]+'</b><br><span class="mute small">'+g[2]+'</span></span><span class="r">'+g[1]+'</span></div>'}).join("")+'</div>')}

/* ===== Pièces ===== */
function vCompo(){if(agOn())return vCompoAg();var p=pal(),CP=COMPS.filter(function(c){return item(p,c[0])}).concat([["clavier","Clavier"],["souris","Souris"]]);if(S.comp!=="clavier"&&S.comp!=="souris"&&!item(p,S.comp))S.comp="gpu";
  if(S.comp==="clavier"||S.comp==="souris"){var ac=achCat(S.comp);return '<h2>Pièce par pièce</h2><p class="sub">Ce que j\'ai contre ce que je dois avoir.</p>'+palSeg()+seg(CP,S.comp,"comp")+'<div class="note">'+ac.why+'</div>'+achList(S.comp)}var it=item(p,S.comp),m=C.ma.filter(function(c){return c.id===MAPMA[S.comp]})[0];var x=pr(it);
  var h='<h2>Pièce par pièce</h2><p class="sub">Ce que j\'ai contre ce que je dois avoir.</p>'+palSeg()+seg(CP,S.comp,"comp");
  h+='<div class="vs"><div class="c"><small>Actuel</small><b>'+(S.comp==="gpu"?C.ma[1].val:S.comp==="psu"?C.ma[2].val:m.val)+'</b><span class="mute small">'+(S.comp==="gpu"?C.ma[1].detail:S.comp==="psu"?C.ma[2].detail:m.detail)+'</span></div><div class="c t"><small>Cible</small><b>'+it.n+'</b><span class="mute small">'+it.s+'</span></div></div>';
  h+='<div class="card" style="margin-top:12px"><div class="price-line" style="margin-top:0"><span class="big">'+(it.inconnu?'À relever':it.lo===it.hi?eur(x.lo):"env. "+eur(it.lo)+" à "+eur(it.hi))+'</span><span class="pill '+(x.live?"good":"mid")+'">'+(x.live?"Relevé "+ago(x.checked):"Prix du document")+'</span></div>'+
  (S.comp==='gpu'?gpuInput(p):'')+(it.w?'<div class="note">⚠ '+it.w+'</div>':'')+(it.u?'<a class="btn" href="'+it.u+'" target="_blank" rel="noopener">Voir l\'offre →</a>':'<p class="mute small" style="margin-top:12px">'+(S.comp==='gpu'?'Aucune offre neuve en stock trouvée chez Alternate, LDLC, Materiel.net et Grosbill : saisis le prix que tu trouves ailleurs.':'Pas encore choisi : à chercher.')+'</p>')+'</div>';
  var al=S.comp==="gpu"&&p.alt;if(al)h+='<div class="card" style="margin-top:12px"><div class="mute small">Alternative</div><b>'+al.n+'</b> · '+eur(prAlt(al))+'<p class="mute small" style="margin:4px 0">'+al.s+'. '+al.note+'</p><a class="lnk" href="'+al.u+'" target="_blank" rel="noopener">Voir →</a></div>';
  if(S.comp==="gpu")h+=deBlock([S.card]);
  var tips={gpu:"Vérifier la longueur de la carte dans le boîtier. "+G(S.card).vram+" Go de mémoire vidéo ("+G(S.card).type+"), "+G(S.card).w+" W.",psu:"Puissance recommandée par le fabricant : "+G(S.card).psu+" W minimum pour cette carte.",case:"Mesurer la hauteur maximale de ventirad et la longueur maximale de carte avant de commander.",cooler:"Le DeepCool AG400 Digital Plus mesure 152,7 mm de haut (limite du boîtier : 165 mm). L'afficheur demande un connecteur USB 2.0 interne libre.",fans:"Pack de 5 : prévoir le sens du flux (entrée devant, sortie derrière et dessus).",paste:"Refaire la pâte lors du changement de ventirad.",msi:"27 pouces 1440p 240 Hz : ta RX 9070 y donne tout. Ton MSI G2442C reste en second écran pour YouTube et Discord (dalle et couleurs différentes, ce n'est pas gênant pour ça)."};
  return h+'<div class="note ok">'+tips[S.comp]+'</div>'+((S.comp==="case"||S.comp==="cooler")?achList(S.comp==="case"?"boitier":"ventirad"):"")}
function cpActuel(k){var id={gpu:"gpu",psu:"psu",case:"case",cooler:"cool",fans:"case",paste:"cool",msi:"screen",clavier:"kb",souris:"mouse"}[k];return C.ma.filter(function(c){return c.id===id})[0]}
function vCompoAg(){var ks=AGCOMPS.map(function(c){return c[0]});if(ks.indexOf(S.comp)<0)S.comp="gpu";var k=S.comp,m=agM(CP2AG[k]),a=cpActuel(k);
  var h='<h2>Pièce par pièce</h2><p class="sub">Ce que j\'ai contre le choix de l\'agent IA ('+ago(AG.updated)+').</p>'+seg(AGCOMPS,k,"comp")+paysBar();
  if(!m)return h+'<div class="note">L\'agent n\'a pas encore de résultat pour cette pièce.</div>';var o=m.meilleur;
  h+='<div class="vs"><div class="c"><small>Actuel</small><b>'+(k==="fans"?"Ventilateurs du boîtier actuel":k==="paste"?"Pâte d'origine":a.val)+'</b><span class="mute small">'+(a?a.detail:"")+'</span></div><div class="c t"><small>Choix de l\'agent</small><b>'+esc(o.nom)+'</b><span class="mute small">'+esc(o.site)+' · '+esc(o.stock)+'</span></div></div>';
  h+='<div class="card" style="margin-top:12px"><b style="font-size:17px">'+esc(m.titre)+'</b>'+(m.erreur?'<div class="mute small" style="margin:4px 0">'+esc(m.erreur)+'</div>':'')+'<p class="small" style="margin:6px 0 8px">'+esc(m.resume)+'</p>'+agListe(m)+
    (m.avertissements&&m.avertissements.length?'<div class="mute small" style="margin-top:6px">⚠ '+m.avertissements.map(esc).join("<br>⚠ ")+'</div>':'')+(m.verifie?'<div class="mute small" style="margin-top:6px">Recherche du '+fmtDate(m.verifie)+'</div>':'')+'</div>';
  if(m.compare_au_choix_actuel)h+='<div class="note ok">'+esc(m.compare_au_choix_actuel)+'</div>';
  if(k==="gpu"&&pOkC("DE"))h+=deBlock(["RX 9070","RX 9070 XT"]);
  return h}
function prAlt(a){var r=P.items[a.id];return r&&r.source==="site"?r.price:a.p}

/* ===== Bench ===== */
function vBench(){var h='<h2>Benchmarks</h2><p class="sub">Cartes proposées et pièces que je garde. Sources du '+C.bench_date+'.</p>'+seg([["cartes","Cartes graphiques"],["gardes","Pièces que je garde"],["achats","Ventirads, boîtiers, claviers, souris"]],S.bsec,"bsec");
  if(S.bsec==="gardes")return h+vGardes();
  if(S.bsec==="achats")return h+["ventirad","boitier","clavier","souris"].map(function(i){return '<h2 style="margin-top:20px;font-size:20px">'+achCat(i).n+'</h2>'+(agM(i)?'<div class="card">'+agPick(i)+'</div>':'')+achList(i)}).join("");
  h+=vRank()+
  '<h2 style="margin-top:26px;font-size:20px">Toutes les cartes</h2><p class="sub">Fiche technique. Aucun prix inventé : ceux des paliers sont plus haut, les autres sont à relever.</p><div class="grid g2">'+C.cartes.map(function(c){
    var low=c.vram<16;return '<div class="card"><div class="top" style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:17px">'+c.n+'</b>'+(c.actuel?'<span class="pill change">Actuelle</span>':low?'<span class="pill bad">Moins de 16 Go</span>':'<span class="pill good">16 Go ou +</span>')+'</div>'+
    '<div class="row2"><span class="mute">Mémoire</span><span class="r">'+c.vram+' Go '+c.type+'</span></div><div class="row2"><span class="mute">Bus</span><span class="r">'+c.bus+' bits</span></div><div class="row2"><span class="mute">Consommation</span><span class="r">'+c.w+' W</span></div><div class="row2"><span class="mute">Alim conseillée</span><span class="r">'+c.psu+' W</span></div><div class="row2"><span class="mute">Perf. relative</span><span class="r">'+(c.perf!=null?c.perf:"non sourcée")+'</span></div></div>'}).join("")+'</div>'+
  '<h2 style="margin-top:26px;font-size:20px">En Allemagne</h2>'+deBlock(["RX 9070","RX 9070 XT"],"RX 9070 et 9070 XT")+
  '<h2 style="margin-top:26px;font-size:20px">Sources</h2><div class="card">'+C.sources.map(function(x){return '<div class="row2"><a class="lnk" href="'+x[1]+'" target="_blank" rel="noopener">'+x[0]+'</a></div>'}).join("")+'</div>';return h}
/* ===== Classement de toutes les cartes (Tom's Hardware) ===== */
function rkChoix(n){var m=agM("gpu"),nom=m&&m.meilleur?m.meilleur.nom:"";var i=nom.indexOf(n);return i>=0&&!/^\s*(XT|Ti|Super|GRE)\b/i.test(nom.slice(i+n.length))}
function vRank(){var G=window.GPURANK;if(!G)return '<div class="note">Classement indisponible.</div>';
  var rt=S.rkm==="rt",ri=+S.rkr||0,RES=["1080p","1440p","4K"];
  var rows=G.cartes.filter(function(c){return (S.rkb==="all"||c.m===S.rkb)&&(!rt||c.rt)}).map(function(c){var f=(rt?c.rt:c.r)[ri],pc=(rt?c.rtp:c.rp)[ri],b=tbest(c.n)||null,spec=C.cartes.filter(function(x){return x.n===c.n})[0];
    return {c:c,f:f,pc:pc,b:b,epf:b?b.prix/f:null,psu:spec?spec.psu:null}});
  rows.sort(function(a,b){if(S.rkt==="prix"){if(a.epf==null&&b.epf==null)return b.f-a.f;if(a.epf==null)return 1;if(b.epf==null)return -1;return a.epf-b.epf}return b.f-a.f});
  var max=Math.max.apply(null,rows.map(function(r){return r.f})),i9=G.cartes.filter(function(c){return c.n==="RX 9070 XT"})[0];
  var h='<h2 style="margin-top:6px;font-size:20px">Classement de toutes les cartes</h2><p class="sub">'+G.cartes.length+' cartes testées sur la même machine ('+G.cpu+'), FPS moyens en réglages Ultra. '+esc(G.source)+', mise à jour du '+G.maj.split("-").reverse().join("/")+'.</p>'+
    seg([["r","Sans ray tracing"],["rt","Ray tracing"]],S.rkm,"rkm","small")+seg([[0,"1080p"],[1,"1440p"],[2,"4K"]],ri,"rkr","small")+seg([["perf","Classer par FPS"],["prix","Classer par € / image"]],S.rkt,"rkt","small")+seg([["all","Toutes"],["NVIDIA","NVIDIA"],["AMD","AMD"],["Intel","Intel"]],S.rkb,"rkb","small");
  h+='<div class="card rk">'+rows.map(function(r,k){var c=r.c,me=rkChoix(c.n),col=me?"linear-gradient(90deg,#6ee7a888,#6ee7a8)":c.m==="AMD"?"linear-gradient(90deg,#ff8a7a66,#ff8a7a)":c.m==="Intel"?"linear-gradient(90deg,#8fd3ff66,#8fd3ff)":"linear-gradient(90deg,#9be36c66,#9be36c)";
    return '<div class="rk-row'+(me?' me':'')+'"><span class="rk-n">'+(k+1)+'</span><div class="rk-b"><div class="rk-t"><b>'+c.n+'</b>'+(me?' <span class="pill good">ton choix</span>':'')+(r.psu&&r.psu>750?' <span class="pill bad">alim '+r.psu+' W</span>':'')+'<span class="rk-f">'+r.f.toLocaleString("fr-FR")+' i/s</span></div>'+
      '<div class="track"><div class="fill" data-w="'+(r.f/max*100)+'" style="background:'+col+'"></div></div>'+
      '<div class="mute small">'+c.m+' · '+r.pc.toLocaleString("fr-FR")+' % de la RTX 5090'+(r.b?' · dès <b>'+eur(Math.round(r.b.prix))+'</b> ('+r.b.site+')'+' · '+eur(Math.round(r.epf*100)/100)+' / image':'')+'</div></div></div>'}).join("")+'</div>';
  h+='<div class="note">'+esc(G.note)+' Les prix « dès » sont ceux du relevé horaire (France, en stock) quand la carte y est suivie ; sinon le classement par € / image la met en fin de liste. Ta GTX 1070 n\'est pas dans ce test : d\'après HowManyFPS, la RTX 5070 Ti va environ 4,9 fois plus vite qu\'elle, ce qui la placerait vers '+(i9?Math.round(G.cartes.filter(function(c){return c.n==="RTX 5070 Ti"})[0].r[2]/4.92):"")+' i/s en 4K (estimation, autre source). <a class="lnk" href="'+G.url+'" target="_blank" rel="noopener">Voir le tableau d\'origine →</a></div>';
  return h}
function vGardes(){var sel=C.gardes.filter(function(g){return g.id===S.garde})[0]||C.gardes[0];
  var order=C.gardes.slice().sort(function(a,b){return a.prio-b.prio});
  var h='<div class="note ok"><b>Ordre conseillé pour améliorer</b><br>'+order.map(function(g,i){return (i+1)+". "+g.nom}).join(" · ")+' <span class="mute">(après la carte graphique et l\'alimentation)</span></div>'+
  seg(C.gardes.map(function(g){return [g.id,g.nom]}),sel.id,"garde");
  h+='<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:19px">'+sel.actuel+'</b><span class="pill '+(sel.prio<=2?"good":"mid")+'">Gain : '+sel.gain+'</span></div><p class="mute small" style="margin:6px 0 0">'+sel.sock+'</p><p style="margin-top:10px">'+sel.note+'</p></div>';
  if(sel.opts.length){h+='<div class="card" style="margin-top:12px"><div class="sh mute small" style="margin-bottom:6px">Comparatif</div>'+sel.opts.map(function(o){return '<div class="row2"><span><b>'+o.n+'</b>'+(o.actuel?' <span class="pill change">Actuel</span>':'')+'<br><span class="mute small">'+o.c+'</span></span><span class="r mute small">'+o.f+(o.w?'<br>'+o.w+' W max':'')+'</span></div>'}).join("")+'</div>'}
  h+='<div class="note">'+sel.verdict+'</div>';
  if(sel.src.length)h+='<div class="card" style="margin-top:12px">'+sel.src.map(function(x){return '<div class="row2"><a class="lnk" href="'+x[1]+'" target="_blank" rel="noopener">'+x[0]+'</a></div>'}).join("")+'</div>';
  return h}

/* ===== Goulot ===== */
function vGoulot(){var spec=C.cartes[Math.min(S.gpu,C.cartes.length-1)],g=spec.n,cur=!!spec.actuel,psu=750;
  var load=spec.w+C.cpuW+C.autresW,pct=Math.round(load/psu*100);var pc=pct>85?"bad":pct>75?"mid":"good";
  var res=S.res;var strong=spec.perf!=null&&spec.perf>=114;
  var gpuBound=res==="4k"||(res==="1440p"&&!strong)||(res==="1080p"&&cur);
  var items=[];
  items.push({t:"Carte graphique",c:gpuBound?(cur?"bad":"mid"):"good",d:gpuBound?(cur?"La carte limite presque tout en "+res.toUpperCase()+" : le processeur attend la GTX 1070.":"En "+res.toUpperCase()+", c'est la carte qui fixe les FPS, pas le processeur. C'est le comportement voulu."):"En "+res.toUpperCase()+" avec la "+g+", le processeur peut commencer à limiter. Règle générale, pas une mesure."});
  items.push({t:"Mémoire vidéo ("+spec.vram+" Go)",c:spec.vram<=8?"bad":spec.vram<16?"mid":"good",d:spec.vram<=8?"8 Go est souvent insuffisant en 4K avec textures élevées : risque de saccades.":spec.vram<16?"12 Go : juste pour le 4K, et sous ton minimum de 16 Go.":"Suffisant pour le 4K sur les jeux actuels."});
  items.push({t:"Alimentation actuelle (750 W)",c:pc,d:"Charge estimée "+load+" W ("+spec.w+" carte + "+C.cpuW+" processeur max + "+C.autresW+" reste) soit "+pct+" % de l'alim. "+(spec.psu>750?"Le fabricant conseille "+spec.psu+" W : à remplacer.":"Marge correcte.")+(agM("alim")?" Agent IA : "+esc(agM("alim").meilleur.nom)+".":"")});
  items.push({t:"Ventirad actuel (Pure Rock Slim 2)",c:"bad",d:"Donné pour ~145 W alors que le processeur monte à "+C.cpuW+" W : il bride le processeur en jeu lourd. "+(agM("ventirad")?"Choix de l'agent IA : "+esc(agM("ventirad").meilleur.nom)+" ("+agPx(agM("ventirad").meilleur)+").":"Le DeepCool AG400 Digital Plus (152,7 mm, 2 ventilateurs) règle le problème.")});
  items.push({t:"Processeur i5-14600KF",c:"good",d:"14 cœurs, largement suffisant pour le 4K. À surveiller seulement en 1080p avec une carte très rapide."});
  items.push({t:"Mémoire DDR5 32 Go",c:"good",d:"Aucun frein pour le jeu. Vérifie que XMP/EXPO est activé."});
  items.push({t:"Carte mère B760",c:"good",d:"Pas un frein de performance. BIOS à jour : la stabilité des 13e/14e générations est couverte."});
  var worst=items.filter(function(i){return i.c==="bad"});
  var lab={bad:"Limite",mid:"À surveiller",good:"OK"};
  var ag=agM("gpu");
  return '<h2>Goulots d\'étranglement</h2><p class="sub">Où ma config se fait freiner, selon la carte et la résolution.</p>'+(ag?'<div class="note ok"><span class="pill good">Agent IA</span> Carte conseillée : <b>'+esc(ag.meilleur.nom)+'</b> à '+agPx(ag.meilleur)+'. Choisis-la ci-dessous pour voir ses goulots.</div>':'')+
  seg(C.cartes.map(function(c,i){return [i,c.actuel?c.n+" (actuel)":c.n]}),S.gpu,"gpu")+seg([["1080p","1080p"],["1440p","1440p"],["4k","4K"]],S.res,"res")+
  '<div class="note '+(worst.length?"bad":"ok")+'"><b>'+(worst.length?worst.length+" maillon"+(worst.length>1?"s":"")+" limitant"+(worst.length>1?"s":""):"Aucun maillon bloquant")+'</b><br>'+(worst.length?worst.map(function(w){return w.t}).join(" · "):"Cette configuration est équilibrée pour "+res.toUpperCase()+".")+'</div>'+
  '<div class="card gauge" style="margin-top:12px"><div class="lab"><span>Charge de l\'alimentation actuelle</span><b>'+load+' / '+psu+' W</b></div><div class="track"><div class="fill" data-w="'+Math.min(pct,100)+'" style="background:'+(pc==="bad"?"var(--warn)":pc==="mid"?"var(--a3)":"var(--ok)")+'"></div></div><div class="mute small">Estimation : puissance max de la carte + processeur à pleine charge + 75 W pour le reste. Pas une mesure.</div></div>'+
  items.map(function(i){return '<div class="verdict"><span class="pill '+i.c+'">'+lab[i.c]+'</span><div><b>'+i.t+'</b>'+i.d+'</div></div>'}).join("")}

/* ===== Prix ===== */
function vPrix(){if(S.psec==='agent')return vAgent();if(S.psec==='bench')return vTarifs();if(S.psec==='ecrans')return vEcrans();if(S.psec==='achats')return vAchats();var p=pal();var rows=p.items.slice();var h='<h2>Prix</h2>'+seg(PSEG,S.psec,"psec")+(agOn()&&AG.panier?'<p class="sub">'+agStamp()+'. Détail pièce par pièce : onglet Agent IA.</p>'+agPanier()+'<h2 style="margin-top:26px;font-size:20px">Simulation par carte</h2>':'')+'<p class="sub">'+(live()?"Relevé automatique toutes les heures, quand les sites répondent.":"Pour l'instant : prix du document du "+D.releve+". Le relevé automatique n'a pas encore lu de page.")+'</p>'+palSeg();
  var deals=[];
  h+='<div class="card">'+rows.map(function(it){var x=pr(it),r=P.items[it.id]||{},ref=(r.ref||it.lo)*(it.q||1);var d=x.live&&it.lo===it.hi?x.lo-ref:0;if(d<=-ref*0.03)deals.push([it,x.lo,ref]);
    var st=x.live?'<span class="pill good">Relevé '+ago(x.checked)+'</span>':'<span class="pill mid">Document</span>';
    return '<div class="row2"><span><b>'+it.k+'</b><br><span class="mute small">'+it.n+'</span><br>'+st+(x.live&&x.stock===false?' <span class="pill bad">Rupture</span>':'')+'</span><span class="r"><b>'+(it.inconnu?'À relever':it.lo===it.hi?eur(x.lo):eur(it.lo)+" – "+eur(it.hi))+'</b>'+(d?'<br><span class="delta '+(d<0?"dn":"up")+' small">'+(d<0?"":"+")+eur(Math.round(d*100)/100)+' vs doc</span>':'')+(it.u?'<br><a class="lnk small" href="'+it.u+'" target="_blank" rel="noopener">Voir →</a>':'')+'</span></div>'}).join("")+
  '<div class="row2"><b>Total</b><span class="r"><b>'+tl(p,total(p))+'</b></span></div></div>';
  h+=deBlock([S.card],"Ta carte en Allemagne");
  if(deals.length)h+='<div class="note ok"><b>Baisse détectée</b><br>'+deals.map(function(d){return d[0].k+" : "+eur(d[1])+" au lieu de "+eur(d[2])}).join("<br>")+'</div>';
  h+='<h2 style="margin-top:26px;font-size:20px">Bons plans</h2><div class="grid">'+D.bonsPlans.map(function(b){return '<div class="card"><span class="pill '+(b.warn?"bad":"good")+'">'+b.tag+'</span><b style="display:block;margin:10px 0 4px;font-size:17px">'+b.t+'</b><span class="big" style="font-size:26px">'+b.p+'</span><p class="mute small" style="margin-top:6px">'+b.d+'</p>'+(b.u?'<a class="lnk small" href="'+b.u+'" target="_blank" rel="noopener">Voir l\'offre →</a>':'')+'</div>'}).join("")+'</div>';
  return h}

/* ===== Écrans 1440p ===== */
function vEcrans(){
  var h='<h2>Prix</h2>'+seg(PSEG,S.psec,"psec")+paysBar()+'<p class="sub">Écrans 27 pouces 1440p pour ton PC : une carte capable de 4K y tourne très au-dessus de 100 FPS. Prix relevés automatiquement toutes les heures.</p>';
  var rows=D.ecrans.filter(function(e){return pOk({url:e.u,site:e.s})}).map(function(e){return {e:e,x:pr(e.lo!==undefined?e:{id:e.id,lo:e.p,hi:e.p})}}).sort(function(a,b){return a.x.lo-b.x.lo});
  if(!rows.length)return h+'<div class="note">Aucun écran relevé '+(S.pays==="ES"?"en Espagne":S.pays==="DE"?"en Allemagne":"dans ce pays")+' pour l\'instant. Les offres de l\'agent IA (onglet Agent IA) peuvent en contenir.</div>';
  return h+'<div class="grid g2">'+rows.map(function(r){var e=r.e,x=r.x;
    return '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:17px">'+e.n+pFlag({url:e.u,site:e.s})+'</b><span class="pill '+(e.tag==="OLED"?"mid":"good")+'">'+e.tag+'</span></div><div class="mute small" style="margin:4px 0 8px">'+e.spec+'</div><p class="mute small" style="margin:0 0 8px">'+e.d+'</p>'+
    '<div class="price-line"><span class="big" style="font-size:24px">'+eur(x.lo)+'</span><span class="small mute">'+(x.live?"relevé "+ago(x.checked):e.s)+'</span></div>'+(x.live&&x.stock===false?'<span class="pill bad">Rupture</span> ':'')+'<a class="btn" href="'+e.u+'" target="_blank" rel="noopener">Voir l\'offre →</a></div>'}).join("")+'</div><div class="note" style="margin-top:14px">Caractéristiques (fréquence, dalle) lues sur la fiche du revendeur. Vérifie la fiche avant d\'acheter : les modèles et les prix changent souvent.</div>'}



/* ===== Offres allemandes : bloc réutilisable ===== */
function deBlock(names,title){
  var rows=D.de.cartes.filter(function(x){return names.indexOf(x.carte)>=0}).sort(function(a,b){return a.p-b.p});if(!rows.length)return "";
  return '<div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:17px">'+(title||"En Allemagne")+'</b><span class="pill mid">indicatif</span></div><div class="mute small" style="margin:2px 0 8px">TVA allemande comprise, frais de port et TVA française éventuelle en plus. Relevé du '+D.de.releve+'. Alza.de est une vraie boutique (tchèque, très grande), avis mitigés sur Trustpilot. Alza.de ne livre pas en France (constaté) : ses prix sont retirés. Les prix Geizhals peuvent venir de boutiques qui ne livrent pas en France : vérifie sur la fiche de la boutique avant de commander.</div>'+rows.map(function(x){var fr=(T.cartes&&T.cartes[x.carte]?T.cartes[x.carte].offres:[]).filter(function(o){return o.meilleur}).map(function(o){return o.meilleur.prix}).sort(function(a,b){return a-b})[0],df=fr?Math.round(x.p-fr):null;
    return '<div class="row2"><span><b>'+x.n+'</b><br><span class="mute small">'+x.carte+' · '+x.s+' · '+x.d+'</span>'+(x.fr?' <span class="pill bad">Livraison en France non confirmée</span>':'')+'</span><span class="r"><b>'+eur(x.p)+'</b>'+(df!==null?'<br><span class="delta '+(df<0?"dn":"up")+' small">'+(df<0?"":"+")+eur(df)+' vs France</span>':'')+'<br><a class="lnk small" href="'+x.u+'" target="_blank" rel="noopener">Voir →</a></span></div>'}).join("")+'</div>'}

/* ===== Achats : vues partagées ===== */
function achCat(id){return D.achats.cats.filter(function(c){return c.id===id})[0]}
function achList(id){var c=achCat(id);if(!c)return "";
  var rows=c.opts.slice().sort(function(a,b){return a.sans.p-b.sans.p}),max=Math.max.apply(null,rows.map(function(o){return o.sans.p}));
  return '<div class="card" style="margin-top:12px"><div class="mute small" style="margin-bottom:6px">'+c.n+' : sans carte (barre) et avec carte Illicado</div>'+rows.map(function(o){
    return '<div><div class="br" style="grid-template-columns:118px 1fr 78px"><span class="nm">'+o.n.replace("Thermalright ","").replace("Logitech ","").replace("G-Lab ","").slice(0,22)+'</span><div class="track"><div class="fill" data-w="'+(o.sans.p/max*100)+'" style="background:linear-gradient(90deg,#8fd3ff88,#8fd3ff)"></div></div><span class="v">'+eur(o.sans.p)+'</span></div><div class="mute small" style="margin:-6px 0 6px 0">'+o.spec+' · '+(o.avec?'avec carte '+eur(o.avec.p)+' ('+o.avec.s.replace(/ \(.*/,"")+')':'pas chez une enseigne Illicado')+'</div></div>'}).join("")+'<div class="mute small">Détail et liens : Prix, onglet Carte Illicado.</div></div>'}

/* ===== Achats : avec / sans carte Illicado ===== */
function vAchats(){
  var A=D.achats,h='<h2>Prix</h2>'+seg(PSEG,S.psec,"psec");
  function mn(o,k){return o[k]?o[k].p:null}
  function best(c,k){var b=null;c.opts.forEach(function(o){var p=mn(o,k);if(p!==null&&(b===null||p<b))b=p});return b}
  
  if(agOn()&&AG.panier){var il=AG.panier.lignes.filter(function(l){return l.illicado});h+='<div class="card"><span class="pill good">Agent IA</span> <b>Carte Illicado dans le panier du jour</b><p class="small" style="margin:6px 0">'+(AG.panier.illicado_utilise?eur(AG.panier.illicado_utilise)+' payés avec la carte, reste à payer '+eur(AG.panier.reste_a_payer)+'.':'Aucun prix lu chez une enseigne Illicado aujourd\'hui : la carte n\'est pas encore comptée.')+'</p>'+il.map(function(l){return '<div class="row2"><span><b>'+esc(l.nom)+'</b><br><span class="mute small">'+esc(l.site)+'</span></span><span class="r"><b>'+(l.prix!=null?eur(l.prix):"prix non lu")+'</b></span></div>'}).join("")+'<div class="mute small" style="margin-top:6px">'+agStamp()+'. Les cartes ci-dessous sont l\'ancien relevé du '+A.releve+'.</div></div>'}
  h+='<p class="sub">Prix relevés le '+A.releve+' (photos du moment, à revérifier sur la fiche). « Avec carte » = uniquement les enseignes Illicado en ligne (Amazon.fr, Boulanger, Cdiscount, Fnac, Électro Dépôt) ; Darty et Gamecash sont en magasin seulement.</p>';
  h+='<div class="card"><b>Que prendre en premier ?</b>'+
   '<div class="verdict"><span class="pill bad">1</span><div><b>Ventirad</b>Ton Slim 2 bride le processeur (145 W annoncés pour 181 W demandés). Le plus utile pour la même somme.</div></div>'+
   '<div class="verdict"><span class="pill mid">2</span><div><b>Boîtier</b>Il faut surtout du flux d\'air et de la place pour la RX 9070. '+(agM("boitier")?'Choix de l\'agent IA : '+esc(agM("boitier").meilleur.nom)+' à '+agPx(agM("boitier").meilleur)+'.':'Le M.RED Crystal Sea Air Black à 129,99 € (Grosbill / Cybertek) est choisi (fiche confirmée : carte 400 mm, ventirad 160 mm, 7 ventilateurs ARGB) ; le MUSETEX Y6 à 97,99 € sur Amazon (indisponible le 16/12) reste le second choix.')+'</div></div>'+
   '<div class="verdict"><span class="pill good">3</span><div><b>Clavier</b>Confort et plaisir, pas de gain de performance.</div></div>'+
   '<div class="verdict"><span class="pill good">4</span><div><b>Souris</b>Tu t\'en fiches : la moins chère RGB suffit.</div></div></div>';
  var tK=best(A.cats[2],"avec"),sK=A.cats[2].opts[1],g=sK.avec.p,m=A.cats[3].opts[0].avec.p,v=A.cats[0].opts[0].avec.p,b=A.cats[1].opts[0].sans.p;
  var s0=A.cats[0].opts[0].sans.p+b+A.cats[2].opts[1].sans.p+A.cats[3].opts[0].sans.p,s1=g+m+v,r2=Math.round((A.carte-s1)*100)/100;
  h+='<div class="grid g2" style="margin-top:14px"><div class="card"><span class="pill mid">Sans carte</span><b style="display:block;margin:8px 0 4px;font-size:17px">Tout au meilleur prix</b><span class="big" style="font-size:26px">'+eur(Math.round(s0*100)/100)+'</span><p class="mute small" style="margin-top:6px">AG400 Digital Plus '+eur(A.cats[0].opts[0].sans.p)+' + Crystal Sea Air Black '+eur(b)+' + Keyz Titanium HE '+eur(A.cats[2].opts[1].sans.p)+' + G203 '+eur(A.cats[3].opts[0].sans.p)+'. Plusieurs boutiques à commander.</p></div>'+
  '<div class="card"><span class="pill good">Avec la carte ('+eur(A.carte)+')</span><b style="display:block;margin:8px 0 4px;font-size:17px">Carte sur clavier, souris et ventirad</b><span class="big" style="font-size:26px">'+eur(Math.round((s1)*100)/100)+' sur la carte</span><p class="mute small" style="margin-top:6px">Keyz Titanium HE '+eur(g)+' + G203 '+eur(m)+' + AG400 Digital Plus '+eur(v)+' (Darty, en magasin). Reste '+eur(r2)+' sur la carte. Tu paies seulement le boîtier : <b>'+eur(b)+'</b> en vrai argent, au lieu de '+eur(Math.round(s0*100)/100)+'.</p></div></div>';
  h+='<div class="note" style="margin-top:14px"><b>Le boîtier peut aussi aller sur la carte</b><br>Le Crystal Sea Air Black n\'est pas chez une enseigne Illicado. Son second choix, le MUSETEX Y6, l\'est (Amazon.fr) : la carte (137 €) pourrait payer le Y6 (97,99 €), et il resterait 39,01 € pour le ventirad, si l\'offre est bien vendue par Amazon.fr et revient en stock.</div>';
  A.cats.forEach(function(c){
    var bs=best(c,"sans"),ba=best(c,"avec");
    h+='<h2 style="margin-top:26px;font-size:20px">'+c.n+'</h2><p class="mute small" style="margin:0 0 10px">'+c.why+'</p><div class="grid g2">'+c.opts.map(function(o){
      return '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:17px">'+o.n+'</b><span class="pill good">'+o.tag+'</span></div><div class="mute small" style="margin:4px 0 6px">'+o.spec+'</div><p class="mute small" style="margin:0 0 8px">'+o.d+'</p>'+
      '<div class="row2"><span><b>Sans carte</b><br><span class="mute small">'+o.sans.s+'</span></span><span class="r"><b>'+eur(o.sans.p)+'</b>'+(o.sans.p===bs?'<br><span class="delta dn small">le moins cher</span>':'')+'<br><a class="lnk small" href="'+o.sans.u+'" target="_blank" rel="noopener">Voir →</a></span></div>'+
      (o.avec?'<div class="row2"><span><b>Avec carte Illicado</b><br><span class="mute small">'+o.avec.s+(o.avec.note?' · '+o.avec.note:'')+'</span></span><span class="r"><b>'+eur(o.avec.p)+'</b>'+(o.avec.p===ba?'<br><span class="delta dn small">le moins cher</span>':'')+'<br><a class="lnk small" href="'+o.avec.u+'" target="_blank" rel="noopener">Voir →</a></span></div>':'<div class="row2"><span><b>Avec carte Illicado</b></span><span class="r mute">Pas trouvé dans une enseigne partenaire</span></div>')+'</div>'}).join("")+'</div>'});
  h+='<div class="note" style="margin-top:14px">Les prix « avec carte » viennent des résultats de recherche des enseignes (leurs sites bloquent la lecture automatique), ils ne sont donc pas relevés toutes les heures. Sur Cdiscount et Amazon, vérifie que le vendeur est l\'enseigne elle-même : les vendeurs tiers peuvent être exclus des conditions de la carte.</div>';
  return h}

/* ===== Agent IA : recherche web quotidienne (agent.json). Textes issus du web : toujours échappés. ===== */
function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function safeUrl(u){return typeof u==="string"&&/^https?:\/\//i.test(u)?esc(u):null}
function agOcc(m){var l=m&&m.occasions||[];return l.length?'<div class="mute small" style="margin:10px 0 2px"><b>Occasion</b> (Leboncoin, eBay, Back Market… : non compté dans le panier, à vérifier avant d\'acheter)</div>'+l.map(function(o){return agOffre(o,false)}).join(""):""}
function agOffre(o,best){if(!o)return "";var u=safeUrl(o.url),tot=o.prix!=null&&o.port!=null?o.prix+o.port:null;
  return '<div class="row2"><span><b>'+esc(o.nom)+'</b>'+(best?' <span class="pill good">meilleur choix</span>':'')+pFlag(o)+(o.etat?' <span class="pill mid">occasion</span>':'')+'<br><span class="mute small">'+esc(o.site)+(o.etat?' · '+esc(o.etat):'')+(o.vendeur?' · '+esc(o.vendeur):'')+(o.garantie?' · garantie : '+esc(o.garantie):'')+(o.stock?' · '+esc(o.stock):'')+(o.livraison_france?' · '+esc(o.livraison_france):'')+'</span>'+
    (o.points_forts?'<br><span class="small">+ '+esc(o.points_forts)+'</span>':'')+(o.points_faibles?'<br><span class="small mute">− '+esc(o.points_faibles)+'</span>':'')+
    (o.sources_tests&&o.sources_tests.length?'<br><span class="mute small">Tests : '+o.sources_tests.map(esc).join(", ")+'</span>':'')+'</span>'+
    '<span class="r"><b>'+(o.prix!=null?eur(o.prix):"prix non lu")+'</b>'+(o.port!=null?'<br><span class="mute small">'+(o.port?'+ '+eur(o.port)+' de port':'port offert')+'</span>':'<br><span class="mute small">port inconnu</span>')+
    (tot!=null&&o.port?'<br><span class="small">= '+eur(Math.round(tot*100)/100)+'</span>':'')+(u?'<br><a class="lnk small" href="'+u+'" target="_blank" rel="noopener noreferrer">Voir →</a>':'')+'</span></div>'}
function vAgent(){var h='<h2>Prix</h2>'+seg(PSEG,S.psec,"psec")+paysBar();
  if(!AG||!AG.updated)return h+'<div class="note">L\'agent n\'a pas encore tourné. Il cherche une fois par jour sur tout le web : boîtier, ventirad (carte Illicado), RX 9070 XT la moins chère et écran 27" 1440p.</div>';
  h+='<p class="sub">Bench refait seul par l\'agent Claude, '+ago(AG.updated)+' ('+fmtDate(AG.updated)+'). Chaque prix a été lu par l\'agent, mais il peut se tromper : vérifie avant de commander.</p>';
  var pa=AG.panier;if(pa&&pa.lignes&&pa.lignes.length){h+='<div class="card"><b style="font-size:17px">Panier conseillé</b>'+pa.lignes.map(function(l){
      return '<div class="row2"><span><b>'+esc(l.nom)+'</b><br><span class="mute small">'+esc(l.site)+(l.illicado?' · carte Illicado possible':'')+'</span></span><span class="r"><b>'+(l.prix!=null?eur(l.prix):"prix non lu")+'</b></span></div>'}).join("")+
    '<div class="row2"><span><b>Total</b>'+(pa.illicado_utilise?'<br><span class="mute small">dont '+eur(pa.illicado_utilise)+' sur la carte Illicado</span>':'')+'</span><span class="r"><b>'+eur(pa.total||0)+'</b>'+(pa.reste_a_payer!=null?'<br><span class="small">reste à payer '+eur(pa.reste_a_payer)+'</span>':'')+'</span></div>'+
    (pa.conseil?'<p class="small" style="margin:8px 0 0">'+esc(pa.conseil)+'</p>':'')+'</div>'}
  var ord=(AG.ordre&&AG.ordre.length?AG.ordre:Object.keys(AG.missions||{}));
  ord.forEach(function(k){var m=AG.missions&&AG.missions[k];if(!m)return;
    h+='<div class="card" style="margin-top:12px"><b style="font-size:17px">'+esc(m.titre)+'</b>';
    if(m.erreur)h+='<div class="mute small" style="margin:4px 0">'+esc(m.erreur)+(m.meilleur?' (résultat précédent affiché)':'')+'</div>';
    if(m.meilleur){h+='<p class="small" style="margin:6px 0 8px">'+esc(m.resume)+'</p>'+agListe(m);
      if(m.compare_au_choix_actuel)h+='<div class="mute small" style="margin-top:8px"><b>Par rapport au choix actuel :</b> '+esc(m.compare_au_choix_actuel)+'</div>';
      if(m.avertissements&&m.avertissements.length)h+='<div class="mute small" style="margin-top:6px">⚠ '+m.avertissements.map(esc).join("<br>⚠ ")+'</div>';
      if(m.verifie)h+='<div class="mute small" style="margin-top:6px">Recherche du '+fmtDate(m.verifie)+'</div>'}
    h+='</div>'});
  return h}

/* ===== Bench tarifaire ===== */
function vTarifs(){
  var h='<h2>Prix</h2>'+seg(PSEG,S.psec,"psec")+paysBar();
  if(!T.updated)return h+'<div class="note">Le relevé tarifaire n\'est pas encore disponible.</div>';
  var rows=C.cartes.filter(function(c){return !c.actuel}).map(function(c){var e=T.cartes[c.n],offs=e?e.offres:[];
    var ok=offs.filter(function(o){return o.meilleur}).sort(function(x,y){return x.meilleur.prix-y.meilleur.prix});
    return {c:c,offs:offs,ok:ok,best:ok[0]||null}});
  var data=rows.filter(function(r){return r.best}).sort(function(x,y){return x.best.meilleur.prix-y.best.meilleur.prix});
  var none=rows.filter(function(r){return !r.best});
  var max=Math.max.apply(null,data.map(function(r){return r.best.meilleur.prix}));
  var hFR=h;h="";
  h+='<p class="sub">Meilleur prix en stock chez Alternate, LDLC, Materiel.net et Grosbill. Relevé '+ago(T.updated)+' ('+fmtDate(T.updated)+').</p>';
  h+='<div class="card"><div class="mute small" style="margin-bottom:6px">Du moins cher au plus cher, en stock</div>'+data.map(function(r){
    return '<div class="br" style="grid-template-columns:118px 1fr 78px"><span class="nm">'+r.c.n.replace(" (occasion)","")+'</span><div class="track"><div class="fill" data-w="'+(r.best.meilleur.prix/max*100)+'" style="background:linear-gradient(90deg,#8fd3ff88,#8fd3ff)"></div></div><span class="v">'+eur(Math.round(r.best.meilleur.prix))+'</span></div>'}).join("")+'</div>';
  h+='<h2 style="margin-top:26px;font-size:20px">Détail par revendeur</h2><div class="grid g2">'+data.map(function(r){var min=r.best.meilleur.prix;
    return '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:17px">'+r.c.n+'</b><span class="pill good">'+eur(min)+'</span></div><div class="mute small" style="margin:2px 0 8px">'+r.c.vram+' Go '+r.c.type+' · soit '+eur(Math.round(min/r.c.vram))+' le Go</div>'+
      r.offs.map(function(o){var m=o.meilleur,tag=o.ancien?' <span class="pill mid">ancien</span>':'';
        return '<div class="row2"><span><b>'+o.site+'</b>'+tag+(m?'<br><span class="mute small">'+m.nom.replace(/, Carte graphique.*/,"").slice(0,48)+'</span>':'')+'</span><span class="r">'+(m?'<b>'+eur(m.prix)+'</b>'+(m.prix===min?'<br><span class="delta dn small">le moins cher</span>':'<br><span class="delta up small">+'+eur(Math.round(m.prix-min))+'</span>')+'<br><a class="lnk small" href="'+m.url+'" target="_blank" rel="noopener">Voir →</a>':(o.lu?(o.nb?'<span class="mute">Rupture</span>':'<span class="mute">Introuvable</span>'):'<span class="mute">Non lu</span>'))+'</span></div>'}).join("")+'</div>'}).join("")+'</div>';
  if(none.length)h+='<div class="note" style="margin-top:14px"><b>Aucune offre en stock trouvée</b><br>'+none.map(function(r){return r.c.n}).join(" · ")+'<br><span class="mute small">Pas d\'offre neuve chez ces 4 revendeurs. Les cartes de la série 40 ne sont souvent plus produites, et la 3090 se trouve surtout d\'occasion.</span></div>';
  h=hFR+(pOkC("FR")?h:"");var esG=agOn()&&AG.missions&&AG.missions.gpu?(AG.missions.gpu.etranger||[]).filter(function(o){return paysOf(o)==="ES"}):[];
  if(pOkC("ES"))h+='<h2 style="margin-top:26px;font-size:20px">🇪🇸 En Espagne</h2>'+(esG.length?'<p class="mute small" style="margin:0 0 10px">Offres lues par l\'agent IA'+(AG.missions.gpu.etranger_verifie?' le '+fmtDate(AG.missions.gpu.etranger_verifie):'')+', livrables en France. Pas relevées toutes les heures.</p><div class="card">'+esG.map(function(o){return agOffre(o,false)}).join("")+'</div>':'<div class="note">Pas encore d\'offre espagnole lue par l\'agent IA.</div>');
  if(pOkC("DE"))h+='<h2 style="margin-top:26px;font-size:20px">En Allemagne (indicatif)</h2><p class="mute small" style="margin:0 0 10px">Prix lus dans des résultats de recherche le '+D.de.releve+' : ils ne sont pas relevés toutes les heures. TVA allemande comprise ; frais de port et TVA française éventuelle en plus.</p><div class="grid g2">'+["RX 9070","RX 9070 XT"].map(function(cn){
    var fr=(T.cartes&&T.cartes[cn]?T.cartes[cn].offres:[]).filter(function(o){return o.meilleur}).map(function(o){return o.meilleur.prix}).sort(function(a,b){return a-b})[0];
    var rows=D.de.cartes.filter(function(x){return x.carte===cn}).sort(function(a,b){return a.p-b.p});
    return '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:17px">'+cn+'</b>'+(fr?'<span class="pill mid">France dès '+eur(Math.round(fr))+'</span>':'')+'</div>'+rows.map(function(x){var df=fr?Math.round(x.p-fr):null;
      return '<div class="row2"><span><b>'+x.n+'</b><br><span class="mute small">'+x.s+' · '+x.d+'</span></span><span class="r"><b>'+eur(x.p)+'</b>'+(df!==null?'<br><span class="delta '+(df<0?"dn":"up")+' small">'+(df<0?"":"+")+eur(df)+' vs France</span>':'')+'<br><a class="lnk small" href="'+x.u+'" target="_blank" rel="noopener">Voir →</a></span></div>'}).join("")+'</div>'}).join("")+'</div>';
  if(S.pays==="EU")h+='<div class="note">Pas encore d\'offre relevée dans un autre pays pour les cartes graphiques.</div>';
  h+='<div class="note ok" style="margin-top:14px">Seules les offres <b>en stock</b> comptent. Prix TTC tels qu\'affichés sur les pages de recherche (deux premières pages). Topachat et Galaxus ne sont pas lus ici. Vérifie le prix final sur la fiche avant d\'acheter.</div>';
  return h}
function live(){return Object.keys(P.items).some(function(k){return P.items[k].source==="site"})}

var V={config:vConfig,objectif:vObjectif,compo:vCompo,bench:vBench,goulot:vGoulot,prix:vPrix};
function render(){
  TABS.forEach(function(t){var v=$("v-"+t[0]);var on=t[0]===S.tab;v.classList.toggle("on",on);if(on)v.innerHTML=V[t[0]]()});
  document.querySelectorAll("#tabbar button").forEach(function(b){b.classList.toggle("on",b.dataset.t===S.tab)});
  var gp=$("gpuprice");if(gp)gp.addEventListener("input",function(e){ls.set("gpuprice:"+S.card,Math.max(0,+e.target.value||0));var pos=e.target.selectionStart;render();var n=$("gpuprice");n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}});
  var r=$("resale");if(r)r.addEventListener("input",function(e){save("resale",Math.max(0,+e.target.value||0));var pos=e.target.selectionStart;render();var n=$("resale");n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}});
  bars();mount3d();
}
/* ===== Vue 3D (onglet Objectif) : pc3d.js chargé à la demande, la scène est gardée entre deux rendus ===== */
var P3=null,P3state=0;
function build3d(){var parts={},pa=agOn()&&AG.panier,tot=0;
  if(pa)pa.lignes.forEach(function(l){parts[l.mission]={nom:l.nom,prix:l.prix,site:l.site};if(["ecran","clavier","souris"].indexOf(l.mission)<0&&l.prix!=null)tot+=l.prix});
  else pal().items.forEach(function(it){var k={"Carte graphique":"gpu","Boîtier":"boitier","Refroidissement CPU":"ventirad","Pâte thermique":"pate"}[it.k];if(k){parts[k]={nom:it.n,prix:it.lo===it.hi?it.lo:null,site:it.s};if(it.lo===it.hi)tot+=it.lo}});
  ["gpu","boitier","ventirad","ventilateurs","alim"].forEach(function(k){var m=agM(k);if(m&&!parts[k])parts[k]={nom:m.meilleur.nom,prix:m.meilleur.prix,site:m.meilleur.site}});
  if(parts.boitier)parts.boitier.nom=parts.boitier.nom.replace(/\s*\(.*$/,"");
  if(!parts.alim||/gard/i.test(parts.alim.nom||""))parts.alim={nom:"Corsair CX750 gardée",prix:0,site:"déjà à toi"};
  parts.cm={nom:"ASUS TUF Gaming B760-PLUS WIFI",prix:null,site:"gardée"};parts.ram={nom:"Corsair Vengeance DDR5-6000 CL36 · 2 × 16 Go",prix:null,site:"gardée"};
  parts.cpu={nom:"Intel Core i5-14600KF",prix:null,site:"gardé"};
  /* catalogue du mode test : toutes les pièces relevées sur le site */
  var all=function(k){var m=agOn()&&AG.missions[k];return m?[m.meilleur].concat(m.alternatives||[]).map(function(o){return {nom:o.nom,prix:o.prix,port:o.port,site:o.site}}):[]};
  var cat={offers:all("boitier"),gpus:all("gpu").filter(function(o){return o.prix!=null}),coolers:all("ventirad"),psus:all("alim"),packs:all("ventilateurs").filter(function(o){return /miroir|infinity|mirror/i.test(o.nom)})};
  var bc=achCat("boitier");if(bc)bc.opts.forEach(function(o){cat.offers.push({nom:o.n,prix:o.sans.p,site:o.sans.s})});
  var vc=achCat("ventirad");if(vc)vc.opts.forEach(function(o){cat.coolers.push({nom:o.n,prix:o.sans.p,site:o.sans.s+" (en magasin)"})});
  if(parts.ventirad&&!cat.coolers.some(function(o){return o.nom===parts.ventirad.nom}))cat.coolers.unshift(parts.ventirad);
  if(!cat.psus.some(function(o){return /gard/i.test(o.nom)}))cat.psus.unshift({nom:"Corsair CX750 gardée",prix:0,site:"déjà à toi"});
  C.cartes.filter(function(c){return !c.actuel}).forEach(function(c){var e=T.cartes&&T.cartes[c.n],b=null;if(e)e.offres.forEach(function(o){if(o.meilleur&&(!b||o.meilleur.prix<b.prix))b={nom:o.meilleur.nom.replace(/,\s*Carte graphique.*$/,"").replace(/\s+-\s+\d+\s*Go.*$/,"").trim(),prix:o.meilleur.prix,site:o.site}});
    cat.gpus.push(b?{carte:c.n,nom:b.nom,prix:b.prix,site:b.site+" (relevé horaire)",psu:c.psu}:{carte:c.n,nom:c.n+" (pas d'offre en stock relevée)",prix:null,site:"",psu:c.psu})});
  return {parts:parts,catalog:cat,panierPC:Math.round(tot*100)/100}}
function mount3d(){var slot=$("pc3d-slot");
  if(!slot||S.tab!=="objectif"){if(P3)P3.setActive(false);return}
  if(!P3){if(P3state===2){slot.innerHTML='<div class="note">La vue 3D n\'a pas pu se charger sur ce navigateur.</div>';return}
    slot.innerHTML='<div class="card" style="margin:14px 0 4px"><div class="mute small">Chargement de la vue 3D…</div></div>';
    if(!P3state){P3state=1;import("./pc3d.js").then(function(m){P3=m.create();mount3d()}).catch(function(e){P3state=2;console.error(e);mount3d()})}
    return}
  if(P3.el.parentNode!==slot){slot.innerHTML="";slot.appendChild(P3.el)}
  P3.setBuild(build3d());P3.setActive(true)}
function head(){var ls=T.updated||null;Object.keys(P.items).forEach(function(k){var i=P.items[k];if(i.source==="site"&&(!ls||i.checked>ls))ls=i.checked});
  $("dot").className=ls?"":"off";$("maj").textContent=(ls?"Prix relevés "+ago(ls):"Prix du document · "+D.releve)+(agOn()?" · Agent IA "+ago(AG.updated):"")}
$("tabbar").innerHTML=TABS.map(function(t){return '<button data-t="'+t[0]+'"><svg viewBox="0 0 24 24">'+ICON[t[0]]+'</svg>'+t[1]+'</button>'}).join("");
$("tabbar").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;save("tab",b.dataset.t);render();window.scrollTo({top:0,behavior:"smooth"})});
document.querySelector("main").addEventListener("click",function(e){var b=e.target.closest(".seg button");if(!b)return;var v=b.dataset.v;save(b.dataset.k,/^\d+$/.test(v)?+v:v);render()});
/* Défilement horizontal des menus à la souris : molette, glisser, barre fine */
(function(){var m=document.querySelector("main"),dr=null,moved=false;
m.addEventListener("wheel",function(e){var s=e.target.closest(".seg");if(!s||s.scrollWidth<=s.clientWidth+1)return;if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){var before=s.scrollLeft;s.scrollLeft+=e.deltaY;if(s.scrollLeft!==before)e.preventDefault()}},{passive:false});
m.addEventListener("mousedown",function(e){var s=e.target.closest(".seg");if(!s||e.button!==0||s.scrollWidth<=s.clientWidth+1)return;dr={s:s,x:e.clientX,l:s.scrollLeft};moved=false});
window.addEventListener("mousemove",function(e){if(!dr)return;var dx=e.clientX-dr.x;if(Math.abs(dx)>4){moved=true;dr.s.classList.add("drag")}if(moved)dr.s.scrollLeft=dr.l-dx});
window.addEventListener("mouseup",function(){if(dr){var s=dr.s;setTimeout(function(){s.classList.remove("drag")},0);dr=null}});
})();
render();head();
fetch("tarifs.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j){T=j;render();head()}}).catch(function(){});
fetch("prices.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j){P=j;render();head()}}).catch(function(){});
fetch("agent.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j){AG=j;render();head()}}).catch(function(){});
setInterval(function(){head()},60000);
})();
