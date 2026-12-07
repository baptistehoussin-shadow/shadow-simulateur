
(function () {
var ROOT = document.getElementById('sim-root');
if (!ROOT || ROOT.getAttribute('data-sim-init')) { return; }
ROOT.setAttribute('data-sim-init', '1');
var BOOKING_URL = "https://meetings-eu1.hubspot.com/rdvshadow/rdv-shadow";
var nf = new Intl.NumberFormat('fr-FR');
function nice(n) { return n >= 100000 ? Math.round(n / 1000) * 1000 : n >= 10000 ? Math.round(n / 100) * 100 : Math.round(n / 10) * 10; }
function rg(lo, hi) {
var s = hi >= 10000 ? 1000 : (hi >= 1000 ? 100 : 10);
var a = Math.round(lo / s) * s, c = Math.round(hi / s) * s;
if (c <= 0) return '0\u00a0€';
if (a === c) return '≈\u00a0' + nf.format(a) + '\u00a0€';
return nf.format(a) + '\u00a0–\u00a0' + nf.format(c) + '\u00a0€';
}
function eur(n) { return nf.format(nice(n)) + '\u00a0€'; }
function qs(id) { return document.getElementById(id); }
var GENERIC = 'Vous affectez l’action à un service, suivez son avancement et documentez ses résultats dans un plan d’action partagé.';
var LEVERS = [
{ id: 'puiss', step: 1, name: 'Optimisation des puissances souscrites', r: [0, 0],
shadow: 'Une analyse par monotone de puissance identifie la puissance souscrite optimale et simule l’impact financier d’un repositionnement (trop élevée : abonnement gonflé ; trop faible : dépassements coûteux).',
todo: 'Comparer, site par site, la puissance souscrite à la puissance réellement appelée, puis ajuster l’abonnement avec le fournisseur. Sans travaux.',
why: 'Une puissance souscrite trop élevée se paie chaque mois sans servir. Hypothèse Shadow : environ 5 000 € d’économies par site.' },
{ id: 'factu', step: 1, name: 'Détection de surfacturation', r: [0, 0], noval: true,
shadow: 'Vos factures sont analysées automatiquement (lecture OCR, remontée possible via Chorus Pro pour les établissements publics) pour détecter les écarts entre consommation réelle et consommation facturée, les erreurs de tarif ou de segment tarifaire et les anomalies récurrentes.',
todo: '<ul class="sim-acts"><li>Comparer les consommations réellement mesurées (relevés de compteurs) avec les montants facturés.</li><li>Repérer les décalages entre ce que vous consommez et ce que vous payez, puis demander la régularisation au fournisseur.</li><li>Vérifier que la puissance souscrite correspond aux besoins de chaque site.</li></ul>',
why: 'Un décalage entre consommations réelles et facturées se paie chaque mois sans que personne ne le voie. Selon Shadow, une erreur non détectée peut représenter des dizaines de milliers d’euros par an dans un établissement de santé. Le gain dépend de vos factures : il se chiffre site par site.' },
{ id: 'pilotage', step: 1, name: 'Pilotage énergie sans travaux', r: [200, 900], pct: [0.05, 0.15],
shadow: 'Suivi continu des consommations (compteurs Enedis et GRDF), détection des dérives, coût énergétique calculé en temps réel et gains attribués à chaque action menée, pour prouver ce que vous avez économisé.',
todo: 'Régler et équilibrer les réseaux, abaisser les consignes la nuit et le week-end, ajuster les horaires, sensibiliser les équipes, entretenir les installations, optimiser l’eau chaude sanitaire.',
why: 'Premier gisement en euros (5 à 15 % de la facture). Il sert directement l’objectif de −40 % de consommation en 2030 (décret tertiaire).' },
{ id: 'gaspi', step: 1, name: 'Anti-gaspillage alimentaire', r: [40, 135],
shadow: 'Suivi des actions de réduction du gaspillage et des biodéchets, avec les résultats obtenus, dans un plan d’action partagé.',
todo: 'Peser les restes, ajuster les grammages.',
why: 'La santé est le secteur de la restauration collective qui gaspille le plus. Le diagnostic anti-gaspillage est obligatoire (loi EGalim).' },
{ id: 'eau', step: 1, name: 'Eau : détection de fuites et télérelève', r: [25, 100],
todo: 'Installer des compteurs avec télérelève pour détecter les fuites, puis les réparer.',
why: 'Un lit consomme 400 à 1 200 L par jour, et les fuites sont invisibles sans comptage.' },
{ id: 'dasri', step: 1, name: 'Déchets : DASRI, tri et collecte', r: [10, 40],
shadow: 'Centralisation des données de vos prestataires, suivi des volumes, des coûts et du ratio DASRI / déchets conventionnels, contrôle des factures, adaptation des fréquences de collecte et suivi des résultats des actions de tri.', soon: true,
todo: '<ul class="sim-acts"><li>Mieux trier à la source et former les équipes : 30 à 50 % du contenu des sacs jaunes n’a rien d’infectieux.</li><li>Mieux remplir les bacs et réduire la fréquence de collecte : elle est souvent facturée au conteneur.</li><li>Suivre le tonnage par journée d’hospitalisation et par service pour repérer les écarts (au-dessus de 3 kg par journée en MCO, le potentiel est fort).</li></ul>',
why: 'Une tonne de DASRI coûte 4 à 6 fois plus cher qu’une tonne de déchets classiques, et 30 à 50 % du contenu des sacs jaunes n’a rien d’infectieux. Un lit MCO produit environ 40 fois plus de DASRI qu’un lit d’EHPAD et 5 fois plus qu’un lit de SMR : levier majeur en MCO, secondaire en SMR, marginal en psychiatrie.' },
{ id: 'gtb', step: 2, name: 'GTB et régulation', r: [200, 600], pct: [0.05, 0.10],
shadow: 'Complémentaire de votre GTB : Shadow consolide les données de plusieurs GTB, calcule le coût en euros, compare vos bâtiments et suit votre trajectoire réglementaire. La GTB pilote les équipements, Shadow pilote la performance économique et énergétique.',
todo: 'Piloter et réguler les installations techniques du bâtiment grâce à une gestion technique centralisée (GTB).',
why: '5 à 10 % de la facture énergie. Obligatoire : décret BACS, depuis 2025 au-delà de 290 kW et en 2030 au-delà de 70 kW.' },
{ id: 'led', step: 2, name: 'Relamping LED', r: [100, 250],
shadow: 'Mesure de l’effet des travaux sur les consommations et les dépenses : le gain est attribué à chaque action, pour le démontrer à votre direction.',
todo: 'Remplacer l’éclairage si le parc n’est pas déjà en LED.',
why: 'Gain de 50 à 70 % sur l’éclairage, qui pèse 8 à 12 % de la facture d’électricité.' },
{ id: 'detect', step: 2, name: 'Détecteurs de présence', r: [10, 40],
shadow: 'Mesure de l’effet des travaux sur les consommations et les dépenses : le gain est attribué à chaque action, pour le démontrer à votre direction.',
todo: 'Équiper les couloirs et les sanitaires, de préférence après le passage en LED.',
why: 'Complète le gain de la LED.' }
];
var DREES24 = 'https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-07/ES%202026%20-%20Fiche%2024%20-%20La%20part%20des%20%C3%A9tablissements%20de%20sant%C3%A9%20dans%20la%20consommation%20de%20soins.pdf';
var SRCS = {
pilotage: [['DREES, dépenses d’énergie des hôpitaux publics', DREES24]],
gaspi: [['ADEME 2016 via Maire-info, gaspillage alimentaire', 'https://maire-info.com/lademe-chiffre-le-gaspillage-alimentaire-dans-la-restauration-collective-article2-19942']],
eau: [['ARS PACA, consommation d’eau', 'https://www.paca.ars.sante.fr/system/files/2024-07/EauVF.pdf']],
dasri: [['ARS PACA, fiche achats DASRI', 'https://www.paca.ars.sante.fr/system/files/2024-07/DASRI.pdf'], ['Take a Waste, consignes de tri des DASRI', 'https://takeawaste.fr/les-consignes-de-tri-des-dasri/'], ['MACSF, coûts des déchets hospitaliers', 'https://www.macsf.fr/exercice-hospitalier-et-salarie/exercer-a-l-hopital/gestion-des-dechets-a-l-hopital-quelles-bonnes-pratiques']],
gtb: [['Hellio, décret BACS', 'https://www.hellio.com/actualites/conseils/gtb-gestion-technique-batiment']],
led: [['Banque des Territoires, poids de l’éclairage', 'https://www.banquedesterritoires.fr/dispositif-intracting-mutualise-lechelle-de-10-hopitaux-uniha']],
'Arrêt des réseaux de protoxyde d’azote': [['FHF, réseaux de N₂O', 'https://www.fhf.fr/actualites/articles/appel-larret-immediat-de-lapprovisionnement-des-reseaux-de-protoxyde-dazote-n2o-dans-les'], ['Air Liquide Santé France, fin des réseaux', 'https://fr.healthcare.airliquide.com/sites/alh_fr/files/2025-06/communique_alsf_decarbonation_n2o.pdf']],
'Récupération des gaz halogénés': [['Risques & Qualité, récupération des halogénés', 'https://stm.cairn.info/revue-risques-et-qualite-en-milieu-de-soins-2022-4-page-223?lang=fr']],
'Banalisation des DASRI sur site': [['Projet Celsius, DASRI', 'https://projetcelsius.com/blog/dasri-reglementation-cout-tri-etablissement-sante/']],
'Bon usage des gants': [['ARS Nouvelle-Aquitaine, bon usage des gants', 'https://www.nouvelle-aquitaine.ars.sante.fr/accompagner-la-decarbonation-des-etablissements-de-sante-0']]
};
function srcHtml(a) {
if (!a || !a.length) return '';
return '<div class="sim-src">Source' + (a.length > 1 ? 's' : '') + ' : ' + a.map(function (s) {
return '<a href="' + s[1] + '" target="_blank" rel="noopener noreferrer">' + s[0] + '</a>';
}).join(' ; ') + '</div>';
}
var DEFAULTS = { beds: 400, pos: 0.5, bill: 0, n2o: 0, it: 0 };
var st = { beds: 400, pos: 0.5, bill: 0, n2o: 0, it: 0, meals: 0, sites: 1, billUnk: false, mealsUnk: false, dasriT: 0, dasriP: 0, dasriUnk: false, type: '', contrat: '', acts: {}, inc: {} };
LEVERS.forEach(function (l) { st.inc[l.id] = true; });
var DR = { mco_bloc: [60, 180], mco: [60, 180], smr: [20, 40], psy: [0.3, 1] };
function rOf(l) { return (l.id === 'dasri' && st.type && DR[st.type]) ? DR[st.type] : l.r; }
function noBloc() { return !!st.type && st.type !== 'mco_bloc'; }
function dasriRaw(p) {
var price = st.dasriP > 0 ? st.dasriP : 500 + 500 * p;
return st.dasriT * (0.20 + 0.20 * p) * Math.max(0, price - 200);
}
function val(l, p) {
if (l.noval) return 0;
if (l.id === 'puiss') return st.sites * 5000;
var r = rOf(l);
if (st.bill > 0 && l.pct) return st.bill * (l.pct[0] + p * (l.pct[1] - l.pct[0]));
if (l.id === 'dasri' && st.dasriT > 0) return Math.min(dasriRaw(p), st.beds * r[1]);
if (l.id === 'gaspi' && st.meals > 0) return (st.meals / 3) * (l.r[0] + p * (l.r[1] - l.r[0]));
return st.beds * (r[0] + p * (r[1] - r[0]));
}
function xval(p) { return ((st.acts.n2o || noBloc()) ? 0 : st.n2o) * 0.8 + st.it * (0.06 + p * 0.09); }
function IC(d) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
var LICON = {
puiss: IC('<path d="M12 14l4-5M4 18a9 9 0 1116 0M12 5v2M5.6 8.6l1.4 1.4M18.4 8.6L17 10"/>'),
factu: IC('<path d="M6 3h9l4 4v14H6z"/><circle cx="12" cy="13" r="3"/><path d="M14.5 15.5L17 18"/>'),
pilotage: IC('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
gaspi: IC('<path d="M7 3v8a2 2 0 002 2v8M11 3v6a2 2 0 01-2 2M17 3c-2 2-3 5-3 8h3v10"/>'),
eau: IC('<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>'),
dasri: IC('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
gtb: IC('<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>'),
led: IC('<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>'),
detect: IC('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')
};
var CICONS = [
IC('<path d="M7 18a4 4 0 010-8 5 5 0 019.6-1A4.5 4.5 0 0117 18z"/>'),
IC('<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 20h20"/>'),
IC('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>'),
IC('<path d="M5 16V11l2-5h10l2 5v5M3 16h18M7 16v2M17 16v2"/>'),
IC('<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 001.3 2h12.4a1.5 1.5 0 001.3-2L14 9V3"/>'),
IC('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
IC('<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0112 0M17 11a3 3 0 100-6M21 20a6 6 0 00-4-5.6"/>'),
IC('<polygon points="13 2 4 14 11 14 10 22 20 9 13 9 13 2"/>'),
IC('<path d="M8 13V5a1.5 1.5 0 013 0v6M11 11V3.5a1.5 1.5 0 013 0V11M14 11V5.5a1.5 1.5 0 013 0V14c0 4-2.5 7-6 7-3 0-4-1.5-6-4l-2-3a1.5 1.5 0 012.3-2L8 13"/>')
];
var CIRC = 276.46;
function setArc(id, len, off) { var c = qs(id); c.setAttribute('stroke-dasharray', len + ' ' + CIRC); c.setAttribute('stroke-dashoffset', -off); }
var rows = {};
function buildList(step, hostId) {
var host = qs(hostId);
LEVERS.filter(function (l) { return l.step === step; }).forEach(function (l) {
var d = document.createElement('div'); d.className = 'sim-lever';
d.innerHTML =
'<div class="sim-lever-main">' +
'<input type="checkbox" checked id="c_' + l.id + '" aria-label="Compter : ' + l.name + '">' +
'<label class="sim-lever-name" for="c_' + l.id + '"><span class="sim-li">' + LICON[l.id] + '</span>' + l.name + '</label>' +
'<span class="sim-lever-val" id="v_' + l.id + '"></span>' +
'<div class="sim-bar" aria-hidden="true"><i id="b_' + l.id + '" style="background:' + (step === 1 ? 'var(--q)' : 'var(--s)') + '"></i></div>' +
'<button type="button" class="sim-more" aria-expanded="false" aria-controls="d_' + l.id + '">Comment faire</button>' +
'</div>' +
'<div class="sim-detail" id="d_' + l.id + '" hidden>' +
'<div><b>Ce qu’il faut faire</b>' + l.todo + '</div>' +
'<div><b>Pourquoi c’est rentable</b>' + l.why + '</div>' + '<div class="sim-shbox"><b>Avec Shadow' + (l.soon ? ' <em>module en cours de développement</em>' : '') + '</b>' + (l.shadow || GENERIC) + '</div>' + '<div class="sim-calcnote" id="cn_' + l.id + '"></div>' + srcHtml(SRCS[l.id]) +
'</div>';
host.appendChild(d);
rows[l.id] = d;
d.querySelector('input').addEventListener('change', function (e) {
onLeverToggle(l.id, e.target.checked);
});
var btn = d.querySelector('.sim-more'), det = d.querySelector('.sim-detail');
btn.addEventListener('click', function () {
var open = det.hidden; det.hidden = !open; btn.setAttribute('aria-expanded', String(open));
btn.textContent = open ? 'Masquer' : 'Comment faire';
});
});
}
buildList(1, 'list1'); buildList(2, 'list2');
var CARDS = [
{ n: 'Arrêt des réseaux de protoxyde d’azote', stat: '≈ 80 % du N₂O acheté part en fuites', p: 'Supprimer les fuites des réseaux en passant aux bouteilles au bloc. Gain carbone majeur.', look: 'Achats annuels de N₂O, présence d’une centrale', input: 'n2o', label: 'Vos achats annuels de N₂O (€)' },
{ n: 'Matériel informatique reconditionné', stat: '6 à 15 % du budget IT', p: '30 à 50 % moins cher à l’unité. 6 à 15 % du budget IT si 20 à 30 % des achats basculent.', look: 'Budget annuel d’achats IT', input: 'it', label: 'Votre budget annuel d’achats IT (€)' },
{ n: 'Photovoltaïque en autoconsommation', stat: 'Selon l’étude de productible', p: 'Obligations en toiture et parkings à vérifier.', look: 'Surfaces de toiture et parkings, facture d’électricité' },
{ n: 'Verdissement de la flotte', stat: 'Par véhicule électrifié', p: 'Carburant et entretien évités, moins le surcoût d’achat annualisé.', look: 'Nombre de véhicules, km par an' },
{ n: 'Récupération des gaz halogènes', stat: '≈ 14 000 € pour 10 respirateurs', p: 'Puis ≈ 3 000 € par an de contrat (Institut Curie).', look: 'Nombre de salles, consommation de sévoflurane' },
{ n: 'Banalisation des DASRI sur site', soon: true, shadow: 'Suivi de vos volumes et de vos coûts DASRI pour repérer les erreurs de tri et objectiver la décision.', stat: 'Au-delà de ≈ 5 t par an', p: 'À étudier au-delà de ≈ 5 t par an de DASRI banalisables.', look: 'Tonnage DASRI, prix du prestataire' },
{ n: 'Achat groupé d’énergie', shadow: 'Vision complète du coût énergétique réel (abonnement, dépassements, énergie, taxes) pour préparer la comparaison de vos contrats.', stat: 'Écart en €/MWh', p: 'Écart entre le prix que vous payez et celui du groupement (UniHA, RESAH).', look: 'Contrats en cours et échéances' },
{ n: 'Effacement sur groupes électrogènes', stat: 'Rémunération annuelle', p: 'Rémunération d’une capacité déjà présente sur site.', look: 'Puissance des groupes' },
{ n: 'Bon usage des gants', stat: '3 350 € en un an', p: '3 350 € et 66 800 gants évités en un an dans une unité de soins continus.', look: 'Consommation de gants par service' }
];
CARDS[4].n = 'Récupération des gaz halogénés';
var cardHost = qs('cards3'), resEls = {};
CARDS.forEach(function (c, ci) {
var d = document.createElement('div'); d.className = 'sim-card';
var blocCard = c.n === 'Arrêt des réseaux de protoxyde d’azote' || c.n === 'Récupération des gaz halogénés';
var flagId = c.n === 'Achat groupé d’énergie' ? 'flagAchat' : (c.n === 'Banalisation des DASRI sur site' ? 'flagBanal' : '');
var h = (blocCard ? '<span class="sim-flag sim-na-flag" hidden>Non concerné sans bloc opératoire</span>' : '') + (flagId ? '<span class="sim-flag" id="' + flagId + '" hidden></span>' : '') + '<span class="sim-ci">' + CICONS[ci] + '</span><h3>' + c.n + '</h3><div class="sim-stat">' + c.stat + '</div><p>' + c.p + '</p>' + srcHtml(SRCS[c.n]) + (c.shadow ? '<div class="sim-shbox"><b>Avec Shadow' + (c.soon ? ' <em>module en cours de développement</em>' : '') + '</b>' + c.shadow + '</div>' : '');
if (c.input) {
h += '<div class="sim-calc-in"><label for="in_' + c.input + '">' + c.label + '</label>' +
'<input class="sim-plain-input" type="number" min="0" step="1000" inputmode="numeric" id="in_' + c.input + '" placeholder="Ex. 50 000">' +
'<div class="sim-res" id="res_' + c.input + '" aria-live="polite">Saisissez un montant.</div></div>';
}
h += '<div class="sim-look"><b>À regarder :</b> ' + c.look + '</div>';
d.innerHTML = h; if (blocCard) d.dataset.bloc = '1'; cardHost.appendChild(d);
if (c.input) {
resEls[c.input] = d.querySelector('.sim-res');
d.querySelector('input').addEventListener('input', function (e) {
st[c.input] = Math.max(0, parseFloat(e.target.value) || 0); update();
});
}
});
var shown = 0, raf = null, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var shownLo = 0, shownHi = 0, revealed = false, answered = 0;
function setTotalText(a, c) { var t = rg(a, c); qs('totalNum').textContent = t; qs('miniNum').textContent = t; }
function animateTo(tLo, tHi) {
if (raf) cancelAnimationFrame(raf);
if (reduce) { shownLo = tLo; shownHi = tHi; setTotalText(tLo, tHi); return; }
var fLo = shownLo, fHi = shownHi, t0 = null, dur = 380;
function step(ts) {
if (t0 === null) t0 = ts;
var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
shownLo = fLo + (tLo - fLo) * e; shownHi = fHi + (tHi - fHi) * e; setTotalText(shownLo, shownHi);
if (k < 1) raf = requestAnimationFrame(step); else { shownLo = tLo; shownHi = tHi; setTotalText(tLo, tHi); }
}
raf = requestAnimationFrame(step);
}
function refreshEffects() {
qs('lchProg').textContent = answered + ' réponse' + (answered > 1 ? 's' : '') + ' sur 6' + (answered === 6 ? ' : tout est prêt.' : ' (vous pouvez lancer le calcul dès maintenant).');
qs('calcBtn').classList.toggle('sim-ready', answered === 6 && !revealed);
var cn = qs('cn_dasri'), cg = qs('cn_gaspi'), cp = qs('cn_puiss');
if (cp) cp.textContent = 'Calculé sur ' + st.sites + ' site' + (st.sites > 1 ? 's' : '') + ' × 5 000 € (hypothèse Shadow, à ajuster selon vos contrats).';
var dl = LEVERS.filter(function (l) { return l.id === 'dasri'; })[0], dr = rOf(dl), dCap = st.beds * dr[1];
if (cn) {
if (st.dasriT > 0) cn.textContent = 'Calculé sur vos ' + nf.format(st.dasriT) + ' t' + (st.dasriP > 0 ? ' à ' + nf.format(st.dasriP) + ' €/t' : ' (prix du prestataire supposé entre 500 et 1 000 €/t)') + ' : 20 à 40 % du tonnage réorienté vers les déchets classiques (≈ 200 €/t).' + (dasriRaw(band()[1]) > dCap ? ' Résultat plafonné à ' + eur(dCap) + ' (borne haute de la fiche pour votre activité : ' + nf.format(dr[1]) + ' € par lit et par an).' : '');
else if (st.type) cn.textContent = 'Estimé selon votre activité : de ' + nf.format(dr[0]) + ' à ' + nf.format(dr[1]) + ' € par lit et par an (hypothèses : environ 300 journées par lit et par an, traitement des DASRI à 500–1 000 €/t contre environ 200 €/t pour les déchets classiques).';
else cn.textContent = '';
}
if (cg) cg.textContent = st.meals > 0 ? 'Calculé sur vos ' + nf.format(st.meals) + ' repas par jour, en rapportant la fiche à 3 repas par lit et par jour (hypothèse).' : '';
var TYPE_TIPS = {
mco_bloc: 'commencez par les puissances souscrites et le contrôle de vos factures, puis le tri des DASRI, levier majeur en MCO. Le protoxyde d’azote est à regarder au bloc (étape 3).',
mco: 'commencez par les puissances souscrites et le contrôle de vos factures, puis les DASRI : levier majeur en MCO (tri à la source, remplissage des bacs, fréquence de collecte).',
smr: 'estimation en bas de fourchette. Les DASRI sont un levier secondaire en SMR : commencez par les puissances souscrites et le contrôle de vos factures.',
psy: 'environ trois fois moins d’électricité par lit et des DASRI marginaux (moins de 1 000 € par an pour 200 à 250 lits) : l’enjeu est dans les puissances souscrites, le gaspillage alimentaire et les déchets classiques.'
};
qs('tipType').textContent = TYPE_TIPS[st.type] || '';
qs('tipBill').textContent = st.bill > 0 ? 'pilotage et GTB sont calculés sur votre facture. Faites aussi contrôler vos factures : surfacturation, écarts entre consommations réelles et facturées, puissances souscrites.' : (st.billUnk ? 'retrouvez vos factures annuelles d’électricité, de gaz et de chaleur : elles affinent le calcul du pilotage et de la GTB.' : '');
var A = st.acts, ta = [];
if (A.none) ta.push('aucune action menée, c’est là que le gain est le plus élevé. Commencez par le pilotage sans travaux.');
else {
if (A.led) ta.push('LED en place : pensez aux détecteurs de présence.');
if (A.cpe) ta.push('prestataire énergie déjà en place : le pilotage sans travaux est retiré du calcul. Concentrez-vous sur les puissances souscrites et le contrôle des factures.');
if (A.eauTele) ta.push('télérelève eau en place : le levier eau est retiré du calcul.');
if (A.factu) ta.push('contrôle des factures en place : la détection de surfacturation est retirée du calcul.');
if (A.gtb) ta.push('GTB en place : exploitez-la pour le pilotage sans travaux (réglages, abaissements nuit et week-end).');
if (A.n2o) ta.push('réseau N₂O arrêté, gain carbone déjà acquis.');
if (A.audit) ta.push('appuyez-vous sur votre audit énergétique pour prioriser les travaux.');
}
if (noBloc()) ta.push('le réseau N₂O ne concerne pas votre activité (pas de bloc opératoire).');
qs('tipActs').textContent = ta.map(function (s, i) { return i ? s.charAt(0).toUpperCase() + s.slice(1) : s; }).join(' ');
var dt = '';
if (st.dasriUnk) dt = 'relevez votre tonnage annuel et le prix du prestataire : une tonne de DASRI coûte 4 à 6 fois plus cher qu’une tonne de déchets classiques.';
else if (st.dasriT > 0) {
var out = [];
if (st.beds > 0) {
var kgj = st.dasriT * 1000 / (st.beds * 300), kt = nf.format(Math.round(kgj * 100) / 100);
if (st.type === 'smr') out.push('soit ' + kt + ' kg par journée d’hospitalisation (référence SMR : 0,47 kg).');
else if (st.type === 'psy') out.push('soit ' + kt + ' kg par journée d’hospitalisation (référence psychiatrie : environ 0,01 kg).');
else out.push('soit ' + kt + ' kg par journée d’hospitalisation : ' + (kgj > 3 ? 'fort potentiel de réduction (au-dessus de 3 kg).' : (kgj < 1 ? 'vous avez déjà bien travaillé votre tri (sous 1 kg).' : 'dans la fourchette courante en MCO (0,86 à 6,4 kg).')));
}
out.push(st.dasriT >= 5 ? 'Étudiez aussi la banalisation sur site (étape 3).' : 'Concentrez-vous sur le tri à la source, le remplissage des bacs et la fréquence de collecte.');
dt = out.join(' ');
}
qs('tipDasri').textContent = dt;
qs('tipMeals').textContent = st.meals > 0 ? 'pesez les restes et ajustez les grammages : c’est le premier geste anti-gaspillage, et le diagnostic est obligatoire en restauration collective (loi EGalim).' : (st.mealsUnk ? 'comptez vos repas servis par jour (patients et personnels) : cela précise le gain anti-gaspillage.' : '');
var al = qs('contratAlert');
if (st.contrat === 'lt1') { al.innerHTML = '<b>Échéance proche : comparez maintenant.</b> Votre contrat d’énergie arrive à échéance dans moins d’un an. C’est le bon moment pour le comparer avec un groupement d’achat (UniHA, RESAH).'; al.hidden = false; }
else if (st.contrat === 'y13') { al.innerHTML = '<b>À anticiper.</b> Vos contrats d’énergie arrivent à échéance dans 1 à 3 ans : préparez dès maintenant la comparaison avec un achat groupé (UniHA, RESAH).'; al.hidden = false; }
else { al.hidden = true; al.innerHTML = ''; }
function setFlag(id, txt) {
var f = qs(id); if (!f) return;
f.hidden = !txt; f.textContent = txt || ''; f.parentNode.classList.toggle('sim-hl', !!txt);
}
setFlag('flagAchat', st.contrat === 'lt1' ? 'Prioritaire : échéance proche' : (st.contrat === 'y13' ? 'À anticiper' : ''));
setFlag('flagBanal', st.dasriT >= 5 ? 'À étudier chez vous' : '');
Array.prototype.forEach.call(ROOT.querySelectorAll('.sim-card[data-bloc]'), function (c) {
c.classList.toggle('sim-na', noBloc()); var f = c.querySelector('.sim-na-flag'); if (f) f.hidden = !noBloc();
});
}
var lastSr = '';
function update() {
var bd = band(), pLo = bd[0], pHi = bd[1], pMid = (pLo + pHi) / 2;
var qLo = 0, qHi = 0, qM = 0, sLo = 0, sHi = 0, sM = 0, max = 1;
LEVERS.forEach(function (l) { var v = val(l, pHi); if (v > max) max = v; });
LEVERS.forEach(function (l) {
var on = st.inc[l.id], a = val(l, pLo), c = val(l, pHi), m = val(l, pMid);
qs('v_' + l.id).textContent = l.noval ? (on ? 'à chiffrer' : '—') : (on ? rg(a, c) : '0\u00a0€');
qs('b_' + l.id).style.width = (on && !l.noval ? Math.max(1.5, m / max * 100) : 0) + '%';
if (on) { if (l.step === 1) { qLo += a; qHi += c; qM += m; } else { sLo += a; sHi += c; sM += m; } }
});
var xLo = xval(pLo), xHi = xval(pHi), xM = xval(pMid);
var lo = qLo + sLo + xLo, hi = qHi + sHi + xHi, total = qM + sM + xM;
qs('sub1').textContent = rg(qLo, qHi); qs('sub2').textContent = rg(sLo, sHi);
qs('lgQ').textContent = rg(qLo, qHi); qs('lgS').textContent = rg(sLo, sHi);
qs('lgXwrap').hidden = !(xHi > 0); qs('lgX').textContent = rg(xLo, xHi);
var tt = Math.max(total, 1);
qs('sQ').style.width = (qM / tt * 100) + '%'; qs('sS').style.width = (sM / tt * 100) + '%'; qs('sX').style.width = (xM / tt * 100) + '%';
var fq = qM / tt, fs = sM / tt, fx = xM / tt;
setArc('dQ', fq * CIRC, 0); setArc('dS', fs * CIRC, fq * CIRC); setArc('dX', fx * CIRC, (fq + fs) * CIRC);
qs('dPct').textContent = Math.round(fq * 100) + ' %';
var per = function (v) { return nf.format(Math.round(v / 5) * 5); };
var perLo = st.beds > 0 ? lo / st.beds : 0, perHi = st.beds > 0 ? hi / st.beds : 0;
qs('totalSub').innerHTML = 'soit <b>' + per(perLo) + '\u00a0–\u00a0' + per(perHi) + '\u00a0€ par lit et par an</b>. ' + (BAND_TXT[st.type] || 'Précisez votre établissement pour resserrer la fourchette.');
animateTo(lo, hi);
var sr = 'Gain annuel estimé : ' + rg(lo, hi);
if (sr !== lastSr) { lastSr = sr; clearTimeout(update._t); update._t = setTimeout(function () { qs('totalSr').textContent = sr; }, 600); }
if (resEls.n2o) resEls.n2o.innerHTML = noBloc() ? 'Non concerné : pas de bloc opératoire.' : st.acts.n2o ? 'Réseau déjà arrêté : gain acquis.' : st.n2o > 0 ? (revealed ? 'Fuites évitables : jusqu’à <b>' + eur(st.n2o * 0.8) + '</b> par an' : 'Enregistré : pris en compte dans votre estimation.') : 'Saisissez un montant.';
if (resEls.it) resEls.it.innerHTML = st.it > 0 ? (revealed ? 'Gain estimé : <b>' + rg(st.it * (0.06 + pLo * 0.09), st.it * (0.06 + pHi * 0.09)) + '</b> par an' : 'Enregistré : pris en compte dans votre estimation.') : 'Saisissez un montant.';
refreshForm();
refreshEffects();
}
function setBeds(v) {
v = Math.max(10, Math.min(3000, Math.round(v) || 10)); st.beds = v;
qs('bedsNum').value = v; qs('beds').value = Math.min(v, 1500); update();
}
qs('beds').addEventListener('input', function (e) { setBeds(+e.target.value); });
qs('bedsNum').addEventListener('input', function (e) { var v = +e.target.value; if (v > 0) { st.beds = Math.min(3000, v); qs('beds').value = Math.min(st.beds, 1500); update(); } });
qs('bedsNum').addEventListener('change', function (e) { setBeds(+e.target.value); });
qs('bill').addEventListener('input', function (e) { st.bill = Math.max(0, parseFloat(e.target.value) || 0); if (st.bill > 0) st.billUnk = false; update(); });
qs('billUnk').addEventListener('click', function () { st.billUnk = !st.billUnk; if (st.billUnk) { st.bill = 0; qs('bill').value = ''; } update(); });
qs('mealsUnk').addEventListener('click', function () { st.mealsUnk = !st.mealsUnk; if (st.mealsUnk) { st.meals = 0; qs('meals').value = ''; } update(); });
qs('dasriT').addEventListener('input', function (e) { st.dasriT = Math.max(0, parseFloat(e.target.value) || 0); if (st.dasriT > 0) st.dasriUnk = false; update(); });
qs('dasriP').addEventListener('input', function (e) { st.dasriP = Math.max(0, parseFloat(e.target.value) || 0); update(); });
qs('dasriUnk').addEventListener('click', function () { st.dasriUnk = !st.dasriUnk; if (st.dasriUnk) { st.dasriT = 0; st.dasriP = 0; qs('dasriT').value = ''; qs('dasriP').value = ''; } update(); });
qs('sitesNum').addEventListener('input', function (e) { st.sites = Math.max(1, Math.min(500, Math.round(parseFloat(e.target.value) || 1))); update(); });
qs('meals').addEventListener('input', function (e) { st.meals = Math.max(0, parseFloat(e.target.value) || 0); if (st.meals > 0) st.mealsUnk = false; update(); });
var BAND_BY_TYPE = { mco_bloc: [0.5, 1], mco: [0.25, 0.75], smr: [0, 0.5], psy: [0, 0.5] };
var BAND_TXT = {
mco_bloc: 'Votre profil place l’estimation dans la moitié haute de la fourchette.',
mco: 'Votre profil place l’estimation au milieu de la fourchette.',
smr: 'Votre profil place l’estimation dans la moitié basse de la fourchette.',
psy: 'Votre profil place l’estimation dans la moitié basse de la fourchette.',
autre: 'Votre activité n’étant pas précisée, la fourchette reste large : un échange permet de la resserrer.'
};
function band() { return BAND_BY_TYPE[st.type] || [0, 1]; }
var DASRI_TIPS = {
lt5: 'Concentrez-vous sur le tri à la source.',
ge5: 'Banalisation sur site à étudier (étape 3).'
};
var CONTRAT_TIPS = {
lt1: 'comparez avec un achat groupé (UniHA, RESAH).',
y13: 'anticipez l’échéance pour comparer avec un achat groupé.',
gt3: 'pas d’urgence côté contrats, commencez par les leviers sans travaux.',
unk: 'retrouvez les échéances dans vos contrats : elles donnent le bon moment pour comparer.'
};
function setInc(id, on) { st.inc[id] = on; qs('c_' + id).checked = on; rows[id].classList.toggle('sim-off', !on); }
function syncInc() {
setInc('led', !st.acts.led);
setInc('gtb', !st.acts.gtb);
setInc('pilotage', !st.acts.cpe);
setInc('eau', !st.acts.eauTele);
setInc('factu', !st.acts.factu);
}
function onLeverToggle(id, on) {
st.inc[id] = on; rows[id].classList.toggle('sim-off', !on);
var amap = { led: 'led', gtb: 'gtb', pilotage: 'cpe', eau: 'eauTele', factu: 'factu' };
if (amap[id]) { st.acts[amap[id]] = !on; if (!on) st.acts.none = false; }
update();
}
function refreshForm() {
Array.prototype.forEach.call(ROOT.querySelectorAll('[data-single]'), function (g) {
var key = g.dataset.single;
Array.prototype.forEach.call(g.querySelectorAll('.sim-chip'), function (b) { b.setAttribute('aria-pressed', String(st[key] === b.dataset.v)); });
});
Array.prototype.forEach.call(qs('actions').querySelectorAll('.sim-chip'), function (b) { b.setAttribute('aria-pressed', String(!!st.acts[b.dataset.v])); });
var anyAct = Object.keys(st.acts).some(function (k) { return st.acts[k]; });
var done = { q1: !!st.type, q2: st.bill > 0 || st.billUnk, q3: anyAct, q4: st.dasriT > 0 || st.dasriUnk, q5: st.meals > 0 || st.mealsUnk, q6: !!st.contrat };
var n = 0;
Object.keys(done).forEach(function (k) { qs(k).classList.toggle('sim-done', done[k]); var nb = qs(k).querySelector('.sim-next'); if (nb) nb.disabled = !done[k]; if (done[k]) n++; });
qs('prog').textContent = n === 6
? '6 sur 6 renseignées'
: n + ' sur 6 renseignées';
qs('tipDasri').textContent = st.dasriT >= 5 ? 'Banalisation sur site à étudier (étape 3).' : (st.dasriT > 0 ? 'Concentrez-vous sur le tri à la source.' : '');
qs('dasriT').disabled = st.dasriUnk; qs('dasriP').disabled = st.dasriUnk;
qs('dasriUnk').setAttribute('aria-pressed', String(st.dasriUnk));
qs('tipContrat').textContent = CONTRAT_TIPS[st.contrat] || '';
var nb = noBloc();
['n2o'].forEach(function (k) {
var c = qs('actions').querySelector('[data-v="' + k + '"]');
c.disabled = nb; c.title = nb ? 'Non concerné : pas de bloc opératoire' : '';
});
qs('in_n2o').disabled = !!st.acts.n2o || nb;
qs('billUnk').setAttribute('aria-pressed', String(st.billUnk)); qs('bill').disabled = st.billUnk;
qs('mealsUnk').setAttribute('aria-pressed', String(st.mealsUnk)); qs('meals').disabled = st.mealsUnk;
Array.prototype.forEach.call(ROOT.querySelectorAll('.sim-segs i'), function (s, i) { s.classList.toggle('sim-on', i < n); });
answered = n;
autoCheck();
}
Array.prototype.forEach.call(ROOT.querySelectorAll('[data-single]'), function (g) {
g.addEventListener('click', function (e) {
var b = e.target.closest('.sim-chip'); if (!b) return;
var key = g.dataset.single, v = b.dataset.v;
st[key] = st[key] === v ? '' : v;
if (key === 'type') {
if (noBloc()) { delete st.acts.n2o; }
syncInc();
}
update();
});
});
qs('actions').addEventListener('click', function (e) {
var b = e.target.closest('.sim-chip'); if (!b) return;
var v = b.dataset.v;
if (v === 'none') { st.acts = { none: !st.acts.none }; }
else { st.acts[v] = !st.acts[v]; if (st.acts[v]) st.acts.none = false; }
syncInc(); update();
});
qs('reset').addEventListener('click', function () {
st.pos = DEFAULTS.pos; st.bill = 0; st.n2o = 0; st.it = 0; st.meals = 0; st.sites = 1; qs('sitesNum').value = 1; st.billUnk = false; st.mealsUnk = false; st.type = ''; st.dasriT = 0; st.dasriP = 0; st.dasriUnk = false; st.contrat = ''; st.acts = {};
qs('bill').value = ''; qs('meals').value = ''; qs('dasriT').value = ''; qs('dasriP').value = ''; qs('in_n2o').value = ''; qs('in_it').value = '';
qStep = 0; qDone = false; renderSteps();
syncInc(); setBeds(DEFAULTS.beds);
});
function reveal() {
revealed = true;
qs('launcher').hidden = true; qs('rbody').hidden = false; qs('detail').hidden = false; qs('etape3').hidden = false; qs('ctaAfter').hidden = false;
Array.prototype.forEach.call(ROOT.querySelectorAll('.sim-lever'), function (e, i) { e.style.setProperty('--i', i); });
shownLo = 0; shownHi = 0; setTotalText(0, 0);
ROOT.classList.add('sim-revealed');
qs('mini').classList.add('sim-on');
update();
qs('results').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}
qs('calcBtn').addEventListener('click', function () {
if (!ROOT.classList.contains('sim-unlocked')) return;
qs('lchIdle').hidden = true; qs('lchRun').hidden = false;
var dur = reduce ? 400 : 3000, steps = qs('runSteps').children, titles = ['Analyse de votre profil…', 'Calcul des gains levier par levier…', 'Construction de votre fourchette…'];
qs('runFill').style.transitionDuration = dur + 'ms';
requestAnimationFrame(function () { requestAnimationFrame(function () { qs('runFill').style.width = '100%'; }); });
Array.prototype.forEach.call(steps, function (li, i) {
setTimeout(function () {
if (i > 0) steps[i - 1].className = 'sim-done';
li.className = 'sim-active'; qs('runTitle').textContent = titles[i];
}, dur * i / 3);
});
setTimeout(function () { steps[2].className = 'sim-done'; }, dur - 80);
setTimeout(reveal, dur + 250);
});
var QIDS = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'], qStep = 0, qDone = false;
function renderSteps() {
QIDS.forEach(function (id, i) {
var f = qs(id); f.hidden = i > qStep;
var nav = f.querySelector('.sim-qnav'); if (nav) nav.hidden = qDone || i !== qStep;
});
qs('launcher').hidden = revealed ? true : !qDone;
qs('results').hidden = revealed ? false : !qDone;
ROOT.classList.toggle('sim-qdone', !!qDone);
}
var autoTimer = null, QGO = [], AUTO_DELAY = [1800, 1200, 1800, 1000, 1200, 900];
function fullQ(i) {
var anyAct = Object.keys(st.acts).some(function (k) { return st.acts[k]; });
return [!!st.type, st.bill > 0 || st.billUnk, anyAct, (st.dasriT > 0 && st.dasriP > 0) || st.dasriUnk, st.meals > 0 || st.mealsUnk, !!st.contrat][i];
}
function autoCheck() {
clearTimeout(autoTimer);
Array.prototype.forEach.call(ROOT.querySelectorAll('.sim-qnav'), function (n) { n.classList.remove('sim-pending'); });
if (qDone) return;
var i = qStep;
if (!fullQ(i)) return;
var nav = qs(QIDS[i]).querySelector('.sim-qnav'); if (nav) nav.classList.add('sim-pending');
autoTimer = setTimeout(function () { if (!qDone && qStep === i && fullQ(i) && QGO[i]) QGO[i](); }, AUTO_DELAY[i]);
}
QIDS.forEach(function (id, i) {
var f = qs(id), nav = document.createElement('div');
nav.className = 'sim-qnav';
nav.innerHTML = '<button type="button" class="sim-btn sim-small sim-next">' + (i < 5 ? 'Question suivante' : 'Terminer') + '</button><button type="button" class="sim-skip">Passer</button>';
f.appendChild(nav);
function go() {
if (i < 5) {
qStep = i + 1; renderSteps();
var nf = qs(QIDS[qStep]); nf.classList.remove('sim-q-in'); void nf.offsetWidth; nf.classList.add('sim-q-in');
nf.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
var c = nf.querySelector('button, input'); if (c) c.focus({ preventScroll: true });
} else {
qDone = true; renderSteps();
if (ROOT.classList.contains('sim-unlocked')) {
qs('launcher').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
if (!revealed) qs('calcBtn').click();
} else {
var gt = document.getElementById('shadow-access-gate');
if (gt) gt.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
}
}
}
QGO[i] = go;
nav.querySelector('.sim-next').addEventListener('click', go);
nav.querySelector('.sim-skip').addEventListener('click', go);
});
renderSteps();
qs('editAns').addEventListener('click', function () { qs('ask').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
var PDF_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
var PDF_LOGO = 'https://145270674.fs1.hubspotusercontent-eu1.net/hubfs/145270674/shadow-logo.png';
var TYPE_LABEL = { mco_bloc: 'MCO avec bloc opératoire', mco: 'MCO sans bloc', smr: 'SMR', psy: 'Psychiatrie', autre: 'Autre activité' };
var ACT_LABEL = { led: 'LED', gtb: 'GTB', n2o: 'Réseau N₂O arrêté', audit: 'Audit énergétique', cpe: 'Prestataire énergie (CPE)', eauTele: 'Télérelève eau', factu: 'Contrôle des factures', none: 'Aucune action' };
var CONTRAT_LABEL = { lt1: 'échéance dans moins d’un an', y13: 'échéance dans 1 à 3 ans', gt3: 'échéance dans plus de 3 ans', unk: 'échéance non connue' };
function pdfTxt(s) { return String(s).replace(/[\u202f\u00a0]/g, ' ').replace(/₂/g, '2').replace(/≈/g, '~').replace(/−/g, '-').replace(/→/g, '>').replace(/\s+/g, ' ').trim(); }
function htmlTxt(html) { var d = document.createElement('div'); d.innerHTML = String(html).replace(/<li>/g, ' • '); return pdfTxt(d.textContent); }
function buildPdf(J) {
var doc = new J({ unit: 'mm', format: 'a4', compress: true });
var PW = 210, PH = 297, M = 16, CW = PW - 2 * M, y = 0;
var C = { g: [62, 124, 114], n: [13, 55, 51], mu: [95, 114, 110], so: [228, 241, 238], ink: [11, 31, 27], ln: [211, 227, 224], mint: [196, 232, 225], q: [62, 124, 114], s: [13, 55, 51], x: [140, 197, 186] };
function fill(c) { doc.setFillColor(c[0], c[1], c[2]); }
function ink(c) { doc.setTextColor(c[0], c[1], c[2]); }
function line(c) { doc.setDrawColor(c[0], c[1], c[2]); }
function font(size, style, color) { doc.setFont('helvetica', style || 'normal'); doc.setFontSize(size); ink(color || C.ink); }
function put(s, x, opts) { doc.text(pdfTxt(s), x, y, opts); }
function lines(s, w) { return doc.splitTextToSize(pdfTxt(s), w); }
function need(h) { if (y + h > PH - 22) { doc.addPage(); y = 20; } }
function title(s) { need(14); y += 7; fill(C.g); doc.roundedRect(M, y - 4.2, 1.6, 5.4, 0.8, 0.8, 'F'); font(12, 'bold', C.n); put(s, M + 4); y += 5; }
var R = collectReport(), now = new Date();
fill(C.n); doc.rect(0, 0, PW, 40, 'F');
fill([255, 255, 255]); doc.roundedRect(M, 9, 44, 12, 2.5, 2.5, 'F');
try { doc.addImage(PDF_LOGO, 'PNG', M + 3, 11.6, 38, 8.87); } catch (e) { font(11, 'bold', C.n); y = 17; put('Shadow', M + 5); }
font(19, 'bold', [255, 255, 255]); y = 32; put('Votre simulation d’économies', M);
font(9, 'normal', C.mint); put(now.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }), PW - M, { align: 'right' });
y = 40;
title('Votre établissement');
var prof = [
['Activité', TYPE_LABEL[st.type] || 'Non précisée'],
['Lits d’hospitalisation complète', nf.format(st.beds)],
['Nombre de sites', nf.format(st.sites)],
['Facture annuelle d’énergie', st.bill > 0 ? eur(st.bill) : (st.billUnk ? 'Non connue' : 'Non renseignée')],
['DASRI', st.dasriT > 0 ? nf.format(st.dasriT) + ' t par an' + (st.dasriP > 0 ? ' à ' + nf.format(st.dasriP) + ' €/t' : '') : (st.dasriUnk ? 'Non connu' : 'Non renseigné')],
['Repas servis par jour', st.meals > 0 ? nf.format(st.meals) : (st.mealsUnk ? 'Non connu' : 'Non renseigné')],
['Contrat d’énergie', CONTRAT_LABEL[st.contrat] || 'Non renseigné']
];
var acts = Object.keys(st.acts).filter(function (k) { return st.acts[k]; }).map(function (k) { return ACT_LABEL[k]; });
var colW = CW / 2;
prof.forEach(function (it, i) {
if (i % 2 === 0) need(13);
var x = M + (i % 2) * colW;
font(8, 'normal', C.mu); put(it[0], x);
y += 4.6; font(10, 'bold', C.ink); put(it[1], x);
if (i % 2 === 1 || i === prof.length - 1) y += 7.4; else y -= 4.6;
});
font(8, 'normal', C.mu); put('Actions déjà réalisées', M); y += 4.6; font(10, 'bold', C.ink);
lines(acts.length ? acts.join(', ') : 'Aucune renseignée', CW).forEach(function (l) { put(l, M); y += 4.6; });
title('Votre estimation');
need(44);
fill(C.so); doc.roundedRect(M, y, CW, 38, 3, 3, 'F'); fill(C.g); doc.rect(M, y + 3, 1.4, 32, 'F');
y += 9; font(9, 'bold', C.g); put('Fourchette de gain annuel estimée', M + 7);
y += 11; font(25, 'bold', C.n); put(rg(R.lo, R.hi), M + 7);
var per = function (v) { return nf.format(Math.round(v / 5) * 5); };
y += 8; font(10, 'normal', C.ink); put('soit ' + per(st.beds > 0 ? R.lo / st.beds : 0) + ' – ' + per(st.beds > 0 ? R.hi / st.beds : 0) + ' € par lit et par an', M + 7);
y += 5; font(8.5, 'normal', C.mu); put(BAND_TXT[st.type] || 'Activité non précisée : la fourchette reste large.', M + 7);
y += 14;
[['Quick-wins', R.q, C.q], ['Investissements structurels', R.s, C.s], ['Leviers spécifiques (étape 3)', R.x, C.x]].forEach(function (r) {
if (r[1][1] <= 0 && r[0].indexOf('spécifiques') >= 0) return;
need(8); fill(r[2]); doc.roundedRect(M, y - 3.2, 3.4, 3.4, 0.8, 0.8, 'F');
font(10, 'normal', C.ink); put(r[0], M + 6); font(10, 'bold', C.n); put(rg(r[1][0], r[1][1]), PW - M, { align: 'right' }); y += 7;
});
function block(o) {
var body = o.on && o.body ? lines(o.body, CW - 4) : [];
var note = o.on && o.note ? lines(o.note, CW - 4) : [];
var sh = o.on && o.shadow ? lines(o.shadow, CW - 12) : [];
var hbox = sh.length ? 9 + sh.length * 3.7 : 0;
need(6 + (body.length + note.length) * 3.8 + (hbox ? hbox + 2 : 0) + 5);
font(10, 'bold', o.on ? C.ink : C.mu); put(o.name, M);
font(10, 'bold', o.on ? C.n : C.mu); put(o.value, PW - M, { align: 'right' });
y += 4.4; font(8.2, 'normal', C.mu); body.forEach(function (t) { put(t, M); y += 3.8; });
font(8, 'bold', C.g); note.forEach(function (t) { put(t, M); y += 3.8; });
if (hbox) {
y += 1; var y0 = y;
fill(C.so); doc.roundedRect(M, y0, CW, hbox, 1.5, 1.5, 'F'); fill(C.g); doc.rect(M, y0, 1.1, hbox, 'F');
y = y0 + 5; font(8.2, 'bold', C.g); put('Avec Shadow' + (o.soon ? ' (module en cours de développement)' : ''), M + 4);
y += 4.4; font(8.2, 'normal', C.ink); sh.forEach(function (t) { put(t, M + 4); y += 3.7; });
y = y0 + hbox + 1.4;
}
line(C.ln); doc.setLineWidth(0.2); doc.line(M, y + 0.6, PW - M, y + 0.6); y += 4.2;
}
[1, 2].forEach(function (step) {
title(step === 1 ? 'Étape 1 : les quick-wins' : 'Étape 2 : les investissements structurels');
R.levers.filter(function (l) { return l.step === step; }).forEach(function (l) {
block({ name: l.name, on: l.on, value: l.noval ? (l.on ? 'à chiffrer sur vos factures' : 'Déjà en place') : (l.on ? rg(l.a, l.c) : 'Déjà en place'), body: l.todo, note: l.note, shadow: l.shadow, soon: l.soon });
});
});
var s3 = [], bd3 = band();
CARDS.forEach(function (c) {
var shadow = c.shadow ? pdfTxt(c.shadow) : '';
if (c.input === 'it' && st.it > 0) s3.push({ name: c.n, value: rg(st.it * (0.06 + bd3[0] * 0.09), st.it * (0.06 + bd3[1] * 0.09)), body: c.p });
else if (c.input === 'n2o' && st.n2o > 0 && !noBloc() && !st.acts.n2o) s3.push({ name: c.n, value: 'jusqu’à ' + eur(st.n2o * 0.8), body: c.p });
else if (c.n === 'Achat groupé d’énergie' && (st.contrat === 'lt1' || st.contrat === 'y13')) s3.push({ name: c.n, value: st.contrat === 'lt1' ? 'Prioritaire : échéance proche' : 'À anticiper', body: c.p, shadow: shadow });
else if (c.n === 'Banalisation des DASRI sur site' && st.dasriT >= 5) s3.push({ name: c.n, value: 'À étudier chez vous', body: c.p, shadow: shadow, soon: true });
});
if (s3.length) {
title('Étape 3 : leviers propres à votre activité');
s3.forEach(function (o) { o.on = true; block(o); });
}
need(12); y += 2; font(7.8, 'normal', C.mu);
lines('Estimations indicatives établies à partir de ratios sectoriels. Les gains réels varient selon le type d’établissement, l’état du patrimoine et les actions déjà menées.', CW).forEach(function (t) { put(t, M); y += 3.6; });
need(48); y += 5;
var by = y; fill(C.n); doc.roundedRect(M, by, CW, 41, 3, 3, 'F');
if (BOOKING_URL) doc.link(M, by, CW, 41, { url: BOOKING_URL });
font(12.5, 'bold', [255, 255, 255]); y = by + 10; put('Prenez contact avec un expert Shadow pour mettre en place vos actions', M + 6);
font(8.8, 'normal', C.mint); y += 6; put('Ces montants reposent sur des moyennes : un échange permet d’obtenir un résultat plus précis.', M + 6);
y += 5; fill(C.mint); doc.roundedRect(M + 6, y, 74, 9.5, 4.75, 4.75, 'F');
font(10, 'bold', C.n); doc.text('Prendre contact avec un expert', M + 6 + 37, y + 6.2, { align: 'center' });
if (BOOKING_URL) {
doc.link(M + 6, y, 74, 9.5, { url: BOOKING_URL });
y += 15; font(8.2, 'normal', C.mint); doc.textWithLink('Réserver un créneau : ' + pdfTxt(BOOKING_URL.replace(/^https?:\/\//, '')), M + 6, y, { url: BOOKING_URL });
}
y = by + 41;
var n = doc.getNumberOfPages();
for (var i = 1; i <= n; i++) {
doc.setPage(i); line(C.ln); doc.setLineWidth(0.2); doc.line(M, PH - 14, PW - M, PH - 14);
font(7.8, 'normal', C.mu); y = PH - 9.5; put('Shadow · l’ERP environnemental dédié aux établissements de santé', M);
put('Page ' + i + ' / ' + n, PW - M, { align: 'right' });
}
doc.setProperties({ title: 'Simulation d economies - Shadow', author: 'Shadow' });
doc.save('simulation-economies-shadow-' + now.toISOString().slice(0, 10) + '.pdf');
}
function collectReport() {
var bd = band(), pLo = bd[0], pHi = bd[1], R = { levers: [], q: [0, 0], s: [0, 0] };
LEVERS.forEach(function (l) {
var on = st.inc[l.id], a = val(l, pLo), c = val(l, pHi), nt = qs('cn_' + l.id);
R.levers.push({ id: l.id, step: l.step, name: l.name, on: on, noval: !!l.noval, a: a, c: c, todo: htmlTxt(l.todo), note: nt ? pdfTxt(nt.textContent) : '', shadow: pdfTxt(l.shadow || GENERIC), soon: !!l.soon });
if (on) { var t = l.step === 1 ? R.q : R.s; t[0] += a; t[1] += c; }
});
R.x = [xval(pLo), xval(pHi)];
R.lo = R.q[0] + R.s[0] + R.x[0]; R.hi = R.q[1] + R.s[1] + R.x[1];
return R;
}
qs('pdfBtn').addEventListener('click', function () {
var btn = qs('pdfBtn'), lab = btn.querySelector('.sim-lbl2'), msg = qs('pdfMsg');
if (btn.disabled) return;
btn.disabled = true; lab.textContent = 'Génération du PDF…'; msg.textContent = '';
function fin() { btn.disabled = false; lab.textContent = 'Télécharger le rapport (PDF)'; }
function run() {
try { buildPdf(window.jspdf.jsPDF); msg.textContent = 'Rapport PDF téléchargé.'; clearTimeout(run.t); run.t = setTimeout(function () { msg.textContent = ''; }, 4000); }
catch (e) { msg.textContent = 'Le PDF n’a pas pu être généré. Réessayez dans un instant.'; if (window.console) console.error(e); }
fin();
}
if (window.jspdf && window.jspdf.jsPDF) { run(); return; }
var s = document.createElement('script'); s.src = PDF_LIB; s.async = true; s.onload = run;
s.onerror = function () { msg.textContent = 'Le PDF n’a pas pu être généré (script bloqué). Vérifiez votre connexion ou votre bloqueur de contenu.'; fin(); };
document.head.appendChild(s);
});
if (BOOKING_URL) {
Array.prototype.forEach.call(ROOT.querySelectorAll('[data-cta]'), function (a) {
a.href = BOOKING_URL; a.target = '_blank'; a.rel = 'noopener';
});
}
update();
})();

/* Accès au simulateur après envoi réussi du formulaire HubSpot (interface seulement, pas un contrôle d'accès sécurisé). */
(function () {
  var ROOT = document.getElementById('sim-root');
  if (!ROOT || ROOT.getAttribute('data-sim-gate-init')) { return; }
  ROOT.setAttribute('data-sim-gate-init', '1');
  var expectedFormId = '3ac0c720-fbb1-4572-a0c6-717bf4fc5295';
  var unlocked = false;
  var gateSec = document.getElementById('shadow-access-gate');
  if (gateSec && !document.getElementById('shadow-access-title')) {
    var gh = document.createElement('h2'); gh.id = 'shadow-access-title';
    gh.textContent = 'Dernière étape\u00a0: recevez votre estimation';
    var gp = document.createElement('p'); gp.className = 'sim-gate-sub';
    gp.textContent = 'Renseignez vos coordonnées pour afficher votre fourchette d’économies.';
    gateSec.insertBefore(gp, gateSec.firstChild); gateSec.insertBefore(gh, gateSec.firstChild);
  }
  function showError(text) {
    var error = document.getElementById('shadow-access-error');
    if (error) { error.textContent = text; error.hidden = false; }
  }
  function unlock(message) {
    if (unlocked) return;
    var gate = document.getElementById('shadow-access-gate');
    if (!gate) return;
    unlocked = true;
    gate.hidden = true;
    ROOT.classList.add('sim-unlocked');
    var status = document.getElementById('shadow-access-status');
    if (status) status.textContent = message;
    /* Formulaire envoyé après les 6 questions : le calcul démarre tout seul. */
    if (ROOT.classList.contains('sim-qdone')) {
      var calc = document.getElementById('calcBtn');
      if (calc) calc.click();
    }
  }
  window.addEventListener('hs-form-event:on-submission:success', function (event) {
    if (!event.detail || event.detail.formId !== expectedFormId) return;
    unlock('Formulaire envoyé. Vous pouvez maintenant utiliser le simulateur.');
  });
  /* Accès de test : uniquement sur les domaines webflow.io (jamais sur le site en production), avec ?sim-test=1 dans l'adresse. */
  if (/\.webflow\.io$/.test(location.hostname) && /[?&]sim-test=1(&|$)/.test(location.search)) {
    unlock('Mode test : formulaire ignoré.');
  }
  window.addEventListener('hs-form-event:on-submission:failed', function (event) {
    if (!event.detail || event.detail.formId !== expectedFormId) return;
    showError('Le formulaire n’a pas pu être envoyé. Vérifiez les informations et réessayez.');
  });
  window.addEventListener('hs-form-event:on-ready', function (event) {
    if (!event.detail || event.detail.formId !== expectedFormId) return;
    var error = document.getElementById('shadow-access-error');
    if (error) error.hidden = true;
  });
  /* Le script d'intégration HubSpot est ajouté dans la page Webflow : message si le formulaire n'apparaît pas. */
  setTimeout(function () {
    var frame = document.querySelector('#shadow-access-gate .hs-form-frame');
    if (!unlocked && frame && !frame.children.length) {
      showError('Le formulaire ne peut pas être chargé. Vérifiez votre connexion ou votre bloqueur de contenu, puis actualisez la page.');
    }
  }, 8000);
})();
