/**
 * SENTINEL-DEFENSE — briques de diapositives, communes aux six présentations du séjour.
 *
 * Chaque brique reçoit le contexte d'une présentation (charte.js) et ajoute une diapositive. Les textes
 * résument le dossier de projet v3, dont la page est citée en pied de page ; les données structurées
 * (capacités, chapitres du BRQ, composantes, livrables, jalons) sont lues dans le graphe du corpus.
 * Aucun montant hors des briques marquées « restreint » : elles ne servent qu'en séance restreinte et à
 * la restitution devant le cabinet.
 */
'use strict';
const path = require('path');

// --------------------------------------------------------------------------------------------- outils
/** Grille de cartes : numéro ou pastille facultatifs, titre, texte. */
function cartes(d, s, items, { cols, y = 2.05, h = 2.2, gap = 0.2, num = false, titre = 18, texte = 14, x0 = d.M, larg = d.W - 2 * d.M, fond = null } = {}) {
  const { K, T, box } = d;
  const lignes = Math.ceil(items.length / cols);
  const cw = (larg - (cols - 1) * gap) / cols;
  // hauteur de titre commune à une rangée, pour que les textes commencent à la même hauteur
  const nl = (t) => Math.max(1, Math.ceil(t.length * titre * 0.0062 / (cw - 0.6)));
  const htRang = Array.from({ length: lignes }, (_, r) => Math.max(...items.slice(r * cols, r * cols + cols).map(it => nl(it.titre))) * titre * 0.0175 + 0.12);
  items.forEach((it, i) => {
    const x = x0 + (i % cols) * (cw + gap), yy = y + Math.floor(i / cols) * (h + gap);
    box(s, x, yy, cw, h, (fond && fond(i)) || K.panel);
    let yt = yy + 0.25;
    if (num) { T(s, typeof num === 'function' ? num(i) : String(i + 1).padStart(2, '0'), { x: x + 0.3, y: yt, w: cw - 0.6, h: 0.45, fontSize: 22, bold: true, color: K.accent }); yt += 0.55; }
    if (it.tag) { T(s, it.tag, { x: x + 0.3, y: yt, w: cw - 0.6, h: 0.3, fontSize: 12, bold: true, color: K.accent, charSpacing: 2 }); yt += 0.38; }
    const ht = it.ht || htRang[Math.floor(i / cols)];
    T(s, it.titre, { x: x + 0.3, y: yt, w: cw - 0.6, h: ht, fontSize: titre, bold: true });
    if (it.texte) T(s, it.texte, { x: x + 0.3, y: yt + ht + 0.05, w: cw - 0.6, h: yy + h - (yt + ht + 0.1), fontSize: texte, color: K.soft });
  });
  return lignes;
}

/** Suite d'étapes reliées par des chevrons. */
function etapes(d, s, items, { y = 2.3, h = 3.4, titre = 18, texte = 14, chiffre = true } = {}) {
  const { K, T, box, chevron, W, M } = d;
  const n = items.length, gap = 0.5, cw = (W - 2 * M - (n - 1) * gap) / n;
  items.forEach((it, i) => {
    const x = M + i * (cw + gap);
    box(s, x, y, cw, h, i === n - 1 ? K.panel2 : K.panel);
    let yt = y + 0.3;
    if (chiffre) { T(s, String(i + 1).padStart(2, '0'), { x: x + 0.3, y: yt, w: 1.2, h: 0.6, fontSize: 30, bold: true, color: K.accent }); yt += 0.75; }
    T(s, it.titre, { x: x + 0.3, y: yt, w: cw - 0.6, h: 0.85, fontSize: titre, bold: true });
    T(s, it.texte, { x: x + 0.3, y: yt + 0.9, w: cw - 0.6, h: y + h - (yt + 0.95), fontSize: texte, color: K.soft });
    if (i < n - 1) chevron(s, x + cw + gap / 2 - 0.09, y + h / 2 - 0.13, K.muted, 0.18);
  });
}

/** Encadré de conclusion en bas de diapositive. */
function encadre(d, s, debut, suite, y = 5.6, h = 0.9) {
  const { K, T, box, W, M } = d;
  box(s, M, y, W - 2 * M, h, K.panel2);
  T(s, [{ text: debut + '  ', options: { bold: true, color: K.accent } }, { text: suite, options: { color: K.text } }],
    { x: M + 0.35, y, w: W - 2 * M - 0.7, h, fontSize: 16, valign: 'middle' });
}

// ============================================================================================ communes
function couverture(d, { sousTitre, ligne }) {
  const { K, T, trait, pres, G } = d;
  sousTitre = sousTitre || "Plateforme nationale d'intelligence de défense";
  const s = pres.addSlide({ masterName: 'COUVERTURE' });
  d.plan.push({ titre: sousTitre, pages: '' });
  T(s, 'MINISTÈRE DE LA DÉFENSE NATIONALE', { x: 0.8, y: 2.0, w: 7, h: 0.4, fontSize: 14, bold: true, color: K.accent, charSpacing: 3 });
  T(s, 'SENTINEL-DEFENSE', { x: 0.8, y: 2.5, w: 7.6, h: 1.1, fontSize: 54, bold: true });
  T(s, sousTitre, { x: 0.8, y: 3.6, w: 7.2, h: 0.9, fontSize: 24, color: K.soft });
  T(s, ligne, { x: 0.8, y: 5.6, w: 7, h: 0.4, fontSize: 14, color: K.muted });
  if (d.restreint) T(s, 'DIFFUSION RESTREINTE  ·  SÉANCE RESTREINTE', { x: 0.8, y: 6.1, w: 7, h: 0.4, fontSize: 13, bold: true, color: K.alert, charSpacing: 2 });
  // rail de preuves : trois dénombrements du corpus, comptés dans le graphe
  const n = (t) => G.nodes.filter(x => x.type === t).length;
  const gates = G.nodes.filter(x => x.type === 'Gate');
  const mois = Math.max(...gates.map(g => g.mois));
  const R = [[String(n('Capability')), 'capacités souveraines, décrites par leurs effets'],
    [String(n('Workflow')), 'logigrammes, décrits étape par étape'],
    [`${mois} mois`, `de Phase 0, en ${gates.length} jalons`]];
  const x = 9.3, w = 3.4;
  R.forEach(([v, t], i) => {
    const y = 1.85 + i * 1.45;
    trait(s, x, y, x + w, y, K.line, 1);
    T(s, v, { x, y: y + 0.15, w, h: 0.7, fontSize: 40, bold: true, color: K.accent });
    T(s, t, { x, y: y + 0.85, w, h: 0.45, fontSize: 14, color: K.soft });
  });
  return s;
}
function decisionAttendue(d) {
  const { K, T, trait, W, M } = d;
  const s = d.contenu('Ce que nous vous proposons', "Trois décisions de principe, à l'issue de la semaine", 'Note de synthèse (document 01)',
    "Annoncer d'emblée ce que nous solliciterons : rien n'est demandé aujourd'hui. Le reste de la semaine sert à éclairer ces trois décisions, qui appartiennent au ministère.");
  [['1', "Approuver le principe du projet et engager l'étape préalable", "Le cadre d'architecture de capacités : générique et non classifié, il décrit ce que l'État doit acquérir."],
    ['2', 'Désigner un point focal', 'Un interlocuteur au ministère, pour préparer la suite avec nous.'],
    ['3', 'Autoriser la préparation de la Phase 0', 'Douze mois pour comprendre et prouver, sur vos données et votre terrain, avant tout engagement national.']].forEach(([n, t, txt], i) => {
    const y = 2.2 + i * 1.45;
    trait(s, M, y, W - M, y, K.line, 1);
    T(s, n, { x: M, y: y + 0.2, w: 0.9, h: 1.0, fontSize: 44, bold: true, color: K.accent });
    T(s, t, { x: M + 1.1, y: y + 0.25, w: 10.5, h: 0.5, fontSize: 24, bold: true });
    T(s, txt, { x: M + 1.1, y: y + 0.78, w: 10.5, h: 0.5, fontSize: 16, color: K.soft });
  });
}

/** Le cadre d'architecture existe déjà : dénombrements comptés dans le graphe, et l'explorateur tel qu'il est. */
function dejaConstruit(d) {
  const { K, T, box, trait, G, W, M, MEDIAS } = d;
  const s = d.contenu('Déjà construit', 'Ce que vous venez de voir existe déjà', '21',
    "Le cadre d'architecture est construit : générique et non classifié, prêt à être remis au ministère, il se peuple avec vos données pendant la Phase 0. Ne pas parler de prix ici : si la question vient, « présenté en séance restreinte ». Tous les nombres sont comptés dans le corpus.",
    { vue: '#/carte' });
  const n = (t) => G.nodes.filter(x => x.type === t).length;
  const C = [[n('Capability'), 'capacités souveraines'], [n('SubCapability'), 'sous-capacités'], [n('Workflow'), 'logigrammes'], [n('Step'), 'étapes décrites'],
    [n('Service'), 'services habilitants'], [n('Indicator'), 'indicateurs'], [n('ArchitecturePoint'), "points d'architecture"], [n('DecisionSheet'), 'fiches de décision']];
  const cw = 2.6;
  C.forEach(([v, t], i) => {
    const x = M + (i % 2) * (cw + 0.2), y = 1.95 + Math.floor(i / 2) * 1.02;
    trait(s, x, y, x + cw, y, K.line, 1);
    T(s, String(v), { x, y: y + 0.08, w: cw, h: 0.55, fontSize: 30, bold: true, color: K.accent });
    T(s, t, { x, y: y + 0.6, w: cw, h: 0.35, fontSize: 14, color: K.soft });
  });
  const iw = 6.4, ih = iw * 990 / 1760, ix = W - M - iw, iy = 1.95;
  box(s, ix - 0.06, iy - 0.06, iw + 0.12, ih + 0.12, 'EEF2F6');
  s.addImage({ path: require('path').join(MEDIAS, 'explorateur_registre.png'), x: ix, y: iy, w: iw, h: ih });
  T(s, "L'explorateur, hors ligne : ici le registre des points d'architecture.", { x: ix, y: iy + ih + 0.12, w: iw, h: 0.3, fontSize: 11, italic: true, color: K.muted });
  trait(s, M, 6.15, W - M, 6.15, K.line, 1);
  T(s, [{ text: 'Générique et non classifié  ', options: { bold: true, color: K.accent } }, { text: 'prêt à être remis au ministère ; il se peuple avec vos données pendant la Phase 0.', options: { color: K.soft } }],
    { x: M, y: 6.22, w: W - 2 * M, h: 0.45, fontSize: 15 });
}

/** Séance restreinte : les travaux de la Phase 0 déjà réalisés, compris dans son budget et distincts de l'étape
 *  préalable, facturée à part (etape_prealable.js, DEJA_PRETS). */
function dejaPretsPhase0(d) {
  const { K, T, W, M } = d;
  const { DEJA_PRETS } = require('../etape_prealable');
  const PJ = require('../../../../archi/projet_content.js');
  const s = d.contenu('Phase 0  ·  Restreint', 'Déjà prêts : la Phase 0 peut démarrer dès la signature', '',
    "Ces travaux ne s'ajoutent pas au prix : ils sont compris dans le budget de la Phase 0, dans la composante qu'ils font progresser, et ils sont distincts de l'étape préalable, facturée à part. Ce qu'ils achètent au ministère, c'est du temps : le diagnostic, le recrutement et la formation commencent dès le lancement. On les présente ; on les remet après engagement.");
  const h = (t) => ({ text: t, options: { bold: true, color: K.accent, fill: { color: K.panel2 }, fontSize: 12 } });
  const rows = [[h('Déjà réalisé'), h('Composante'), h('Ce qu\'il permet')],
    ...DEJA_PRETS.map(([l, , k, e]) => [{ text: l, options: { bold: true } }, `${k} ${PJ.COMPOSANTES.find(x => x.id === k).titre}`, e])];
  s.addTable(rows, {
    x: M, y: 1.95, w: W - 2 * M, colW: [3.0, 3.6, 5.53], fontFace: 'Calibri', fontSize: 12, color: K.text,
    fill: { color: K.panel }, border: { type: 'solid', pt: 0.75, color: K.line }, valign: 'middle', margin: 0.08, rowH: 0.58,
  });
  T(s, [{ text: 'Compris dans le budget de la Phase 0  ', options: { bold: true, color: K.accent } }, { text: "sans supplément ; distincts de l'étape préalable, facturée à part.", options: { color: K.soft } }],
    { x: M, y: 6.3, w: W - 2 * M, h: 0.4, fontSize: 15 });
}

/** Séance restreinte : ce que couvre exactement la prestation de l'étape préalable (etape_prealable.js). */
function etapePrealable(d) {
  const { K, T, W, M } = d;
  const { LIVRABLES } = require('../etape_prealable');
  const s = d.contenu('Étape préalable  ·  Restreint', 'Six livrables, déjà construits, point de départ de la Phase 0', '21',
    "Si l'on demande pourquoi payer un cadre qui existe déjà : il est générique et livré sous licence distincte. Le ministère acquiert le droit de l'utiliser, sa remise et son adaptation ; c'est le point de départ de la Phase 0, il ne la remplace pas et n'en réduit pas le périmètre. Montant : 65 M FCFA HT, hors enveloppe de la Phase 0.",
    { vue: '#/carte' });
  const h = (t) => ({ text: t, options: { bold: true, color: K.accent, fill: { color: K.panel2 }, fontSize: 12 } });
  const rows = [[h('Livrable'), h('Contenu'), h('Ce qu\'il apporte à la Phase 0')],
    ...LIVRABLES.map(([l, c, a]) => [{ text: l, options: { bold: true } }, c, a])];
  s.addTable(rows, {
    x: M, y: 1.95, w: W - 2 * M, colW: [2.4, 5.05, 4.68], fontFace: 'Calibri', fontSize: 12, color: K.text,
    fill: { color: K.panel }, border: { type: 'solid', pt: 0.75, color: K.line }, valign: 'middle', margin: 0.08, rowH: 0.58,
  });
  T(s, [{ text: 'Prestation d\'HIDIYA  ', options: { bold: true, color: K.accent } }, { text: '65 M FCFA HT, sous licence distincte, facturée séparément, hors enveloppe de la Phase 0.', options: { color: K.soft } }],
    { x: M, y: 6.3, w: W - 2 * M, h: 0.4, fontSize: 15 });
}

/**
 * Diapositive gardée en réserve : la question probable et le document de référence qui y répond. Les vues sont
 * vérifiées dans le graphe ; le document d'un logigramme ou d'une capacité est nommé d'après le graphe. Pas de
 * colonne d'adresse de l'explorateur : le premier séjour se tient sans démonstration.
 */
function pourAllerPlusLoin(d, lignes) {
  const { K, T, G, W, M } = d;
  const s = d.contenu('En réserve', 'Pour aller plus loin', '',
    "Diapositive de réserve : on y revient quand une question appelle le détail. Le document de référence fait partie de l'étape préalable : on le cite, on ne le remet pas.");
  const doc = (vue, defaut) => {
    const [, genre, id] = vue.replace(/^#\//, '').match(/^(flux|capacite|parcours)\/([^/]+)/) || [];
    if (genre === 'flux') return `Logigramme : ${G.nodes.find(n => n.id === `wf:${id}`).label}`;
    if (genre === 'capacite' || genre === 'parcours') return `Fiche de capacité ${id}`;
    return defaut;
  };
  const h = (t) => ({ text: t, options: { bold: true, color: K.accent, fill: { color: K.panel2 }, fontSize: 12 } });
  const rows = [[h('Question probable'), h('Document de référence')],
    ...lignes.map(([q, vue, defaut]) => [q, doc(d.verifierVue(vue), defaut)])];
  s.addTable(rows, {
    x: M, y: 1.95, w: W - 2 * M, colW: [7.4, 4.73], fontFace: 'Calibri', fontSize: 13, color: K.text,
    fill: { color: K.panel }, border: { type: 'solid', pt: 0.75, color: K.line }, valign: 'middle', margin: 0.08, rowH: 0.55,
  });
}

/**
 * Le parcours d'une capacité, en trois diapositives qui construisent le même schéma : ce qui entre, ce qui
 * se passe à l'intérieur, ce qui sort. Même lecture que la vue « Parcours » de l'explorateur (parcoursOf,
 * app/src/graph/queries.ts) : un couloir par logigramme qui porte des étapes de la capacité, découpé en ses
 * chapitres ; les passages (PASSES_TO) sont ceux que le texte d'une étape nomme, rien d'autre. Un flux
 * déclaré entre capacités sans passage nommé (DEPENDS_ON.passages = 0) est montré comme tel.
 *
 * `complet` : une seule diapositive où tout est éclairé (l'atlas des capacités). Au-delà de quatre
 * logigrammes (CS09 en a huit), la disposition est compacte : le nom du logigramme passe à gauche de son
 * couloir, et les citations des passages internes vont dans les notes de l'orateur.
 */
function parcours(d, csId, pages, { complet = false } = {}) {
  const { K, T, box, rond, trait, fleche, G, W, M } = d;
  const N = new Map(G.nodes.map(n => [n.id, n]));
  const cs = N.get(csId);
  const dans = (s) => s && s.type === 'Step' && s.capability === csId;
  const wfs = G.nodes.filter(n => n.type === 'Workflow' && G.nodes.some(s => s.type === 'Step' && s.workflow === n.id.slice(3) && dans(s)));
  wfs.sort((a, b) => (b.capability === csId) - (a.capability === csId));
  const lanes = wfs.map(wf => ({ wf, chap: G.nodes.filter(p => p.type === 'Phase' && p.workflow === wf.id.slice(3) && G.nodes.some(s => s.zone === p.id && dans(s))).sort((a, b) => a.order - b.order) }));
  const P = G.edges.filter(e => e.type === 'PASSES_TO' && (dans(N.get(e.from)) || dans(N.get(e.to)))).sort((a, b) => a.order - b.order);
  const internes = P.filter(e => dans(N.get(e.from)) && dans(N.get(e.to)));
  const entrees = P.filter(e => !dans(N.get(e.from)));
  const sorties = P.filter(e => !dans(N.get(e.to)));
  const nu = G.edges.filter(e => e.type === 'DEPENDS_ON' && !e.all && e.nature !== 'transverse' && e.passages === 0 && (e.from === csId || e.to === csId));
  const wfLabel = (s) => N.get(`wf:${s.workflow}`).label;
  const chiffre = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt'];
  const enLettres = (n) => { if (chiffre[n] === undefined) throw new Error(`parcours ${csId} : nombre ${n} sans écriture en lettres`); return chiffre[n]; };

  // géométrie commune aux trois diapositives
  const xl = M, wl = 2.3, xr = W - M - 2.3, x0 = xl + wl + 0.35, x1 = xr - 0.3, y0 = 2.3, y1 = 6.8;
  const compact = lanes.length > 4, tw = compact ? 1.55 : 0;
  const gap = compact ? 0.14 : lanes.length > 2 ? 0.38 : 0.6, lh = Math.min(2.4, (y1 - y0 - gap * (lanes.length - 1)) / lanes.length), head = compact ? 0 : 0.42;
  const pos = new Map();
  lanes.forEach((l, i) => {
    const xa = x0 + tw, y = y0 + i * (lh + gap), cg = 0.06, cw = (x1 - xa - (l.chap.length - 1) * cg) / l.chap.length;
    l.y = y;
    l.chap.forEach((p, k) => pos.set(p.id, { x: xa + k * (cw + cg), y: y + head, w: cw, h: lh - head, lane: i }));
  });
  const ch = (s) => pos.get(N.get(s).zone);

  const titreComplet = () => {
    const nl = lanes.length, np = internes.length, L = (n) => (n === 1 ? 'un' : enLettres(n));
    if (nl === 1) return 'Un logigramme, relié aux capacités voisines';
    if (!np) return `${L(nl).charAt(0).toUpperCase() + L(nl).slice(1)} logigrammes, reliés par les capacités voisines`;
    return `${L(nl).charAt(0).toUpperCase() + L(nl).slice(1)} logigrammes reliés par ${L(np)} passage${np > 1 ? 's' : ''}`;
  };
  const dessiner = (etape) => {
    const titres = [`Par où elle commence : ce qui entre, et d'où`,
      `À l'intérieur : ${enLettres(lanes.length)} logigrammes, reliés par leurs passages`,
      'Où elle aboutit : ce qui sort, et vers qui'];
    const notes = [
      `Partir de la gauche : chaque entrée vient d'une autre capacité, et la pastille E indique le chapitre où elle arrive. Une ligne en pointillé signalerait un flux déclaré entre capacités dont aucun passage n'est nommé dans les textes ; depuis le 12 octobre 2026 il n'y en a plus : chaque flux de la carte est nommé par une étape (point d'architecture 23, tranché).`,
      "Suivre les couloirs de gauche à droite, chapitre par chapitre. Les liens entre couloirs sont les passages que le texte d'une étape nomme ; un enchaînement « évident » qui n'est pas tracé n'est pas écrit dans le cadre.",
      "Finir par la droite : chaque sortie part du chapitre marqué S, vers la capacité indiquée. Tous les passages correspondent à un flux de la carte ; un passage marqué « hors flux déclaré » signalerait un écart, il n'y en a plus.",
    ][etape];
    const tout = etape === 'tout';
    const citations = internes.map(e => `${wfLabel(N.get(e.from))} vers ${wfLabel(N.get(e.to))} : « ${e.cite} »`);
    const s = tout
      ? d.contenu(`${csId}  ·  ${cs.kind}  ·  parcours complet`, titreComplet(), pages,
        `À gauche, ce qui entre et depuis quelle capacité (pastilles E sur le chapitre d'arrivée) ; au centre, un couloir par logigramme, découpé en ses chapitres, et les passages de l'un à l'autre ; à droite, ce qui sort et vers quelle capacité (pastilles S sur le chapitre de départ). Chaque passage est nommé par le texte d'une étape.${citations.length ? ' Passages internes : ' + citations.join(' ; ') + '.' : ' Aucun passage interne : les logigrammes de cette capacité sont reliés par les capacités voisines, pas directement.'}`,
        { vue: `#/parcours/${csId}` })
      : d.contenu(`Parcours de ${csId}  ·  ${etape + 1} / 3`, titres[etape], pages, notes, { vue: `#/parcours/${csId}` });
    T(s, `${csId}  ${cs.label}`, { x: x0, y: 1.92, w: x1 - x0, h: 0.3, fontSize: 12, bold: true, color: K.soft });
    const vif = (k) => tout || etape === k;
    // couloirs et chapitres
    lanes.forEach((l) => {
      box(s, x0 - 0.1, l.y - 0.05, x1 - x0 + 0.2, lh + 0.1, K.bg, { line: { color: K.line, width: 1 } });
      if (compact) T(s, l.wf.label, { x: x0, y: l.y, w: tw - 0.1, h: lh, fontSize: 9, bold: true, color: vif(1) ? K.accent : K.muted, valign: 'middle' });
      else T(s, `LOGIGRAMME  ·  ${l.wf.label.toUpperCase()}`, { x: x0, y: l.y, w: x1 - x0, h: 0.22, fontSize: 9, bold: true, color: vif(1) ? K.accent : K.muted, charSpacing: 1 });
      l.chap.forEach((p) => {
        const c = pos.get(p.id);
        box(s, c.x, c.y, c.w, c.h, vif(1) ? K.panel2 : K.panel);
        const dy = compact ? 0.08 : lanes.length > 2 ? 0.12 : 0;
        T(s, p.label.replace(/^Zone \d+ · /, '').replace(/ : (étapes?|parcours|étape) .*$/, ''), { x: c.x + 0.05, y: c.y + dy, w: c.w - 0.1, h: c.h - dy, fontSize: compact ? 7.5 : lanes.length > 2 ? 9 : 10.5, color: vif(1) ? K.text : K.soft, valign: 'middle' });
      });
    });
    // passages internes : par l'intervalle entre couloirs, ou par le rail de gauche si les couloirs ne sont pas voisins
    const places = [];
    internes.forEach((e, i) => {
      const a = ch(e.from), b = ch(e.to), ax = a.x + a.w * 0.55, bx = b.x + b.w * 0.45, bas = b.lane > a.lane;
      const ya = bas ? a.y + a.h : a.y - head, yb = bas ? b.y - head : b.y + b.h;
      const ga = bas ? a.y + a.h + gap / 2 : a.y - head - gap / 2, gb = bas ? b.y - head - gap / 2 : b.y + b.h + gap / 2;
      const dec = (i % 3 - 1) * 0.06, rail = x0 - 0.22 - (i % 3) * 0.04;
      const pts = Math.abs(b.lane - a.lane) === 1 ? [[ax, ya], [ax, ga + dec], [bx, ga + dec], [bx, yb]] : [[ax, ya], [ax, ga + dec], [rail, ga + dec], [rail, gb + dec], [bx, gb + dec], [bx, yb]];
      fleche(s, pts, vif(1) ? K.core : K.line, { width: vif(1) ? 1.75 : 1, dash: e.nature === 'appui' ? 'dash' : undefined });
      if (vif(1) && !compact) {
        // la citation tient sur une ligne et reste dans le cadre des couloirs
        // une citation qui en chevaucherait une autre passe à gauche de sa flèche
        // largeur réelle du texte (italique 9 pt, environ 0,065 pouce par signe)
        const lw = Math.min(x1 - x0, 0.065 * (e.cite.length + 4) + 0.1);
        let ly = gb + dec + 0.02;
        const heurte = (x, y) => places.some(p => Math.abs(p.y - y) < 0.2 && x < p.x + p.w && p.x < x + lw);
        let lx = Math.min(bx + 0.06, x1 - lw);
        if (heurte(lx, ly)) lx = Math.max(x0, bx - 0.06 - lw);
        if (heurte(lx, ly)) { lx = Math.min(bx + 0.06, x1 - lw); ly += 0.2; }
        places.push({ x: lx, y: ly, w: lw });
        T(s, `« ${e.cite} »`, { x: lx, y: ly, w: lw, h: 0.22, fontSize: 9, italic: true, color: K.core, fit: 'shrink', align: lx < bx ? 'right' : 'left' });
      }
    });
    // entrées et sorties : liste latérale et pastilles sur les chapitres
    const pastille = (c, n, t, couleur, haut, k) => {
      const dx = c.x + (haut ? 0.05 : c.w - 0.31) + (haut ? 1 : -1) * k * 0.28, dy = haut ? c.y - 0.13 : c.y + c.h - 0.13;
      rond(s, dx, dy, 0.26, couleur);
      T(s, `${t}${n}`, { x: dx, y: dy, w: 0.26, h: 0.26, fontSize: 8, bold: true, color: K.bg, align: 'center', valign: 'middle' });
    };
    const liste = (x, titre, items, couleur, actif) => {
      T(s, titre, { x, y: 1.95, w: wl, h: 0.3, fontSize: 11, bold: true, color: actif ? couleur : K.muted, charSpacing: 2 });
      // hauteur de chaque élément selon son texte ; la police ne diminue que si la colonne ne tient plus
      const lignes = (t, f) => Math.max(1, Math.ceil(t.length / Math.floor((wl - 0.38) / (f * 0.0072))));
      const haut = (it, f) => Math.max(0.36, (lignes(it[1], f) + lignes(it[2], f)) * f * 1.22 / 72 + 0.1);
      let fs = 9.5;
      while (fs > 7 && items.reduce((t, it) => t + haut(it, fs), 0) > y1 - y0) fs -= 0.5;
      const total = items.reduce((t, it) => t + haut(it, fs), 0);
      const pas = items.length > 1 ? Math.max(0, Math.min(0.72 * items.length, y1 - y0) - total) / items.length : 0;
      let yc = y0;
      items.forEach(([tag, l1, l2, pointille], i) => {
        const y = yc, ih = haut(items[i], fs) + pas; yc += ih;
        if (pointille) box(s, x, y + 0.04, 0.3, 0.26, K.bg, { line: { color: actif ? couleur : K.line, width: 1, dashType: 'dash' } });
        else { rond(s, x + 0.02, y + 0.04, 0.26, actif ? couleur : K.line); T(s, tag, { x: x + 0.02, y: y + 0.04, w: 0.26, h: 0.26, fontSize: 8, bold: true, color: K.bg, align: 'center', valign: 'middle' }); }
        T(s, [{ text: `${l1}\n`, options: { bold: true, color: actif ? K.text : K.muted } }, { text: l2, options: { color: actif ? K.soft : K.muted, italic: true } }],
          { x: x + 0.38, y, w: wl - 0.38, h: ih - 0.04, fontSize: fs, valign: 'top' });
      });
    };
    const compte = new Map();
    const k = (id) => { const v = compte.get(id) || 0; compte.set(id, v + 1); return v; };
    const E = entrees.map((e, i) => { const f = N.get(e.from); return [`E${i + 1}`, `${f.capability}  ·  ${wfLabel(f)}`, `« ${e.cite} »${e.hors ? ' (hors flux déclaré)' : ''}`]; });
    nu.filter(e => e.to === csId).forEach(e => E.push(['', `${e.from}  ·  ${N.get(e.from).label}`, `${e.quoi} : flux déclaré, aucun passage nommé`, true]));
    const S = sorties.map((e, i) => { const t = N.get(e.to); return [`S${i + 1}`, `vers ${t.capability}  ·  ${wfLabel(t)}`, `« ${e.cite} »${e.hors ? ' (hors flux déclaré)' : ''}`]; });
    nu.filter(e => e.from === csId).forEach(e => S.push(['', `vers ${e.to}  ·  ${N.get(e.to).label}`, `${e.quoi} : flux déclaré, aucun passage nommé`, true]));
    liste(xl, 'ENTRE DEPUIS', E, K.habil, vif(0));
    liste(xr, 'SORT VERS', S, K.accent, vif(2));
    entrees.forEach((e, i) => { const c = ch(e.to); pastille(c, i + 1, 'E', vif(0) ? K.habil : K.line, true, k(`e${N.get(e.to).zone}`)); });
    sorties.forEach((e, i) => { const c = ch(e.from); pastille(c, i + 1, 'S', vif(2) ? K.accent : K.line, false, k(`s${N.get(e.from).zone}`)); });
  };
  if (complet) dessiner('tout'); else [0, 1, 2].forEach(dessiner);
}

/** Les six indicateurs de bout en bout du corpus, et la composante de la Phase 0 qui en établit la ligne de base. */
function mesures(d) {
  const { K, T, G, W, M } = d;
  const s = d.contenu('Ce que nous mesurerons', 'Six indicateurs, mesurés avant toute promesse de gain', '5',
    "Aucun chiffre de gain n'est avancé : la Phase 0 mesure d'abord la situation actuelle. Ces six indicateurs de bout en bout sont décrits dans le cadre d'architecture ; la colonne de droite dit quelle composante de la Phase 0 en établit la ligne de base, d'après le corpus. Les cibles sont fixées par l'institution.",
    { vue: '#/phase0' });
  const N = new Map(G.nodes.map(n => [n.id, n]));
  const ind = G.nodes.filter(n => n.type === 'E2EIndicator').sort((a, b) => a.order - b.order);
  const base = (i) => {
    const w = G.edges.filter(e => e.type === 'BASELINES' && e.to === i.id).map(e => N.get(e.from)).sort((a, b) => a.debut - b.debut);
    return w.length ? w.map(x => `${x.label} (M${x.debut} à M${x.fin})`).join(' ; ') : 'non fixée par le cadre';
  };
  const h = (t) => ({ text: t, options: { bold: true, color: K.accent, fill: { color: K.panel2 }, fontSize: 12 } });
  s.addTable([[h('Indicateur'), h('Ce qu\'il mesure'), h('Ligne de base établie par')],
    ...ind.map(i => [{ text: i.label, options: { bold: true } }, i.def, { text: base(i), options: { color: K.soft } }])], {
    x: M, y: 1.95, w: W - 2 * M, colW: [3.0, 6.0, 3.13], fontFace: 'Calibri', fontSize: 12, color: K.text,
    fill: { color: K.panel }, border: { type: 'solid', pt: 0.75, color: K.line }, valign: 'middle', margin: 0.09,
  });
  T(s, G.meta.notes.Indicator, { x: M, y: 6.5, w: W - 2 * M, h: 0.3, fontSize: 12, italic: true, color: K.muted });
}

/** Ce que le ministère garde à chaque jalon : livrables exigés par le jalon (REQUIRES, PRODUCES), cumulés. */
function garde(d) {
  const { K, T, box, trait, G, W, M } = d;
  const s = d.contenu('Phase 0', 'Ce que le ministère garde, jalon après jalon', '23 et 24',
    "Le budget est libéré par jalons, contre des livrables vérifiables : à chaque jalon, ce qui a été livré reste acquis au ministère, qui décide alors de poursuivre ou de s'arrêter. Principe proposé, à inscrire au contrat. Les livrables exigés par chaque jalon sont lus dans le corpus.",
    { vue: '#/phase0' });
  const N = new Map(G.nodes.map(n => [n.id, n]));
  const gates = G.nodes.filter(n => n.type === 'Gate').sort((a, b) => a.order - b.order);
  const livres = (g) => {
    const out = [];
    for (const e of G.edges.filter(x => x.type === 'REQUIRES' && x.from === g.id)) {
      const t = N.get(e.to);
      if (t.type === 'Deliverable') out.push(t.label);
      else {
        const prod = G.edges.filter(x => x.type === 'PRODUCES' && x.from === t.id).map(x => N.get(x.to).label);
        out.push(...(prod.length ? prod : t.livrables.replace(/\.$/, '').split(/ ; |, /)));
      }
    }
    return [...new Set(out)];
  };
  const n = gates.length, gap = 0.12, cw = (W - 2 * M - (n - 1) * gap) / n, bas = 6.3;
  gates.forEach((g, i) => {
    const x = M + i * (cw + gap), y = 3.75 - i * 0.42, h = bas - y;
    box(s, x, y, cw, h, i === n - 1 ? K.panel2 : K.panel, i === n - 1 ? { line: { color: K.accent, width: 1.25 } } : {});
    T(s, `M${g.mois}  ·  JALON ${i}`, { x: x + 0.15, y: y + 0.12, w: cw - 0.3, h: 0.28, fontSize: 11, bold: true, color: K.accent, charSpacing: 1 });
    const nom = g.label.includes(' - ') ? g.label.slice(g.label.indexOf(' - ') + 3) : g.label;
    T(s, nom.charAt(0).toUpperCase() + nom.slice(1), { x: x + 0.15, y: y + 0.4, w: cw - 0.3, h: 0.55, fontSize: 13, bold: true });
    const L = livres(g);
    T(s, [...L.map((l, k) => ({ text: l, options: { bullet: { indent: 10 }, breakLine: true } })),
      ...(i ? [{ text: 'et tout ce qui précède', options: { italic: true, color: K.muted } }] : [])],
      { x: x + 0.15, y: y + 1.0, w: cw - 0.3, h: h - 1.1, fontSize: 11, color: K.soft, paraSpaceAfter: 2 });
  });
  T(s, "À chaque jalon, le ministère décide de poursuivre ; ce qui a été livré lui reste acquis.", { x: M, y: 2.0, w: 7.5, h: 0.9, fontSize: 20, bold: true, color: K.soft });
  trait(s, M, 6.45, W - M, 6.45, K.line, 1);
  T(s, G.meta.notes.Gate, { x: M, y: 6.5, w: W - 2 * M, h: 0.35, fontSize: 11, italic: true, color: K.muted });
}

/** Les questions que la salle se pose, traitées avant qu'on les pose. Réponses reprises des diapositives et du dossier. */
function objections(d, { restreint = false } = {}) {
  const { K, T, trait, W, M } = d;
  const Q = [
    ['Nos données partiront-elles à l\'étranger ?', "Hébergement national, modèles exécutés sur place, aucune connexion à des services externes : ni les documents, ni les questions, ni les réponses ne quittent l'infrastructure."],
    ['Et si le prestataire disparaît ?', "Le code source est propriété de l'État, déposé sous séquestre auprès d'un tiers de confiance ; les équipes du ministère sont formées pour reprendre la technologie."],
    ['Nos unités l\'utiliseront-elles ?', "Le papier reste compatible pendant la transition ; l'interface est conçue pour des agents non techniques et éprouvée sur le terrain avec environ 30 agents."],
    ['Sans réseau, sans électricité ?', 'Toujours actif, parfois connecté : saisie et sauvegarde locales, synchronisation au retour du réseau. La Phase 0 le vérifie sur des sites ruraux.'],
    ['Et si l\'IA se trompe ?', "Elle propose, un responsable identifié valide ; rien ne fait foi sans lui. Faute de sources suffisantes, elle refuse de répondre."],
    ...(restreint ? [['Pourquoi 3,5 milliards ?', "Une enveloppe maximale, libérée par jalons contre des livrables ; la réserve n'est mobilisée que sur autorisation ; à chaque jalon, le ministère peut s'arrêter en gardant ce qui est livré."]] : []),
  ];
  const s = d.contenu(restreint ? 'Vos questions  ·  Restreint' : 'Vos questions', 'Les questions que vous vous posez, et nos réponses', '',
    "Traiter ces questions avant qu'on les pose. Chaque réponse renvoie à une diapositive déjà vue ou au dossier : souveraineté, gouvernance, transition, hors ligne, autorité humaine" + (restreint ? ', libération par jalons.' : '.'),
    { vue: '#/garanties' });
  const ih = (6.6 - 1.95) / Q.length;
  Q.forEach(([q, r], i) => {
    const y = 1.95 + i * ih;
    trait(s, M, y, W - M, y, K.line, 1);
    T(s, q, { x: M, y: y + 0.08, w: 4.2, h: ih - 0.12, fontSize: 17, bold: true, valign: 'middle' });
    T(s, r, { x: M + 4.5, y: y + 0.08, w: W - 2 * M - 4.5, h: ih - 0.12, fontSize: 14, color: K.soft, valign: 'middle' });
  });
}

/** Une capacité qui reste au pays : la composante « Formation et transfert » du corpus, et la composition des équipes. */
function competences(d) {
  const { K, T, box, trait, fleche, G, W, M } = d;
  const w8 = G.nodes.find(n => n.type === 'Workstream' && n.label === 'Formation et transfert');
  if (!w8) throw new Error('composante « Formation et transfert » absente du graphe');
  const s = d.contenu('Compétences nationales', 'Une capacité qui reste au pays', '23, 27 et 54',
    "Le transfert de compétences est une composante de la Phase 0, avec ses livrables (compétences nationales, documentation, procédures d'exploitation). Les équipes associent compétences locales, diaspora congolaise et experts internationaux ciblés.",
    { vue: '#/phase0' });
  const E = [['FORMER', 'Un parcours par métier', 'Utilisateur, analyste, administrateur, données, IA, sécurité.'],
    ['DÉMULTIPLIER', 'Dix champions régionaux', 'Formés pour former à leur tour, et déployer progressivement.'],
    ['REPRENDRE', 'Le ministère autonome', `${w8.objectif.replace(/\.$/, '')} : documentation et procédures d'exploitation remises.`]];
  const n = E.length, gap = 0.55, cw = (W - 2 * M - (n - 1) * gap) / n, y = 2.05, h = 2.6;
  E.forEach(([tag, t, txt], i) => {
    const x = M + i * (cw + gap);
    box(s, x, y, cw, h, i === n - 1 ? K.panel2 : K.panel, i === n - 1 ? { line: { color: K.accent, width: 1.25 } } : {});
    T(s, tag, { x: x + 0.3, y: y + 0.25, w: cw - 0.6, h: 0.3, fontSize: 12, bold: true, color: K.accent, charSpacing: 2 });
    T(s, t, { x: x + 0.3, y: y + 0.65, w: cw - 0.6, h: 0.5, fontSize: 21, bold: true });
    T(s, txt, { x: x + 0.3, y: y + 1.25, w: cw - 0.6, h: 1.2, fontSize: 15, color: K.soft });
    if (i < n - 1) fleche(s, [[x + cw + 0.08, y + h / 2], [x + cw + gap - 0.08, y + h / 2]], K.muted, { width: 2 });
  });
  // calendrier de la composante, lu dans le graphe
  const x0 = M, x1 = W - M, mw = (x1 - x0) / 12, yb = 5.15;
  for (let m = 1; m <= 12; m++) T(s, `M${m}`, { x: x0 + (m - 1) * mw, y: yb - 0.32, w: mw, h: 0.28, fontSize: 10, color: K.muted, align: 'center' });
  trait(s, x0, yb + 0.2, x1, yb + 0.2, K.line, 1);
  box(s, x0 + (w8.debut - 1) * mw, yb + 0.05, (w8.fin - w8.debut + 1) * mw, 0.3, K.accent);
  T(s, `Formation et transfert : M${w8.debut} à M${w8.fin}`, { x: x0 + (w8.debut - 1) * mw + 0.1, y: yb + 0.05, w: (w8.fin - w8.debut + 1) * mw - 0.2, h: 0.3, fontSize: 11, bold: true, color: K.bg, valign: 'middle' });
  trait(s, M, 5.85, W - M, 5.85, K.line, 1);
  T(s, [{ text: 'Les équipes  ', options: { bold: true, color: K.accent } }, { text: 'compétences locales, diaspora congolaise et experts internationaux ciblés, avec transfert.', options: { color: K.soft } }],
    { x: M, y: 5.95, w: W - 2 * M, h: 0.45, fontSize: 16 });
}

/** De la décision de principe au lancement : les actes successifs, sans délai inventé. */
function chemin(d) {
  const { K, T, rond, trait, W, M } = d;
  const s = d.contenu('Ce qui suit la décision', 'De la décision de principe au lancement, cinq étapes', '',
    "Les délais sont à convenir avec le cabinet ; ils ne sont pas fixés à l'avance. Le projet de lettre d'intention (document 08) porte les termes de référence de la Phase 0 en annexe ; les modalités contractuelles et financières font l'objet d'un acte distinct, selon les règles du ministère.",
    { vue: '#/phase0' });
  const E = [['Lettre d\'intention', "Principe approuvé ; étape préalable engagée."], ['Point focal', 'Désigné par le ministère.'],
    ['Termes de référence', 'De la Phase 0, validés avec le point focal.'], ['Acte contractuel', 'Selon les règles du ministère.'],
    ['Jalon 0', 'Pilotage installé, périmètre posé : la Phase 0 commence.']];
  const x0 = M + 0.9, x1 = W - M - 0.9, yl = 3.7, pas = (x1 - x0) / (E.length - 1);
  trait(s, x0, yl, x1, yl, K.line, 2);
  E.forEach(([t, txt], i) => {
    const cx = x0 + i * pas, cw = 2.3, fin = i === E.length - 1;
    rond(s, cx - 0.2, yl - 0.2, 0.4, fin ? K.accent : K.panel2);
    T(s, String(i + 1), { x: cx - 0.2, y: yl - 0.2, w: 0.4, h: 0.4, fontSize: 14, bold: true, color: fin ? K.bg : K.accent, align: 'center', valign: 'middle' });
    T(s, '[délai à convenir]', { x: cx - cw / 2, y: yl - 0.75, w: cw, h: 0.3, fontSize: 11, italic: true, color: K.muted, align: 'center' });
    T(s, t, { x: cx - cw / 2, y: yl + 0.4, w: cw, h: 0.45, fontSize: 18, bold: true, align: 'center' });
    T(s, txt, { x: cx - cw / 2, y: yl + 0.9, w: cw, h: 0.9, fontSize: 14, color: K.soft, align: 'center' });
  });
}

/**
 * Les orientations nationales que le projet sert, citées mot pour mot depuis des textes publics fournis
 * par le porteur (presentations/textes_nationaux.js). Tant que la liste est vide, la diapositive n'est pas
 * produite : on ne paraphrase pas un texte officiel de mémoire.
 */
function textesNationaux(d) {
  const { K, T, trait, W, M } = d;
  const L = require('./textes_nationaux');
  if (!L.length) {
    if (!textesNationaux.signale) console.warn('  textes nationaux non fournis : diapositive omise (presentations/textes_nationaux.js)');
    textesNationaux.signale = true;
    return;
  }
  const s = d.contenu('Vos orientations', 'Ce projet sert des orientations que l\'État a déjà fixées', '',
    'Citations exactes de textes publics, avec leur référence. Ne pas paraphraser.');
  // hauteur de chaque citation selon sa longueur (18 points sur 12 pouces : environ 110 caractères par ligne)
  const lignes = (t) => Math.max(1, Math.ceil(t.length / 110));
  const total = L.reduce((s2, x) => s2 + lignes(x.extrait) * 0.34 + 0.62, 0);
  const pas = Math.max(0, (6.45 - 1.95 - total) / L.length);
  let y = 1.95;
  L.forEach(({ extrait, reference }) => {
    const hq = lignes(extrait) * 0.34 + 0.08;
    trait(s, M, y, W - M, y, K.line, 1);
    T(s, `« ${extrait} »`, { x: M, y: y + 0.1, w: W - 2 * M, h: hq, fontSize: 18, italic: true, color: K.text });
    T(s, reference, { x: M, y: y + 0.08 + hq, w: W - 2 * M, h: 0.3, fontSize: 12, bold: true, color: K.accent });
    y += hq + 0.54 + pas;
  });
}

/** Comment lire l'atlas : la légende du schéma de parcours, dessinée avec les mêmes éléments. */
function atlasLecture(d) {
  const { K, T, box, rond, fleche, trait, W, M } = d;
  const s = d.contenu("Lire l'atlas", 'Une capacité se lit comme un trajet : ce qui entre, ce qui la traverse, ce qui sort', '7 à 17',
    "Pour chaque capacité, deux diapositives : la fiche (ce qu'elle reçoit, ce qu'elle doit produire, ses sous-capacités et leurs logigrammes), puis le parcours complet. Tout est lu dans le corpus : un passage n'est dessiné que si le texte d'une étape le nomme.");
  const x0 = 3.4, y = 2.55, w = 6.6, h = 1.2;
  box(s, x0 - 0.1, y - 0.05, w + 0.2, h + 0.1, K.bg, { line: { color: K.line, width: 1 } });
  T(s, 'LOGIGRAMME  ·  NOM DU LOGIGRAMME', { x: x0, y, w, h: 0.22, fontSize: 9, bold: true, color: K.accent, charSpacing: 1 });
  const cw = (w - 3 * 0.08) / 4;
  ['Chapitre 1', 'Chapitre 2', 'Chapitre 3', 'Chapitre 4'].forEach((t, i) => {
    box(s, x0 + i * (cw + 0.08), y + 0.42, cw, h - 0.42, K.panel2);
    T(s, t, { x: x0 + i * (cw + 0.08) + 0.08, y: y + 0.42, w: cw - 0.16, h: h - 0.42, fontSize: 11, valign: 'middle' });
  });
  rond(s, x0 + 0.05, y + 0.29, 0.26, K.habil); T(s, 'E1', { x: x0 + 0.05, y: y + 0.29, w: 0.26, h: 0.26, fontSize: 8, bold: true, color: K.bg, align: 'center', valign: 'middle' });
  rond(s, x0 + w - 0.31, y + h - 0.13, 0.26, K.accent); T(s, 'S1', { x: x0 + w - 0.31, y: y + h - 0.13, w: 0.26, h: 0.26, fontSize: 8, bold: true, color: K.bg, align: 'center', valign: 'middle' });
  fleche(s, [[M + 2.3, y + 0.42], [x0 + 0.05, y + 0.42]], K.habil, { width: 1.75 });
  fleche(s, [[x0 + w - 0.05, y + h], [x0 + w + 0.35, y + h], [x0 + w + 0.35, y + 0.6], [x0 + w + 0.9, y + 0.6]], K.accent, { width: 1.75 });
  T(s, [{ text: 'Ce qui entre\n', options: { bold: true, color: K.habil } }, { text: "depuis une autre capacité ; la pastille E marque le chapitre d'arrivée", options: { color: K.soft } }], { x: M, y: y - 0.1, w: 2.4, h: 1.2, fontSize: 13 });
  T(s, [{ text: 'Ce qui sort\n', options: { bold: true, color: K.accent } }, { text: 'vers une autre capacité ; la pastille S marque le chapitre de départ', options: { color: K.soft } }], { x: x0 + w + 1.0, y: y - 0.1, w: W - M - (x0 + w + 1.0), h: 1.4, fontSize: 13 });
  const L = [[K.core, false, 'Passage interne', "d'un logigramme à un autre de la même capacité, avec la phrase de l'étape qui le nomme"],
    [K.core, true, "Passage d'appui", "l'étape d'arrivée puise dans ce que l'autre produit ou met à disposition (le fonds de la mémoire, les habilitations, le journal)"],
    [K.habil, false, 'Entrée', "ce qu'une autre capacité fournit, et à quel moment"],
    [K.accent, false, 'Sortie', "ce que la capacité fournit à une autre, et à quel moment"]];
  L.forEach(([c, pointille, t, txt], i) => {
    const yy = 4.35 + i * 0.55;
    trait(s, M, yy + 0.2, M + 0.9, yy + 0.2, c, 2, pointille ? { dashType: 'dash' } : {});
    T(s, [{ text: `${t}  `, options: { bold: true } }, { text: txt, options: { color: K.soft } }], { x: M + 1.15, y: yy, w: W - 2 * M - 1.15, h: 0.4, fontSize: 14, valign: 'middle' });
  });
}

/** La fiche d'une capacité : ce qu'elle reçoit, ce qu'elle doit produire, ses sous-capacités et leurs logigrammes. */
function ficheCapacite(d, csId, pages) {
  const { K, T, box, trait, G, W, M } = d;
  const N = new Map(G.nodes.map(n => [n.id, n]));
  const cs = N.get(csId);
  const couleur = { 'Habilitante': K.habil, 'Transverse': csId === 'CS10' ? K.learn : K.gov }[cs.kind] || K.core;
  const subs = (cs.ordreLecture || []).map(id => N.get(id)).filter(Boolean);
  const wfLabel = (k) => (N.get(`wf:${k}`) || {}).label || k;
  const recoit = G.edges.filter(e => e.type === 'DEPENDS_ON' && e.to === csId && !e.all).map(e => e.from);
  const fournit = G.edges.filter(e => e.type === 'DEPENDS_ON' && e.from === csId && !e.all).map(e => e.to);
  const s = d.contenu(`${csId}  ·  ${cs.kind}`, cs.label, pages,
    `${cs.objectif} Bénéficiaires : ${cs.beneficiaires || 'non renseigné dans le corpus'}. Reçoit de : ${[...new Set(recoit)].join(', ') || 'aucune capacité déclarée'} ; fournit à : ${[...new Set(fournit)].join(', ') || 'aucune capacité déclarée'}.`,
    { vue: `#/capacite/${csId}` });
  const xl = M, wl = 4.2;
  const bloc = (y, h, tag, c, texte, sous, taille = 13) => {
    box(s, xl, y, wl, h, K.panel, { line: { color: c, width: 1.25 } });
    T(s, tag, { x: xl + 0.2, y: y + 0.12, w: wl - 0.4, h: 0.28, fontSize: 11, bold: true, color: c, charSpacing: 2 });
    T(s, texte, { x: xl + 0.2, y: y + 0.42, w: wl - 0.4, h: h - 0.5, fontSize: taille, bold: taille > 12 });
    if (sous) T(s, sous, { x: xl + 0.2, y: y + h - 0.45, w: wl - 0.4, h: 0.35, fontSize: 11, color: K.soft, italic: true });
  };
  bloc(1.95, 1.55, 'CE QUI ENTRE', K.habil, (cs.entree && cs.entree.titre || '').replace(/^Entrée\s*:\s*/, ''), recoit.length ? `depuis ${[...new Set(recoit)].join(' · ')}` : '');
  trait(s, xl + wl / 2, 3.5, xl + wl / 2, 3.72, K.muted, 1.5, { endArrowType: 'triangle' });
  bloc(3.75, 1.3, 'CE QU\'ELLE DOIT GARANTIR', couleur, cs.objectif, '', cs.objectif.length > 170 ? 10.5 : 12);
  trait(s, xl + wl / 2, 5.05, xl + wl / 2, 5.17, K.muted, 1.5, { endArrowType: 'triangle' });
  bloc(5.2, 1.6, 'EFFET SOUVERAIN', K.accent, (cs.effet && cs.effet.titre || '').replace(/^Effet souverain\s*[:(]\s*/, '').replace(/\)\s*/, ', '), fournit.length ? `vers ${[...new Set(fournit)].join(' · ')}` : '', 12);
  // sous-capacités et logigrammes
  const h = (t) => ({ text: t, options: { bold: true, color: K.accent, fill: { color: K.panel2 }, fontSize: 11 } });
  const rows = [[h('Sous-capacité'), h('Logigrammes et étapes')], ...subs.map(sc => [
    { text: [{ text: `${sc.id}  `, options: { bold: true, color: couleur } }, { text: sc.label, options: { bold: true } }] },
    { text: (sc.wf || '').split(/\s*;\s*(?=[a-z]+ :)/).map(p => p.replace(/^([a-z]+) :/, (m, k) => `${wfLabel(k)} :`)).join('\n'), options: { color: K.soft } },
  ])];
  s.addTable(rows, { x: xl + wl + 0.35, y: 1.95, w: W - M - (xl + wl + 0.35), colW: [3.6, W - M - (xl + wl + 0.35) - 3.6], fontFace: 'Calibri', fontSize: subs.length > 6 ? 10 : 11, color: K.text,
    fill: { color: K.panel }, border: { type: 'solid', pt: 0.75, color: K.line }, valign: 'middle', margin: 0.06 });
}

/**
 * Les flux entre capacités, dans les deux sens, avec les étapes qui les portent (PASSES_TO). `natures`
 * choisit les lignes : la chaîne de production, ou les retours (orientation, socle, retour).
 */
function fluxCapacites(d, { natures, titre, kicker, notes }) {
  const { K, G, W, M } = d;
  const N = new Map(G.nodes.map(n => [n.id, n]));
  const wfLabel = (st) => N.get(`wf:${st.workflow}`).label;
  const F = G.edges.filter(e => e.type === 'DEPENDS_ON' && !e.all && natures.includes(e.nature));
  if (!F.length) throw new Error('flux entre capacités : aucune ligne pour ' + natures.join(', '));
  const porte = (e) => G.edges.filter(p => p.type === 'PASSES_TO' && p.de === e.from && p.vers === e.to)
    .map(p => { const a = N.get(p.from), b = N.get(p.to); return `${wfLabel(a)} (${a.num}) vers ${wfLabel(b)} (${b.num})`; });
  const s = d.contenu(kicker, titre, '7 à 17', notes, { vue: '#/carte' });
  const h = (t) => ({ text: t, options: { bold: true, color: K.accent, fill: { color: K.panel2 }, fontSize: 11 } });
  const nat = { produit: 'produit', socle: 'socle', orientation: 'orientation', retour: 'retour' };
  const rows = [[h('De'), h('Vers'), h('Ce qui passe'), h('Porté par les étapes')], ...F.map(e => [
    { text: e.from, options: { bold: true } }, { text: e.to, options: { bold: true } },
    { text: [{ text: `${nat[e.nature]}  `, options: { bold: true, color: K.muted } }, { text: e.quoi.replace(/\s*\((?:[a-z]+ : étapes? [^)]*)\)\s*$/, '') }] },
    { text: porte(e).join('\n') || 'aucun passage nommé', options: { color: K.soft } },
  ])];
  s.addTable(rows, { x: M, y: 1.9, w: W - 2 * M, colW: [0.75, 0.75, 5.0, W - 2 * M - 6.5], fontFace: 'Calibri', fontSize: F.length > 9 ? 9 : 10, color: K.text,
    fill: { color: K.panel }, border: { type: 'solid', pt: 0.75, color: K.line }, valign: 'middle', margin: 0.05 });
}

function constat(d) {
  const { K, T, trait, rond, W, M } = d;
  const s = d.contenu('Le constat', 'Vos forces produisent chaque jour une information précieuse', '3',
    "Partir de ce que les forces produisent chaque jour, sans mettre personne en cause. Ces documents contiennent ce dont la défense a besoin.");
  T(s, 'Elle reste en grande partie sur papier, dispersée et difficile à exploiter.', { x: M, y: 2.35, w: 5.6, h: 2.4, fontSize: 32, bold: true, color: K.soft });
  const x = 7.0, w = W - M - x;
  T(s, "CE QU'ELLE CONTIENT", { x, y: 2.05, w, h: 0.3, fontSize: 12, bold: true, color: K.muted, charSpacing: 2 });
  ['Incidents de frontière, intrusions, trafics et mouvements suspects', 'Activités de groupes armés ou de menaces asymétriques',
    'Tensions localisées, incidents sécuritaires et alertes opérationnelles', 'Situation logistique, disponibilité des moyens et vulnérabilités terrain'].forEach((t, i) => {
    const y = 2.5 + i * 1.0;
    trait(s, x, y, x + w, y, K.line, 1);
    rond(s, x, y + 0.36, 0.16, K.accent);
    T(s, t, { x: x + 0.4, y: y + 0.12, w: w - 0.4, h: 0.75, fontSize: 17, valign: 'middle' });
  });
}
function obstacles(d) {
  const { K, T, box, trait, chevron, W, M } = d;
  const s = d.contenu('Le constat', 'Six obstacles, une même origine : le support et l\'outillage', '3',
    "Insister : ces difficultés tiennent aux limites du papier et de l'outillage, et à la charge des équipes. Personne n'est mis en cause.");
  const O = [['Support papier non valorisé', "Adapté au terrain, il limite l'analyse globale."], ['Recherche impossible', "Aucun outil pour chercher par zone, unité, type d'incident ou période."],
    ['Silos institutionnels', 'Chaque force a ses documents et ses circuits.'], ['Archives inexploitables', 'Sans indexation commune, tendances et récurrences restent invisibles.'],
    ['Erreurs et lenteurs', 'Ressaisies, formats multiples, délais de transmission.'], ['Vulnérabilité du papier', 'Perte, destruction, fuite, falsification, dégradation.']];
  const cw = 3.7;
  O.forEach(([t, txt], i) => {
    const x = M + (i % 2) * (cw + 0.3), y = 2.05 + Math.floor(i / 2) * 1.45;
    trait(s, x, y, x + cw, y, K.line, 1);
    T(s, t, { x, y: y + 0.15, w: cw, h: 0.4, fontSize: 17, bold: true });
    T(s, txt, { x, y: y + 0.58, w: cw, h: 0.75, fontSize: 14, color: K.soft });
  });
  const bx = 8.95;
  trait(s, 8.55, 2.1, 8.55, 6.25, K.line, 1.25);
  chevron(s, 8.62, 4.0, K.muted, 0.18);
  box(s, bx, 2.05, W - M - bx, 4.25, K.panel2);
  T(s, 'ORIGINE COMMUNE', { x: bx + 0.35, y: 2.4, w: 3.2, h: 0.3, fontSize: 12, bold: true, color: K.accent, charSpacing: 2 });
  T(s, "Le support papier et l'absence d'outillage commun", { x: bx + 0.35, y: 2.85, w: 3.1, h: 1.9, fontSize: 26, bold: true });
  T(s, "Ils alourdissent la charge des équipes, qui produisent pourtant l'information dont la défense a besoin.", { x: bx + 0.35, y: 4.8, w: 3.1, h: 1.3, fontSize: 15, color: K.soft });
}
function reponse(d) {
  const { K, T, W, M, pres } = d;
  const s = d.contenu('La réponse', 'Une donnée vivante, sans rupture pour les unités', '4',
    "La transformation est progressive : on ne retire pas le papier aux unités du jour au lendemain. Trois temps, au rythme de l'appropriation.");
  const E = [['AUJOURD\'HUI', 'Le papier reste compatible', 'Les formats existants sont acceptés pendant la transition : aucune rupture pour les unités.', K.panel],
    ['LA TRANSITION', "Les unités s'outillent", 'De la rédaction papier à la saisie, la transmission, la consultation et la validation numériques sécurisées.', K.panel2],
    ['LA CIBLE', 'Tout devient numérique', 'Production, partage, archivage et exploitation numériques, traçables et souverains.', K.line]];
  const n = E.length, w = (W - 2 * M + 0.35 * (n - 1)) / n, y = 2.75, h = 1.2;
  E.forEach(([tag, t, txt, fill], i) => {
    const x = M + i * (w - 0.35);
    s.addShape(i === 0 ? pres.shapes.PENTAGON : pres.shapes.CHEVRON, { x, y, w, h, fill: { color: fill }, line: { color: K.bg, width: 2 } });
    T(s, tag, { x: x + (i ? 0.75 : 0.35), y: 2.3, w: w - 1.0, h: 0.3, fontSize: 12, bold: true, color: K.accent, charSpacing: 2 });
    T(s, t, { x: x + (i ? 0.75 : 0.35), y, w: w - 1.2, h, fontSize: 20, bold: true, valign: 'middle' });
    T(s, txt, { x: x + (i ? 0.75 : 0.35), y: 4.25, w: w - 1.1, h: 1.4, fontSize: 17, color: K.soft });
  });
  T(s, 'Une montée en puissance progressive, maîtrisée et alignée sur les réalités du terrain.', { x: M, y: 5.9, w: 12, h: 0.5, fontSize: 16, italic: true, color: K.muted });
}
function benefices(d) {
  const { K, T, box, trait, chevron, W, M } = d;
  const s = d.contenu("Ce que l'institution peut en attendre", 'À chaque obstacle, un bénéfice attendu', '3 et 5',
    "Rapprochement des pages 3 et 5 du dossier, établi pour la présentation. Aucun chiffre de gain n'est avancé : les objectifs chiffrés seront fixés après la mesure de la situation actuelle, en Phase 0.");
  const R = [['Silos institutionnels', 'Chaque force a ses documents et ses circuits.', 'Connaissance consolidée de la situation', "Une vision d'ensemble claire et cohérente pour les autorités."],
    ['Archives inexploitables', 'Tendances et récurrences restent invisibles.', 'Prévision et anticipation', "Signaux faibles, détection précoce d'anomalies, alertes en quasi temps réel."],
    ['Recherche impossible', "Aucun outil pour chercher par zone, unité ou période.", 'Détection des menaces et vulnérabilités', 'Récurrences, zones sensibles, schémas adverses, dynamiques émergentes.'],
    ['Vulnérabilité du papier', 'Perte, destruction, fuite, falsification.', 'Souveraineté informationnelle', 'Une infrastructure nationale, sécurisée et auditée, sans dépendance étrangère.']];
  const xl = M, wl = 4.4, xr = 5.75, wr = W - M - xr;
  T(s, "CE QUI FREINE AUJOURD'HUI", { x: xl, y: 1.95, w: wl, h: 0.3, fontSize: 12, bold: true, color: K.muted, charSpacing: 2 });
  T(s, 'CE QUE L\'INSTITUTION PEUT EN ATTENDRE', { x: xr, y: 1.95, w: wr, h: 0.3, fontSize: 12, bold: true, color: K.accent, charSpacing: 2 });
  R.forEach(([o, ot, b, bt], i) => {
    const y = 2.4 + i * 1.03, h = 0.88;
    trait(s, xl, y, xl + wl, y, K.line, 1);
    T(s, o, { x: xl, y: y + 0.08, w: wl, h: 0.35, fontSize: 16, bold: true, color: K.soft });
    T(s, ot, { x: xl, y: y + 0.45, w: wl, h: 0.35, fontSize: 13, color: K.muted });
    chevron(s, 5.2, y + 0.3, K.muted, 0.18);
    box(s, xr, y, wr, h, K.panel);
    T(s, b, { x: xr + 0.3, y: y + 0.08, w: wr - 0.6, h: 0.38, fontSize: 17, bold: true });
    T(s, bt, { x: xr + 0.3, y: y + 0.47, w: wr - 0.6, h: 0.35, fontSize: 14, color: K.soft });
  });
  T(s, "Aucun objectif chiffré avant la mesure de la situation actuelle, en Phase 0.", { x: M, y: 6.6, w: 9, h: 0.3, fontSize: 12, italic: true, color: K.muted });
}
/** La carte des capacités et leurs flux : positions fixées ici, flux et libellés lus dans le graphe (DEPENDS_ON). */
function capacites(d) {
  const { K, T, box, trait, G, W, M } = d;
  const s = d.contenu('La cible', 'Dix capacités, reliées par les flux que décrit le cadre', '7 à 17',
    "Lire de gauche à droite : l'information entre, devient connaissance officielle, alimente la mémoire, éclaire la situation et la détection, devient renseignement, soutient la décision, se traduit en exécution. Les retours : l'aide à la décision et la détection réorientent la recherche, et le commandement oriente aussi la compréhension de situation ; la mémoire fournit son fonds à l'acquisition ; la validation renvoie le statut des réponses ; l'exécution met à jour la mémoire ; un danger immédiat signalé par une unité déclenche l'alerte sans attendre. Chaque flux dessiné est nommé par une étape d'un logigramme ; la génération échoue sinon.", { vue: '#/carte' });
  const dep = (a, b) => G.edges.find(e => e.type === 'DEPENDS_ON' && e.from === a && e.to === b);
  for (const [a, b] of [['CS01', 'CS02'], ['CS02', 'CS03'], ['CS03', 'CS04'], ['CS03', 'CS05'], ['CS03', 'CS06'], ['CS04', 'CS06'], ['CS05', 'CS06'],
    ['CS04', 'CS07'], ['CS05', 'CS07'], ['CS06', 'CS07'], ['CS07', 'CS08'], ['CS07', 'CS01'], ['CS01', 'CS05'], ['CS08', 'CS03'], ['CS02', 'CS01'], ['CS03', 'CS01'], ['CS07', 'CS04']]) {
    if (!dep(a, b)) throw new Error(`carte des capacités : flux ${a} vers ${b} absent du graphe`);
  }
  const court = { CS01: 'Orienter, acquérir et protéger', CS02: 'Transformer en connaissance officielle', CS03: 'Mémoire nationale de défense', CS04: 'Comprendre la situation',
    CS05: 'Détecter menaces et vulnérabilités', CS06: 'Produire le renseignement', CS07: 'Soutenir la décision de commandement', CS08: "Coordonner et suivre l'exécution" };
  const w = 1.4, h = 1.0, yc = 3.6;
  const P = { CS01: [0.6, yc], CS02: [2.35, yc], CS03: [4.1, yc], CS04: [5.85, 2.7], CS05: [5.85, 4.5], CS06: [7.6, yc], CS07: [9.35, yc], CS08: [11.1, yc] };
  const fl = (pts, color = K.muted, o = {}) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      trait(s, x1, y1, x2, y2, color, o.width || 1.5, { ...(o.dash ? { dashType: o.dash } : {}), ...(i === pts.length - 2 ? { endArrowType: 'triangle' } : {}) });
    }
  };
  // flux de production
  fl([[2.0, yc], [2.35, yc]]); fl([[3.75, yc], [4.1, yc]]);
  fl([[5.5, 3.35], [5.68, 3.35], [5.68, 2.7], [5.85, 2.7]]); fl([[5.5, 3.85], [5.68, 3.85], [5.68, 4.5], [5.85, 4.5]]);
  fl([[5.5, yc], [7.6, yc]]);
  fl([[7.25, 2.9], [7.42, 2.9], [7.42, 3.35], [7.6, 3.35]]); fl([[7.25, 4.3], [7.42, 4.3], [7.42, 3.85], [7.6, 3.85]]);
  fl([[7.25, 2.45], [9.75, 2.45], [9.75, 3.1]]); fl([[7.25, 4.75], [9.75, 4.75], [9.75, 4.1]]);
  fl([[9.0, yc], [9.35, yc]]); fl([[10.75, yc], [11.1, yc]]);
  // boucles
  fl([[10.4, 3.1], [10.4, 1.98], [1.3, 1.98], [1.3, 3.1]], K.learn, { dash: 'dash', width: 1.25 });
  T(s, "Orientation : besoin de renseignement à couvrir", { x: 7.0, y: 2.03, w: 3.3, h: 0.3, fontSize: 11, italic: true, color: K.learn, align: 'right' });
  // retours vers CS01 : le fonds de la mémoire (socle) et le statut de validation des réponses
  fl([[4.3, 3.1], [4.3, 2.45], [0.95, 2.45], [0.95, 3.1]], K.habil, { width: 1.25 });
  T(s, 'Fonds interrogeable', { x: 1.5, y: 2.12, w: 2.7, h: 0.28, fontSize: 10, italic: true, color: K.habil });
  fl([[3.4, 3.1], [3.4, 2.72], [1.6, 2.72], [1.6, 3.1]], K.core, { dash: 'dash', width: 1.25 });
  // le commandement oriente aussi la compréhension de situation (CS07 vers CS04)
  fl([[9.45, 3.1], [9.45, 2.75], [7.25, 2.75]], K.learn, { dash: 'dash', width: 1.25 });
  T(s, 'Statut de validation des réponses', { x: 1.72, y: 2.76, w: 2.4, h: 0.26, fontSize: 9, italic: true, color: K.core });
  fl([[1.3, 4.1], [1.3, 5.3], [6.3, 5.3], [6.3, 5.0]], K.alert, { width: 1.75 });
  T(s, 'Danger immédiat signalé par une unité', { x: 1.5, y: 4.95, w: 3.6, h: 0.3, fontSize: 11, bold: true, color: K.alert });
  fl([[11.8, 4.1], [11.8, 5.62], [4.8, 5.62], [4.8, 4.1]], K.habil, { dash: 'dash', width: 1.25 });
  T(s, "Retour d'exécution : situation mise à jour", { x: 7.0, y: 5.66, w: 4.6, h: 0.3, fontSize: 11, italic: true, color: K.habil });
  // nœuds
  for (const [id, [x, ycen]] of Object.entries(P)) {
    const socle = id === 'CS03', y = ycen - h / 2;
    box(s, x, y, w, h, K.panel, { line: { color: socle ? K.habil : (id === 'CS07' ? K.accent : K.line), width: socle || id === 'CS07' ? 1.5 : 1 } });
    T(s, id, { x: x + 0.1, y: y + 0.08, w: w - 0.2, h: 0.25, fontSize: 11, bold: true, color: socle ? K.habil : K.core });
    T(s, court[id], { x: x + 0.1, y: y + 0.32, w: w - 0.2, h: 0.64, fontSize: 12, bold: true });
  }
  // capacités transverses
  [['CS10', 'Apprendre et améliorer', 'reçoit de chaque capacité résultats, écarts et corrections humaines ; renvoie référentiels, règles et modèles mis à jour, et verse les enseignements à la mémoire nationale', K.learn],
    ['CS09', 'Gouverner, sécuriser, partager', "habilitations, classification, traçabilité, contrôle de l'IA : appliqués à chaque étape", K.gov]].forEach(([id, t, txt, c], i) => {
    const y = 6.0 + i * 0.45;
    box(s, M, y, W - 2 * M, 0.38, K.panel);
    T(s, [{ text: `${id}  `, options: { bold: true, color: c } }, { text: `${t}  `, options: { bold: true } }, { text: txt, options: { color: K.soft } }],
      { x: M + 0.2, y, w: W - 2 * M - 0.4, h: 0.38, fontSize: 12, valign: 'middle' });
  });
}
/** Les effets souverains de cinq capacités, lus dans le graphe. */
function effets(d, ids, titre, pages) {
  const { K, T, box, G, W, M } = d;
  const s = d.contenu('Les capacités, une à une', titre, pages,
    "Pour chaque capacité, l'effet souverain : ce que l'État obtient. Les durées citées (« en quelques secondes ») sont des objectifs, à confirmer par la mesure de la Phase 0.", { vue: `#/capacite/${ids[0]}` });
  const couleur = { CS03: K.habil, CS09: K.gov, CS10: K.learn };
  ids.forEach((id, i) => {
    const c = G.nodes.find(n => n.id === id);
    const effet = (c.effet && c.effet.titre || '').replace(/^Effet souverain\s*[:(]\s*/, '').replace(/\)\s*/, ', ');
    const y = 1.95 + i * 0.93;
    box(s, M, y, W - 2 * M, 0.8, K.panel);
    T(s, id, { x: M + 0.25, y, w: 0.8, h: 0.8, fontSize: 15, bold: true, color: couleur[id] || K.core, valign: 'middle' });
    T(s, c.label, { x: M + 1.1, y, w: 4.1, h: 0.8, fontSize: 15, bold: true, valign: 'middle' });
    T(s, effet.charAt(0).toUpperCase() + effet.slice(1), { x: M + 5.35, y, w: W - 2 * M - 5.6, h: 0.8, fontSize: 14, color: K.soft, valign: 'middle' });
  });
}

function scenarioIntro(d) {
  d.section('Un cas concret', 'Une intrusion sur le terrain, avant que le commandement soit informé', 'Ce que fait la plateforme, minute par minute.', '67',
    "C'est la question que l'on nous pose le plus : faut-il attendre un besoin de renseignement pour réagir ? La réponse est non.");
}

function scenario(d) {
  const { K, T, rond, trait, W, M } = d;
  const s = d.contenu('Scénario', 'Le commandement prévenu en quelques minutes', '67',
    "Dérouler de gauche à droite. Le point rouge est le moment clé : le commandement est prévenu en quelques minutes, avant toute qualification. Terminer sur ce qui reste au commandement : ces règles sont les siennes.", { vue: '#/parcours/CS07' });
  const P = [
    ['Sur le terrain', "Compte rendu saisi, identifié, horodaté ; conservé chiffré sans réseau. Un danger immédiat déclenche l'alerte.", false],
    ['Quelques minutes', 'Le commandement est notifié sans attendre la qualification, avec accusé de réception.', true],
    ['En parallèle', "L'alerte est qualifiée : gravité, confiance, validation par l'officier de permanence.", false],
    ['Décider et agir', "Décision sur une situation consolidée, diffusée et suivie jusqu'à l'exécution.", false],
    ['Comprendre', 'Les questions ouvertes deviennent un besoin de renseignement urgent.', false],
    ['Capitaliser', 'Tout entre dans la mémoire nationale et améliore la détection.', false],
  ];
  const n = P.length, x0 = M + 1.0, x1 = W - M - 1.0, yl = 2.85, pas = (x1 - x0) / (n - 1);
  trait(s, x0, yl, x1, yl, K.line, 2);
  P.forEach(([t, txt, cle], i) => {
    const cx = x0 + i * pas, cw = 1.9;
    rond(s, cx - (cle ? 0.17 : 0.12), yl - (cle ? 0.17 : 0.12), cle ? 0.34 : 0.24, cle ? K.alert : K.accent);
    T(s, t, { x: cx - cw / 2, y: yl - 0.85, w: cw, h: 0.45, fontSize: 17, bold: true, align: 'center', color: cle ? K.alert : K.text });
    T(s, txt, { x: cx - cw / 2, y: yl + 0.4, w: cw, h: 2.1, fontSize: 14, color: K.soft, align: 'center' });
  });
  encadre(d, s, 'Reste au commandement', "le seuil du danger immédiat, le délai du compte rendu et l'autorité de permanence. Le cadre décrit le circuit ; ces règles sont celles de l'institution.", 5.55, 0.95);
}

function voieReflexe(d) {
  const { K, T, box, rond, W, M, MEDIAS } = d;
  const s = d.contenu("Dans le cadre d'architecture", 'La voie réflexe, telle que la décrit le logigramme', '68',
    "Montrer l'image avant de parler. Puis les trois points. Dire que c'est un extrait réel de l'explorateur, qui fonctionne sans réseau.", { vue: '#/flux/alertes' });
  [['1', "À l'arrivée du signal, une première question : danger immédiat ?"],
    ['2', 'Si oui, le commandement est notifié aussitôt : message minimal, accusé de réception, trace de qui a été informé et quand.'],
    ['3', 'La qualification se poursuit en parallèle ; une fausse alerte est close et comptée, pour régler le seuil.']].forEach(([n, t], i) => {
    const y = 2.15 + i * 1.45;
    rond(s, M, y, 0.55, K.panel2);
    T(s, n, { x: M, y, w: 0.55, h: 0.55, fontSize: 18, bold: true, color: K.accent, align: 'center', valign: 'middle' });
    T(s, t, { x: M + 0.8, y: y - 0.05, w: 6.0, h: 1.25, fontSize: 18 });
  });
  // proportions lues dans l'image : elle se refait à chaque révision du logigramme des alertes
  const png = require('fs').readFileSync(path.join(MEDIAS, 'voie_reflexe.png'));
  const ih = 4.7, iw = ih * png.readUInt32BE(16) / png.readUInt32BE(20);
  box(s, W - M - iw - 0.2, 1.85, iw + 0.2, ih + 0.2, 'EEF2F6');
  s.addImage({ path: path.join(MEDIAS, 'voie_reflexe.png'), x: W - M - iw - 0.1, y: 1.95, w: iw, h: ih });
}

function principe(d) {
  const { K, T, trait, W, M } = d;
  const s = d.contenu('Principe', "L'IA prépare. L'humain décide.", '18',
    "Le principe qui rassure. Il est écrit dans chaque logigramme, avec ses contrôles humains.", { taille: 48, vue: '#/garanties' });
  const C = [['Rien ne fait foi sans validation', "Aucune information, aucune alerte, aucun rapport sans la validation d'un responsable identifié."],
    ["L'aide à la décision, sous autorité humaine", "La plateforme éclaire et trace. La décision, l'autorisation d'agir et la clôture d'un incident restent humaines."],
    ['Des agents IA homologués', "Homologation bornée et datée, déploiement réversible ; l'IA ne voit jamais plus que l'utilisateur."]];
  const cw = (W - 2 * M - 2 * 0.6) / 3;
  C.forEach(([t, txt], i) => {
    const x = M + i * (cw + 0.6);
    if (i) trait(s, x - 0.3, 2.8, x - 0.3, 5.5, K.line, 1);
    T(s, String(i + 1), { x, y: 2.7, w: 1, h: 0.6, fontSize: 28, bold: true, color: K.accent });
    T(s, t, { x, y: 3.4, w: cw, h: 0.8, fontSize: 20, bold: true });
    T(s, txt, { x, y: 4.25, w: cw, h: 1.3, fontSize: 16, color: K.soft });
  });
}
function echecs(d) {
  const { K, T, box, W, M } = d;
  const s = d.contenu('Leçons', 'Deux échecs récents, une même cause', '19 et 20',
    "À vérifier avant le séjour : le montant réclamé en justice en Belgique et la référence de l'arrêt de la Cour des comptes. Chiffres repris du dossier, avec leurs sources.");
  [['BELGIQUE  ·  i-Police', '75,8 M€', 'payés pour « aucun résultat tangible » ; contrat résilié fin 2025', 'Des logiciels sur étagère, inutilisables dans le cadre belge.'],
    ['FRANCE  ·  Scribe', '257,4 M€', 'coût total selon la Cour des comptes ; logiciel jamais déployé', 'Dix-sept manipulations pour enregistrer un simple PDF.']].forEach(([pays, chiffre, l1, l2], i) => {
    const cw = 5.95, x = M + i * (cw + 0.2), y = 1.95;
    box(s, x, y, cw, 3.2, K.panel);
    T(s, pays, { x: x + 0.4, y: y + 0.3, w: cw - 0.8, h: 0.4, fontSize: 14, bold: true, color: K.muted, charSpacing: 2 });
    T(s, chiffre, { x: x + 0.4, y: y + 0.75, w: cw - 0.8, h: 1.0, fontSize: 54, bold: true, color: K.accent });
    T(s, l1, { x: x + 0.4, y: y + 1.8, w: cw - 0.8, h: 0.6, fontSize: 16 });
    T(s, l2, { x: x + 0.4, y: y + 2.45, w: cw - 0.8, h: 0.6, fontSize: 15, color: K.soft });
  });
  box(s, M, 5.4, W - 2 * M, 0.85, K.panel2);
  T(s, "La cause commune : un outil imposé, sans ancrage terrain ni maîtrise d'ouvrage forte.", { x: M + 0.35, y: 5.4, w: W - 2 * M - 0.7, h: 0.85, fontSize: 19, bold: true, valign: 'middle' });
  T(s, 'Sources : VRT NWS, RTBF, La Libre (2025, 2026) ; Cour des comptes, audit flash (2022) et arrêt du 16 octobre 2025.', { x: M, y: 6.4, w: 9, h: 0.35, fontSize: 10, color: K.muted });
}

function demarche(d) {
  const { K, T, box, trait, W, M } = d;
  const s = d.contenu('La démarche', "Comprendre et prouver avant d'engager", '21 à 23',
    "Trois temps. L'étape préalable décrit ce que l'État doit acquérir ; la Phase 0 le met à l'épreuve sur vos données et votre terrain ; la Phase 1 se décide sur des preuves.", { vue: '#/phase0' });
  const ya = 5.35;
  trait(s, M, ya, W - M, ya, K.muted, 1.5, { endArrowType: 'triangle' });
  // étape préalable
  box(s, M, 3.55, 2.75, 1.6, K.panel);
  T(s, 'ÉTAPE PRÉALABLE', { x: M + 0.25, y: 3.72, w: 2.3, h: 0.3, fontSize: 11, bold: true, color: K.accent, charSpacing: 2 });
  T(s, "Le cadre d'architecture de capacités", { x: M + 0.25, y: 4.05, w: 2.3, h: 0.9, fontSize: 16, bold: true });
  // Phase 0, mise en avant
  const x0 = 3.65, w0 = 5.85;
  box(s, x0, 1.95, w0, 3.2, K.panel2, { line: { color: K.accent, width: 1.25 } });
  T(s, 'PHASE 0  ·  12 MOIS', { x: x0 + 0.3, y: 2.12, w: 4, h: 0.3, fontSize: 11, bold: true, color: K.accent, charSpacing: 2 });
  T(s, 'Préfiguration et expérimentation', { x: x0 + 0.3, y: 2.45, w: w0 - 0.6, h: 0.45, fontSize: 20, bold: true });
  [['Comprendre', 'le ministère, ses données, son terrain'], ['Prouver', 'sur vos données réelles'], ['Sécuriser et transférer', 'sécurité éprouvée, compétences reprises'], ["Préparer l'industrialisation", 'architecture, trajectoire, budget']].forEach(([t, txt], i) => {
    const x = x0 + 0.3 + (i % 2) * 2.75, y = 3.1 + Math.floor(i / 2) * 0.95;
    trait(s, x, y, x + 2.5, y, K.line, 1);
    T(s, t, { x, y: y + 0.08, w: 2.6, h: 0.35, fontSize: 15, bold: true });
    T(s, txt, { x, y: y + 0.43, w: 2.6, h: 0.35, fontSize: 12, color: K.soft });
  });
  // Phase 1, à venir
  const x1 = 9.8;
  box(s, x1, 3.55, W - M - x1, 1.6, K.bg, { line: { color: K.muted, width: 1, dashType: 'dash' } });
  T(s, 'PHASE 1', { x: x1 + 0.25, y: 3.72, w: 2.5, h: 0.3, fontSize: 11, bold: true, color: K.muted, charSpacing: 2 });
  T(s, 'Décidée sur preuves', { x: x1 + 0.25, y: 4.05, w: 2.5, h: 0.9, fontSize: 16, bold: true, color: K.soft });
  [[M, 2.75, 'Ce que l\'État doit acquérir. Générique et non classifié.'], [x0, w0, 'Diagnostic terrain, laboratoire souverain, prototypes, pilote, sécurité, transfert de compétences.'],
    [x1, W - M - x1, 'Quoi construire, avec quelle architecture, quels risques, quel coût.']].forEach(([x, w, t]) => {
    T(s, t, { x, y: ya + 0.2, w, h: 0.8, fontSize: 13, color: K.soft });
  });
}
function jalons(d) {
  const { K, T, box, rond, trait, G, W, M } = d;
  const s = d.contenu('Phase 0', 'Cinq jalons ; à chacun, le ministère décide de la suite', '23',
    "Les mois des jalons sont indicatifs : chacun tombe à la fin de la dernière composante qui produit ce qu'il exige. À chaque jalon, l'institution décide du passage au suivant.", { vue: '#/phase0' });
  const gates = G.nodes.filter(n => n.type === 'Gate').sort((a, b) => a.order - b.order);
  const x0 = M + 0.4, x1 = W - M - 0.4, ya = 4.15, mx = (m) => x0 + (m - 1) * (x1 - x0) / 11;
  trait(s, x0, ya, x1, ya, K.line, 2);
  for (let m = 1; m <= 12; m++) {
    trait(s, mx(m), ya - 0.07, mx(m), ya + 0.07, K.muted, 1);
    T(s, `M${m}`, { x: mx(m) - 0.3, y: ya + 0.12, w: 0.6, h: 0.3, fontSize: 11, color: K.muted, align: 'center' });
  }
  gates.forEach((g, i) => {
    const cx = mx(g.mois), haut = i % 2 === 0, cw = 2.5;
    const nom = g.label.includes(' - ') ? g.label.slice(g.label.indexOf(' - ') + 3) : g.label;
    rond(s, cx - 0.14, ya - 0.14, 0.28, i === gates.length - 1 ? K.accent : K.core);
    const bx = Math.min(Math.max(cx - cw / 2, M), W - M - cw);
    const bh = 1.95, by = haut ? 1.95 : 4.75;
    trait(s, cx, haut ? by + bh : ya + 0.45, cx, haut ? ya - 0.18 : by, K.line, 1);
    box(s, bx, by, cw, bh, K.panel);
    T(s, `M${g.mois}  ·  JALON ${i}`, { x: bx + 0.2, y: by + 0.15, w: cw - 0.4, h: 0.3, fontSize: 11, bold: true, color: K.accent, charSpacing: 1 });
    T(s, nom.charAt(0).toUpperCase() + nom.slice(1), { x: bx + 0.2, y: by + 0.45, w: cw - 0.4, h: 0.6, fontSize: 15, bold: true });
    T(s, g.condition, { x: bx + 0.2, y: by + 1.05, w: cw - 0.4, h: 0.85, fontSize: 11, color: K.soft });
  });
}

function diagnostic(d) {
  const { K, T, box, W, M } = d;
  const s = d.contenu('Phase 0  ·  Diagnostic terrain', 'Observer, écouter, documenter : du poste au ministère', '29 et 30',
    "Le diagnostic se mène sur place. Les sites sont choisis pour leur contraste : urbain, périurbain, rural, frontalier. Leur choix appartient au ministère.", { vue: '#/phase0' });
  [['Unités opérationnelles', "Producteurs primaires de l'information, en zones urbaines, rurales, frontalières ou sensibles."],
    ['Forces territoriales', 'La remontée en zones étendues, à connectivité irrégulière et à forte contrainte logistique.'],
    ["Structures d'analyse et de renseignement", 'Synthèses, signaux faibles, corrélations et hypothèses opérationnelles.'],
    ['Ministère et État-major général', 'Consolidation stratégique, arbitrage, gouvernance et pilotage national.']].forEach(([t, txt], i) => {
    const y = 1.95 + i * 1.12, x = M + i * 0.35;
    box(s, x, y, 8.3 - i * 0.35, 0.95, i === 3 ? K.panel2 : K.panel);
    T(s, t, { x: x + 0.3, y, w: 3.4, h: 0.95, fontSize: 16, bold: true, valign: 'middle' });
    T(s, txt, { x: x + 3.75, y, w: 4.3 - i * 0.35, h: 0.95, fontSize: 13.5, color: K.soft, valign: 'middle' });
  });
  box(s, 9.55, 1.95, W - M - 9.55, 4.27, K.panel2);
  T(s, '2 000 à 5 000', { x: 9.85, y: 2.5, w: 2.8, h: 0.9, fontSize: 36, bold: true, color: K.accent });
  T(s, 'documents authentiques collectés sur le terrain, représentatifs de la diversité réelle', { x: 9.85, y: 3.45, w: 2.75, h: 1.5, fontSize: 16 });
  T(s, 'Visites, entretiens, observation directe.', { x: 9.85, y: 5.1, w: 2.75, h: 0.8, fontSize: 14, color: K.soft });
}

function souverainete(d) {
  const { K, T, box, trait, W, M } = d;
  const s = d.contenu('Souveraineté', "Les données, l'infrastructure et le code appartiennent à l'État", '1 et 62',
    "Ces principes sont écrits dans un document fondateur signé par les parties, opposable à tout prestataire. Le séquestre protège l'État si le prestataire disparaît.", { vue: '#/capacite/CS09' });
  const bx = M, by = 2.0, bw = 7.85, bh = 4.4;
  box(s, bx, by, bw, bh, K.bg, { line: { color: K.accent, width: 1.25, dashType: 'dash' } });
  T(s, "SOUS LE CONTRÔLE DE L'ÉTAT", { x: bx + 0.3, y: by + 0.15, w: 5, h: 0.3, fontSize: 12, bold: true, color: K.accent, charSpacing: 2 });
  const B = [['Données', "Propriété exclusive et inaliénable de l'État."], ['Infrastructure', "Hébergement national, serveurs et bases sous le contrôle de l'État."],
    ['Développement', 'Local, sans dépendance vis-à-vis de fournisseurs étrangers.'], ['Code source', "Propriété de l'État."]];
  B.forEach(([t, txt], i) => {
    const x = bx + 0.3 + (i % 2) * 3.7, y = by + 0.6 + Math.floor(i / 2) * 1.85;
    box(s, x, y, 3.5, 1.6, K.panel);
    T(s, t, { x: x + 0.25, y: y + 0.2, w: 3.0, h: 0.45, fontSize: 20, bold: true });
    T(s, txt, { x: x + 0.25, y: y + 0.72, w: 3.0, h: 0.8, fontSize: 14, color: K.soft });
  });
  const tx = 9.35, ty = by + 0.6 + 1.85;
  trait(s, bx + 0.3 + 3.7 + 3.5, ty + 0.8, tx, ty + 0.8, K.accent, 1.5, { dashType: 'dash', endArrowType: 'triangle' });
  box(s, tx, ty, W - M - tx, 1.6, K.panel2);
  T(s, 'DÉPÔT SOUS SÉQUESTRE', { x: tx + 0.25, y: ty + 0.15, w: 3.0, h: 0.3, fontSize: 11, bold: true, color: K.accent, charSpacing: 2 });
  T(s, 'Tiers de confiance', { x: tx + 0.25, y: ty + 0.45, w: 3.0, h: 0.4, fontSize: 18, bold: true });
  T(s, "Protège l'État si le prestataire disparaît.", { x: tx + 0.25, y: ty + 0.9, w: 3.0, h: 0.8, fontSize: 14, color: K.soft });
  T(s, 'Écrit dans un document fondateur signé par les parties, opposable à tout prestataire.', { x: tx, y: by + 0.6, w: W - M - tx, h: 1.4, fontSize: 18, bold: true, color: K.soft });
}
function gouvernance(d) {
  const { K, T, box, trait, W, M } = d;
  const s = d.contenu('Gouvernance', 'Le ministère est propriétaire ; le pilotage est partagé', '56 et 57',
    "Le ministère est propriétaire. Le pilotage est partagé entre le renseignement militaire (technique et analytique) et l'état-major (opérationnel). Les unités sont les utilisateurs des cas les plus exigeants.");
  const cx = W / 2, bw = 4.6;
  const noeud = (x, y, h, t, r, txt, fill = K.panel) => {
    box(s, x, y, bw, h, fill);
    T(s, t, { x: x + 0.25, y: y + 0.1, w: bw - 0.5, h: 0.35, fontSize: 16, bold: true });
    T(s, r, { x: x + 0.25, y: y + 0.1, w: bw - 0.5, h: 0.35, fontSize: 12, bold: true, color: K.accent, align: 'right' });
    T(s, txt, { x: x + 0.25, y: y + 0.48, w: bw - 0.5, h: h - 0.55, fontSize: 12, color: K.soft });
  };
  const xl = cx - 0.35 - bw, xr = cx + 0.35;
  noeud(cx - bw / 2, 1.95, 0.95, 'Ministère de la Défense', 'Propriétaire', 'Hébergement souverain, sécurité nationale, gouvernance globale, budget.', K.panel2);
  trait(s, cx, 2.9, cx, 3.05, K.muted, 1.25); trait(s, xl + bw / 2, 3.05, xr + bw / 2, 3.05, K.muted, 1.25);
  trait(s, xl + bw / 2, 3.05, xl + bw / 2, 3.2, K.muted, 1.25); trait(s, xr + bw / 2, 3.05, xr + bw / 2, 3.2, K.muted, 1.25);
  noeud(xl, 3.2, 1.05, 'Renseignement militaire', 'Pilote technique', 'Sécurité, données classifiées, exploitation analytique, validation des alertes.');
  noeud(xr, 3.2, 1.05, 'État-major général', 'Pilote opérationnel', 'Priorités, fonctions analytiques, arbitrage des accès, déploiement.');
  trait(s, xl + bw / 2, 4.25, xl + bw / 2, 4.4, K.muted, 1.25); trait(s, xr + bw / 2, 4.25, xr + bw / 2, 4.4, K.muted, 1.25);
  trait(s, xl + bw / 2, 4.4, xr + bw / 2, 4.4, K.muted, 1.25); trait(s, cx, 4.4, cx, 4.55, K.muted, 1.25);
  noeud(cx - bw / 2, 4.55, 0.95, 'Commandements territoriaux', 'Coordinateurs', "Consolidation inter-unités, déploiement local, retour d'expérience.");
  trait(s, cx, 5.5, cx, 5.7, K.muted, 1.25);
  noeud(cx - bw / 2, 5.7, 0.95, 'Unités opérationnelles', 'Utilisateurs terrain', 'Fonctionnement hors ligne, saisie rapide, synchronisation différée.');
}
/** Diapositive de fin : la suite, en trois temps, et un mot de conclusion. */
function suite(d, { kicker, titre, items, merci = 'Merci. Vos questions.', notes }) {
  const { K, T, box, M, pres } = d;
  const s = pres.addSlide({ masterName: 'SECTION' });
  d.plan.push({ titre, pages: '' });
  T(s, kicker.toUpperCase(), { x: M + 0.2, y: 0.9, w: 10, h: 0.4, fontSize: 14, bold: true, color: K.accent, charSpacing: 3 });
  T(s, titre, { x: M + 0.2, y: 1.35, w: 11.5, h: 1.0, fontSize: 40, bold: true });
  const n = items.length, cw = (d.W - 2 * M - 0.4 - (n - 1) * 0.2) / n;
  items.forEach(([j, t, txt], i) => {
    const x = M + 0.2 + i * (cw + 0.2), y = 3.0;
    box(s, x, y, cw, 2.55, K.panel);
    T(s, j, { x: x + 0.35, y: y + 0.3, w: cw - 0.7, h: 0.35, fontSize: 13, bold: true, color: K.accent, charSpacing: 2 });
    T(s, t, { x: x + 0.35, y: y + 0.7, w: cw - 0.7, h: 0.8, fontSize: 20, bold: true });
    T(s, txt, { x: x + 0.35, y: y + 1.55, w: cw - 0.7, h: 0.9, fontSize: 15, color: K.soft });
  });
  if (merci) T(s, merci, { x: M + 0.2, y: 5.85, w: 11, h: 0.7, fontSize: 28, bold: true });
  if (notes) s.addNotes(notes);
}

// ============================================================================================ J1 cabinet
function programme(d) {
  const { K, T, rond, trait, W, M } = d;
  const s = d.contenu('La semaine', 'Cinq jours pour comprendre, éprouver et décider', '',
    "Présenter le programme proposé ; le cabinet le valide ou l'ajuste. Insister sur le jour 4 : la séance restreinte sur la Phase 0 et la proposition.");
  const J = [['JOUR 1', 'Audience de cadrage', 'Le cabinet ; programme et participants'], ['JOUR 2', 'Présentation plénière', 'Le constat, la vision, la démarche'],
    ['JOUR 3', 'Ateliers métier et technique', 'Les opérations, le renseignement, les systèmes'], ['JOUR 4', 'Séance restreinte', 'La Phase 0 en détail et la proposition'],
    ['JOUR 5', 'Restitution', 'Conclusions, point focal, calendrier']];
  const x0 = M + 1.1, x1 = W - M - 1.1, yl = 2.9, pas = (x1 - x0) / (J.length - 1);
  trait(s, x0, yl, x1, yl, K.line, 2);
  J.forEach(([j, t, txt], i) => {
    const cx = x0 + i * pas, cw = 2.2;
    rond(s, cx - 0.13, yl - 0.13, 0.26, i === 0 ? K.accent : K.core);
    T(s, j, { x: cx - cw / 2, y: yl - 0.75, w: cw, h: 0.35, fontSize: 13, bold: true, color: K.accent, align: 'center', charSpacing: 2 });
    T(s, t, { x: cx - cw / 2, y: yl + 0.35, w: cw, h: 0.8, fontSize: 17, bold: true, align: 'center' });
    T(s, txt, { x: cx - cw / 2, y: yl + 1.15, w: cw, h: 1.0, fontSize: 14, color: K.soft, align: 'center' });
  });
  encadre(d, s, "Ce que nous vous demandons aujourd'hui", 'valider le programme et les participants, et désigner un point focal pour la semaine.', 5.55, 0.95);
}

// ============================================================================================ J3 atelier métier
function brq(d) {
  const { K, T, box, fleche, G, W, M } = d;
  const s = d.contenu('Un logigramme en détail', 'Le BRQ : treize étapes, quatre verrous de gouvernance', '13 et logigramme du BRQ',
    "Pour chaque chapitre, demander à la salle : comment faites-vous aujourd'hui ? Qui déclenche, qui consolide, qui relit, qui valide ? Noter mot pour mot les formulations métier. Les étapes et les verrous sont lus dans le logigramme du corpus.", { vue: '#/flux/brq' });
  const ph = G.nodes.filter(n => n.type === 'Phase' && n.workflow === 'brq').sort((a, b) => a.order - b.order);
  const st = G.nodes.filter(n => n.type === 'Step' && n.workflow === 'brq').sort((a, b) => a.order - b.order);
  const n = ph.length, gap = 0.45, cw = (W - 2 * M - (n - 1) * gap) / n, y0 = 2.55, nh = 0.5, pas = 0.62;
  let prec = null;
  ph.forEach((p, i) => {
    const x = M + i * (cw + gap);
    const titre = p.label.replace(/^Zone \d+ · /, '').replace(/ : étapes? .*$/, '');
    d.T(s, `CHAPITRE ${i + 1}`, { x, y: 1.9, w: cw, h: 0.28, fontSize: 11, bold: true, color: K.accent, charSpacing: 2 });
    d.T(s, titre, { x, y: 2.15, w: cw, h: 0.35, fontSize: 14, bold: true });
    st.filter(e => e.zone === p.id).forEach((e, k) => {
      const y = y0 + 0.15 + k * pas, verrou = e.governance;
      box(s, x, y, cw, nh, verrou ? K.panel2 : K.panel, verrou ? { line: { color: K.gov, width: 1.5 } } : {});
      T(s, e.label.replace(/’/g, "'"), { x: x + 0.15, y, w: cw - 0.3, h: nh, fontSize: 12, bold: verrou, valign: 'middle' });
      if (prec) {
        if (prec.x === x) fleche(s, [[x + cw / 2, prec.y + nh], [x + cw / 2, y]], K.muted, { width: 1.25 });
        else fleche(s, [[prec.x + cw, prec.y + nh / 2], [prec.x + cw + gap / 2, prec.y + nh / 2], [prec.x + cw + gap / 2, y + nh / 2], [x, y + nh / 2]], K.muted, { width: 1.25 });
      }
      prec = { x, y };
    });
  });
  box(s, M, 6.15, 0.35, 0.25, K.panel2, { line: { color: K.gov, width: 1.5 } });
  T(s, 'Verrou de gouvernance ou de sécurité : rien ne passe sans contrôle', { x: M + 0.5, y: 6.1, w: 7, h: 0.35, fontSize: 13, color: K.soft, valign: 'middle' });
  T(s, 'Une hypothèse de travail : à corriger avec vous.', { x: 8.0, y: 6.1, w: W - M - 8.0, h: 0.35, fontSize: 13, italic: true, color: K.muted, align: 'right', valign: 'middle' });
}
function sites(d) {
  const { K, T, rond, trait, box, W, M } = d;
  const s = d.contenu('Diagnostic terrain', 'Des sites contrastés, du mieux équipé au plus contraint', '31',
    "La plateforme doit fonctionner aussi bien dans les centres les mieux équipés que dans les environnements les plus contraints. Le choix des sites appartient au ministère.");
  T(s, 'DES CONTEXTES CONTRASTÉS', { x: M, y: 1.95, w: 6, h: 0.3, fontSize: 12, bold: true, color: K.muted, charSpacing: 2 });
  const x0 = M + 0.6, x1 = W - M - 0.6, ya = 2.85;
  trait(s, x0, ya, x1, ya, K.line, 3, { endArrowType: 'triangle' });
  T(s, 'mieux équipé', { x: M, y: ya + 0.12, w: 2, h: 0.3, fontSize: 11, italic: true, color: K.muted });
  T(s, 'plus contraint', { x: x1 - 1.8, y: ya + 0.12, w: 2, h: 0.3, fontSize: 11, italic: true, color: K.muted, align: 'right' });
  [['Urbain', 'Fort volume, sites mieux équipés, circuits documentaires soutenus.', K.core],
    ['Périurbain', 'Contextes de transition : flux, réseau et logistique plus fragiles.', K.learn],
    ['Rural', 'Cas extrêmes : faible connectivité, électricité limitée, dépendance au papier.', K.alert]].forEach(([t, txt, c], i) => {
    const cx = x0 + 1.2 + i * (x1 - x0 - 2.4) / 2, w = 3.4;
    rond(s, cx - 0.16, ya - 0.16, 0.32, c);
    T(s, t, { x: cx - w / 2, y: ya + 0.45, w, h: 0.4, fontSize: 20, bold: true, align: 'center' });
    T(s, txt, { x: cx - w / 2, y: ya + 0.9, w, h: 0.8, fontSize: 14, color: K.soft, align: 'center' });
  });
  T(s, 'ET LES ÉCHELONS QUI CONSOLIDENT', { x: M, y: 4.85, w: 6, h: 0.3, fontSize: 12, bold: true, color: K.muted, charSpacing: 2 });
  [['Zone militaire', 'Consolidation hiérarchique, validation intermédiaire, synthèse régionale.'], ['Direction centrale', 'Attentes stratégiques, arbitrages, besoins analytiques, logique de décision nationale.']].forEach(([t, txt], i) => {
    const cw = (W - 2 * M - 0.3) / 2, x = M + i * (cw + 0.3);
    box(s, x, 5.25, cw, 1.1, K.panel);
    T(s, t, { x: x + 0.25, y: 5.33, w: cw - 0.5, h: 0.4, fontSize: 17, bold: true });
    T(s, txt, { x: x + 0.25, y: 5.73, w: cw - 0.5, h: 0.5, fontSize: 14, color: K.soft });
  });
}
function documents(d) {
  const { K, T, W, M, pres } = d;
  const s = d.contenu('Diagnostic terrain', 'Les documents que nous étudierons, tels qu\'ils existent', '32',
    "Chaque document collecté est numérisé, annoté et enrichi de métadonnées : lieu, date, institution, type, qualité de l'écriture, complétude, lisibilité.");
  const D = [['Bulletins quotidiens et comptes rendus', 'Officiels ou libres, manuscrits ou imprimés, produits par les unités et postes de terrain.'],
    ["Procès-verbaux, rapports d'incident, notes", 'Plus structurés, fréquents en milieu urbain et dans les dossiers sensibles.'],
    ['Registres et cahiers de consigne', 'Tenus au poste, souvent manuscrits : la vie quotidienne et les événements locaux.'],
    ['Rapports de synthèse', "Ce qui remonte vers les échelons supérieurs pour l'analyse et la décision."]];
  const n = D.length, gap = 0.35, cw = (W - 2 * M - (n - 1) * gap) / n;
  D.forEach(([t, txt], i) => {
    const x = M + i * (cw + gap);
    s.addShape(pres.shapes.SNIP_1_RECTANGLE, { x, y: 2.0, w: cw, h: 2.2, fill: { color: K.panel }, line: { color: K.line, width: 1 } });
    T(s, String(i + 1).padStart(2, '0'), { x: x + 0.25, y: 2.2, w: 1, h: 0.45, fontSize: 20, bold: true, color: K.accent });
    T(s, t, { x: x + 0.25, y: 2.75, w: cw - 0.5, h: 1.2, fontSize: 17, bold: true });
    T(s, txt, { x, y: 4.4, w: cw, h: 1.0, fontSize: 14, color: K.soft });
  });
  d.trait(s, M, 5.65, W - M, 5.65, K.line, 1);
  T(s, [{ text: 'Et aussi  ', options: { bold: true, color: K.accent } }, { text: "bordereaux, fiches de transmission, tableaux de situation, courriers d'alerte : tout ce qui éclaire le flux de l'information.", options: { color: K.soft } }],
    { x: M, y: 5.75, w: W - 2 * M, h: 0.6, fontSize: 15 });
}
function methodes(d) {
  const { K, T, box, trait, W, M } = d;
  const s = d.contenu('Diagnostic terrain', 'Quatre méthodes croisées : le mesurable et le vécu', '33',
    "Les quatre méthodes de la page 33, placées pour la présentation sur deux axes. Les questionnaires disent combien, les entretiens disent pourquoi, l'observation montre comment, la collecte fournit la matière.");
  const gx = M + 1.2, gy = 2.1, cw = 3.85, ch = 1.85, g = 0.12;
  const Q = [[0, 0, 'Enquête quantitative', 'Volumes, délais, erreurs, équipements, conditions de transmission.'],
    [1, 0, 'Collecte documentaire', '2 000 à 5 000 documents authentiques, numérisés, représentatifs.'],
    [0, 1, 'Enquête qualitative', 'Pratiques réelles, contournements, craintes, attentes.'],
    [1, 1, 'Observation directe', "Le parcours réel d'un compte rendu, de sa rédaction à son archivage."]];
  Q.forEach(([c, r, t, txt]) => {
    const x = gx + c * (cw + g), y = gy + r * (ch + g);
    box(s, x, y, cw, ch, (c + r) % 2 ? K.panel2 : K.panel);
    T(s, t, { x: x + 0.3, y: y + 0.25, w: cw - 0.6, h: 0.45, fontSize: 19, bold: true });
    T(s, txt, { x: x + 0.3, y: y + 0.8, w: cw - 0.6, h: 0.9, fontSize: 14, color: K.soft });
  });
  T(s, 'MESURABLE', { x: M, y: gy + ch / 2 - 0.15, w: 1.1, h: 0.3, fontSize: 11, bold: true, color: K.muted, charSpacing: 1 });
  T(s, 'VÉCU', { x: M, y: gy + ch + g + ch / 2 - 0.15, w: 1.1, h: 0.3, fontSize: 11, bold: true, color: K.muted, charSpacing: 1 });
  T(s, 'CE QUE L\'ON DÉCLARE', { x: gx, y: gy + 2 * ch + g + 0.12, w: cw, h: 0.3, fontSize: 11, bold: true, color: K.muted, charSpacing: 1, align: 'center' });
  T(s, 'CE QUE L\'ON OBSERVE', { x: gx + cw + g, y: gy + 2 * ch + g + 0.12, w: cw, h: 0.3, fontSize: 11, bold: true, color: K.muted, charSpacing: 1, align: 'center' });
  const rx = gx + 2 * cw + g + 0.45, rw = W - M - rx;
  trait(s, rx, gy, rx, gy + 2 * ch + g, K.line, 1);
  T(s, 'Les questionnaires disent combien, les entretiens pourquoi, l\'observation comment.', { x: rx + 0.3, y: gy + 0.2, w: rw - 0.3, h: 2.6, fontSize: 18, bold: true, color: K.soft });
}
function parcoursCR(d) {
  const { K, T, rond, trait, fleche, W, M } = d;
  const s = d.contenu('Diagnostic terrain', "Ce que nous viendrons observer : le chemin d'un compte rendu", '34',
    "Ce sont aussi les questions à poser à la salle, maintenant : vos réponses orientent le diagnostic.", { vue: '#/flux/collecte' });
  const ya = 3.1, x0 = M + 0.4, x1 = W - M - 3.4;
  trait(s, x0, ya, x1 + 0.6, ya, K.line, 3, { endArrowType: 'triangle' });
  T(s, 'hiérarchie', { x: x1 + 0.7, y: ya - 0.17, w: 1.6, h: 0.35, fontSize: 14, bold: true, color: K.soft });
  const S = [[x0 + 0.6, 'Naissance du document', 'Quel événement déclenche ? Qui rédige le premier compte rendu ? Format officiel, canevas local ou pratique informelle ?'],
    [x0 + 4.4, 'Validation et transmission', 'Le document est-il recopié, résumé, consolidé à la main ? Que perd-on entre le terrain et la hiérarchie ?']];
  S.forEach(([cx, t, txt]) => {
    rond(s, cx - 0.17, ya - 0.17, 0.34, K.accent);
    T(s, t, { x: cx - 0.4, y: ya + 0.35, w: 3.5, h: 0.4, fontSize: 18, bold: true });
    T(s, txt, { x: cx - 0.4, y: ya + 0.8, w: 3.5, h: 1.3, fontSize: 14, color: K.soft });
  });
  const bx = x0 + 8.0;
  fleche(s, [[bx, ya], [bx, ya + 1.0], [bx + 0.5, ya + 1.0]], K.alert, { width: 1.75, dash: 'dash' });
  rond(s, bx - 0.13, ya - 0.13, 0.26, K.alert);
  T(s, 'Points de blocage', { x: bx + 0.6, y: ya + 0.8, w: 3.2, h: 0.4, fontSize: 18, bold: true, color: K.alert });
  T(s, "Des documents restent-ils au poste ou à l'unité ? Pourquoi : surcharge, moyens, lenteur, sécurité ?", { x: bx + 0.6, y: ya + 1.25, w: 3.2, h: 1.3, fontSize: 14, color: K.soft });
}
function protocole(d) {
  const { K, T, box, chevron, W, M } = d;
  const s = d.contenu('Diagnostic terrain', 'Sur chaque site, sept temps', '37',
    "Le protocole des unités opérationnelles. Il est court et respectueux du service : une demi-journée d'observation, un échange bref, un rapport de site.");
  const E = [['Prise de contact', 'Accord de la hiérarchie, point focal du site.'], ['Atelier de cadrage', 'Objectifs, périmètre, garanties de confidentialité.'],
    ['Questionnaire', 'Volumes, délais, équipements, usages.'], ['Collecte', 'Documents réels, scannés ou photographiés.'],
    ['Observation', "Une demi-journée sur un flux réel."], ['Échange', 'Irritants, contournements, attentes.'], ['Rapport de site', 'Pratiques, contraintes, points de vigilance.']];
  const cw = (W - 2 * M - 0.3) / 2;
  E.forEach(([t, txt], i) => {
    const col = i < 4 ? 0 : 1, row = i < 4 ? i : i - 4, x = M + col * (cw + 0.3), y = 1.95 + row * 1.12;
    box(s, x, y, cw, 0.95, i === E.length - 1 ? K.panel2 : K.panel);
    T(s, String(i + 1), { x: x + 0.25, y, w: 0.6, h: 0.95, fontSize: 28, bold: true, color: K.accent, valign: 'middle' });
    T(s, t, { x: x + 0.95, y, w: 2.2, h: 0.95, fontSize: 18, bold: true, valign: 'middle' });
    T(s, txt, { x: x + 3.2, y, w: cw - 3.4, h: 0.95, fontSize: 15, color: K.soft, valign: 'middle' });
  });
}

// ============================================================================================ J3 atelier technique
function garanties9(d) {
  const { K, T, trait, W, M } = d;
  const s = d.contenu('Validation technique', 'Neuf garanties à prouver, sur trois fronts', '41',
    "Les neuf garanties de la page 41, regroupées pour la présentation en trois fronts. Chaque garantie a son test en Phase 0 : prouver que SENTINEL-DEFENSE est faisable, exploitable sur votre terrain et soutenable dans la durée.");
  const F = [['LE TERRAIN', [['Connectivité limitée', "Hors ligne d'abord, synchronisation différée."], ['Adoption', 'Une interface simple pour des agents non techniques.'], ['Standardisation', 'Un format homogène de comptes rendus, notes et synthèses.']]],
    ['LA SOUVERAINETÉ', [['Indépendance technologique', 'Open source, local, sans API externe critique.'], ['Sécurité des données', 'Chiffrement, accès, compartimentation, traçabilité.'], ['Documents sécurisés', 'Moins de pertes, de falsifications et de dispersion.']]],
    ['LA DURÉE', [['Maîtrise des coûts', 'Un périmètre initial strict, une montée en charge réaliste.'], ['Circulation inter-structures', 'Un partage contrôlé, des unités au niveau central.'], ['Archives accessibles', 'Recherche et réutilisation rapides des historiques.']]]];
  const xl = M, wl = 2.4, x0 = M + 2.6, cw = (W - M - x0 - 0.5) / 3;
  F.forEach(([fam, items], r) => {
    const y = 2.0 + r * 1.5;
    trait(s, xl, y, W - M, y, K.line, 1);
    T(s, fam, { x: xl, y: y + 0.2, w: wl, h: 0.35, fontSize: 13, bold: true, color: K.accent, charSpacing: 2 });
    items.forEach(([t, txt], i) => {
      const x = x0 + i * (cw + 0.25);
      T(s, t, { x, y: y + 0.17, w: cw, h: 0.4, fontSize: 17, bold: true });
      T(s, txt, { x, y: y + 0.6, w: cw, h: 0.75, fontSize: 14, color: K.soft });
    });
  });
}
function validation4(d) {
  const { K, T, box, trait, W, M } = d;
  const s = d.contenu('Validation technique', 'Chaque niveau est éprouvé avant le suivant, jusqu\'au terrain', '42',
    "On ne déploie rien sans l'avoir éprouvé à chaque niveau. Les tests utilisateurs terrain portent sur environ 30 agents pendant 3 semaines.");
  const E = [['Composants', 'Lecture automatique, base de données, interfaces, sécurité : chaque brique éprouvée.'],
    ['Fonctions', 'Lecture des bulletins, extraction, recherche, assistant, tableaux de bord, rapports.'],
    ['Résilience', 'Le système complet sous charge, et le passage du réseau au hors ligne.'],
    ['Utilisateurs', 'Environ 30 agents, 3 semaines, en conditions réelles.']];
  const n = E.length, gap = 0.12, cw = (W - 2 * M - (n - 1) * gap) / n, bas = 6.35;
  E.forEach(([t, txt], i) => {
    const x = M + i * (cw + gap), y = 4.1 - i * 0.68, h = bas - y;
    box(s, x, y, cw, h, i === n - 1 ? K.panel2 : K.panel, i === n - 1 ? { line: { color: K.accent, width: 1.25 } } : {});
    T(s, String(i + 1).padStart(2, '0'), { x: x + 0.25, y: y + 0.2, w: 1, h: 0.5, fontSize: 24, bold: true, color: K.accent });
    T(s, t, { x: x + 0.25, y: y + 0.75, w: cw - 0.5, h: 0.45, fontSize: 19, bold: true });
    T(s, txt, { x: x + 0.25, y: y + 1.25, w: cw - 0.5, h: 1.0, fontSize: 14, color: K.soft });
  });
  T(s, 'DU COMPOSANT AU TERRAIN', { x: M, y: 2.0, w: 5, h: 0.3, fontSize: 12, bold: true, color: K.muted, charSpacing: 2 });
  trait(s, M, 2.45, M + 4.6, 2.45, K.muted, 1.25, { endArrowType: 'triangle' });
}
function reseau(d) {
  const { K, T, trait, W, M, pres } = d;
  const s = d.contenu('Validation technique', 'Trois réalités de réseau et d\'énergie, un même système', '44',
    "Ordres de grandeur retenus comme hypothèses de dimensionnement. Ils seront remplacés par les mesures du diagnostic terrain. En zone rurale, la latence peut dépasser 500 ms.");
  const L = ['Urbain', 'Périurbain', 'Rural'];
  const opt = (titre, couleur, suffixe) => ({
    barDir: 'col', chartColors: [couleur], showTitle: true, title: titre, titleColor: K.text, titleFontSize: 14, titleFontFace: 'Calibri',
    showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: K.text, dataLabelFontSize: 14, dataLabelFontFace: 'Calibri', dataLabelFormatCode: `0"${suffixe}"`,
    catAxisLabelColor: K.soft, catAxisLabelFontSize: 14, catAxisLabelFontFace: 'Calibri', valAxisHidden: true,
    valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, barGapWidthPct: 60, plotArea: { fill: { color: K.bg } },
  });
  s.addChart(pres.charts.BAR, [{ name: 'Électricité', labels: L, values: [20, 14, 8] }], { x: M, y: 1.95, w: 5.8, h: 3.3, ...opt('Électricité disponible, en heures sur 24', K.core, ' h') });
  s.addChart(pres.charts.BAR, [{ name: 'Latence', labels: L, values: [80, 200, 500] }], { x: W - M - 5.8, y: 1.95, w: 5.8, h: 3.3, ...opt('Latence réseau, en millisecondes', K.accent, ' ms') });
  const I = [['Urbain', "Héberger le serveur central dans les meilleures conditions."], ['Périurbain', "Fonctionner avec des solutions d'autonomie énergétique et réseau."], ['Rural', 'Rester stable malgré des conditions critiques.']];
  const cw = (W - 2 * M - 0.6) / 3;
  I.forEach(([t, txt], i) => {
    const x = M + i * (cw + 0.3), y = 5.45;
    trait(s, x, y, x + cw, y, K.line, 1);
    T(s, [{ text: `${t}  `, options: { bold: true, color: K.accent } }, { text: txt, options: { color: K.soft } }], { x, y: y + 0.1, w: cw, h: 0.75, fontSize: 14 });
  });
  T(s, 'Hypothèses de dimensionnement, à remplacer par les mesures du diagnostic terrain.', { x: M, y: 6.5, w: 12, h: 0.3, fontSize: 12, italic: true, color: K.muted });
}
function offline(d) {
  const { K, T, box, fleche, trait, W, M } = d;
  const s = d.contenu('Validation technique', 'Toujours actif, parfois connecté : rien ne se perd', '45',
    "Le principe même de SENTINEL-DEFENSE : le travail continue sans réseau, et rien ne se perd au retour de la connexion.", { vue: '#/flux/offline' });
  const y = 2.75, h = 1.95, w = 3.0;
  const N = [[M, 'SUR LE TERRAIN', 'Sauvegarde locale', 'Tout ce qui est saisi est enregistré aussitôt sur le terminal.'],
    [M + 3.9, 'SUR LE TERMINAL', "File d'attente", 'Les modifications attendent, sans perte, même pendant une longue coupure.'],
    [W - M - w, 'RELAIS OU SIÈGE', 'Synchronisation', "L'envoi part automatiquement dès que le réseau revient."]];
  N.forEach(([x, tag, t, txt], i) => {
    box(s, x, y, w, h, i === 2 ? K.panel2 : K.panel);
    T(s, tag, { x: x + 0.25, y: y + 0.18, w: w - 0.5, h: 0.3, fontSize: 11, bold: true, color: K.accent, charSpacing: 2 });
    T(s, t, { x: x + 0.25, y: y + 0.5, w: w - 0.5, h: 0.45, fontSize: 20, bold: true });
    T(s, txt, { x: x + 0.25, y: y + 1.0, w: w - 0.5, h: 0.7, fontSize: 14, color: K.soft });
  });
  fleche(s, [[M + w, y + h / 2], [M + 3.9, y + h / 2]], K.muted);
  const xa = M + 3.9 + w, xb = W - M - w, ym = y + h / 2;
  trait(s, xa, ym - 0.25, xb, ym - 0.25, K.alert, 1.5, { dashType: 'dash' });
  T(s, 'réseau absent : la file attend', { x: xa, y: ym - 0.62, w: xb - xa, h: 0.3, fontSize: 12, italic: true, color: K.alert, align: 'center' });
  fleche(s, [[xa, ym + 0.25], [xb, ym + 0.25]], K.habil, { width: 1.75 });
  T(s, 'réseau revenu : envoi automatique', { x: xa, y: ym + 0.33, w: xb - xa, h: 0.3, fontSize: 12, italic: true, color: K.habil, align: 'center' });
  trait(s, M, 5.35, W - M, 5.35, K.line, 1);
  T(s, [{ text: 'Reprise maîtrisée  ', options: { bold: true, color: K.accent } }, { text: 'des tentatives espacées vident la file sans saturer le réseau ni corrompre les données.', options: { color: K.soft } }],
    { x: M, y: 5.5, w: W - 2 * M, h: 0.5, fontSize: 17 });
}
function ocr(d) {
  const { K, T, box, W, M, pres } = d;
  const s = d.contenu('Validation technique', 'Lire vos documents : des seuils fixés avant de tester', '46 et 47',
    "Ces seuils sont ceux que la Phase 0 doit vérifier sur un corpus réel de 2 000 à 5 000 documents, dont 200 à 2 000 annotés à la main. Ce sont des objectifs de validation, à démontrer. Score F1 minimal visé par champ ; taux de succès pour les rapports multi-pages.");
  const L = ["Date de l'événement", 'Lieu : zone, axe, secteur', "Type d'événement", 'Unités, effectifs et pertes', 'Rapports multi-pages'];
  s.addChart(pres.charts.BAR, [{ name: 'Seuil', labels: [...L].reverse(), values: [92, 90, 88, 85, 80].reverse() }], {
    x: M, y: 1.9, w: 7.6, h: 4.5, barDir: 'bar', chartColors: [K.accent], valAxisMinVal: 0, valAxisMaxVal: 100, valAxisHidden: true,
    showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: K.text, dataLabelFontSize: 16, dataLabelFontFace: 'Calibri', dataLabelFormatCode: '0" %"',
    catAxisLabelColor: K.soft, catAxisLabelFontSize: 15, catAxisLabelFontFace: 'Calibri', valGridLine: { style: 'none' }, catGridLine: { style: 'none' },
    showLegend: false, barGapWidthPct: 55, plotArea: { fill: { color: K.bg } },
  });
  const x = 8.75, w = W - M - x;
  box(s, x, 1.95, w, 2.45, K.panel2, { line: { color: K.accent, width: 1.25 } });
  T(s, "CRITÈRE D'ACCEPTATION", { x: x + 0.3, y: 2.12, w: w - 0.6, h: 0.3, fontSize: 11, bold: true, color: K.accent, charSpacing: 2 });
  T(s, '< 30 %', { x: x + 0.3, y: 2.45, w: w - 0.6, h: 0.85, fontSize: 48, bold: true });
  T(s, "du temps d'une saisie manuelle : c'est ce que doit coûter la correction humaine.", { x: x + 0.3, y: 3.3, w: w - 0.6, h: 0.9, fontSize: 14, color: K.soft });
  box(s, x, 4.6, w, 1.8, K.panel);
  T(s, 'LE CORPUS DE TEST', { x: x + 0.3, y: 4.77, w: w - 0.6, h: 0.3, fontSize: 11, bold: true, color: K.muted, charSpacing: 2 });
  T(s, '2 000 à 5 000', { x: x + 0.3, y: 5.07, w: w - 0.6, h: 0.5, fontSize: 26, bold: true });
  T(s, 'documents réels, dont 200 à 2 000 annotés à la main.', { x: x + 0.3, y: 5.6, w: w - 0.6, h: 0.7, fontSize: 14, color: K.soft });
  T(s, 'Score minimal visé par champ, à démontrer en Phase 0.', { x: M, y: 6.45, w: 7.5, h: 0.3, fontSize: 12, italic: true, color: K.muted });
}
function rag(d) {
  const { K, T, box, fleche, trait, W, M } = d;
  const s = d.contenu('Validation technique', "L'assistant fonctionne entièrement dans votre infrastructure", '48',
    "L'assistant n'est industrialisé que si la lecture automatique est robuste et si l'architecture reste entièrement souveraine.", { vue: '#/flux/ia' });
  const bx = M, by = 1.95, bw = 9.15, bh = 4.5;
  box(s, bx, by, bw, bh, K.bg, { line: { color: K.accent, width: 1.25, dashType: 'dash' } });
  T(s, 'INFRASTRUCTURE DU MINISTÈRE', { x: bx + 0.3, y: by + 0.15, w: 5, h: 0.3, fontSize: 12, bold: true, color: K.accent, charSpacing: 2 });
  const w = 1.95, h = 1.15, y = 2.65;
  const X = [bx + 0.3, bx + 2.5, bx + 4.7, bx + 6.9];
  [['Vos documents', 'lus et indexés'], ['Index francophone local', 'modèles ouverts'], ['Modèle de langue local', 'exécuté sur place'], ['Réponse sourcée', 'avec ses références']].forEach(([t, txt], i) => {
    box(s, X[i], y, w, h, i === 3 ? K.panel2 : K.panel);
    T(s, t, { x: X[i] + 0.15, y: y + 0.12, w: w - 0.3, h: 0.6, fontSize: 15, bold: true });
    T(s, txt, { x: X[i] + 0.15, y: y + 0.75, w: w - 0.3, h: 0.3, fontSize: 12, color: K.soft });
    if (i < 3) fleche(s, [[X[i] + w, y + h / 2], [X[i + 1], y + h / 2]]);
  });
  const y2 = 4.85;
  [[2, 'Refus de répondre', K.alert, 'sources insuffisantes'], [3, 'Validation humaine', K.habil, 'réponse critique']].forEach(([i, t, c, lab]) => {
    fleche(s, [[X[i] + w / 2, y + h], [X[i] + w / 2, y2]], c);
    T(s, lab, { x: X[i] + w / 2 + 0.08, y: y + h + 0.2, w: 1.9, h: 0.3, fontSize: 11, italic: true, color: c });
    box(s, X[i], y2, w, 0.75, K.panel, { line: { color: c, width: 1.25 } });
    T(s, t, { x: X[i] + 0.15, y: y2, w: w - 0.3, h: 0.75, fontSize: 15, bold: true, valign: 'middle' });
  });
  T(s, "Ni les documents, ni les questions, ni les réponses ne quittent l'infrastructure.", { x: bx + 0.3, y: 4.9, w: 4.2, h: 1.2, fontSize: 15, bold: true, color: K.soft });
  const ox = 10.3;
  box(s, ox, 2.65, W - M - ox, 1.15, K.bg, { line: { color: K.muted, width: 1, dashType: 'dash' } });
  T(s, 'Services en ligne externes', { x: ox + 0.15, y: 2.65, w: W - M - ox - 0.3, h: 1.15, fontSize: 14, color: K.muted, valign: 'middle', align: 'center' });
  trait(s, bx + bw, 3.22, ox, 3.22, K.alert, 1.5);
  T(s, '×', { x: bx + bw + 0.12, y: 2.86, w: 0.45, h: 0.6, fontSize: 30, bold: true, color: K.alert, align: 'center' });
  T(s, 'aucune connexion', { x: ox, y: 3.9, w: W - M - ox, h: 0.3, fontSize: 12, italic: true, color: K.alert, align: 'center' });
}
function tiers(d) {
  const { K, T, box, trait, W, M } = d;
  const s = d.contenu('Validation technique', 'Trois niveaux : chacun continue seul si le lien se rompt', '50',
    "Chaque niveau doit pouvoir continuer seul si le lien avec le niveau supérieur est rompu. Le nombre de relais et de postes est illustratif : il sera fixé par le diagnostic.");
  const lw = 2.75;
  const NIV = [['NIVEAU 1  ·  SIÈGE CENTRAL', 'Base centrale répliquée ; serveur de lecture et d\'IA ; coffre-fort des secrets ; double connectivité.', 2.0],
    ['NIVEAU 2  ·  RELAIS RÉGIONAUX', 'Sauvegarde et cache locaux ; bascule si le siège est indisponible ; autonomie en cas de coupure.', 3.55],
    ['NIVEAU 3  ·  POSTES TERRAIN', 'Fonctions essentielles hors ligne ; cache local robuste ; chaque fenêtre de réseau exploitée.', 5.1]];
  NIV.forEach(([t, txt, y]) => {
    T(s, t, { x: M, y, w: lw, h: 0.3, fontSize: 11, bold: true, color: K.accent, charSpacing: 1 });
    T(s, txt, { x: M, y: y + 0.32, w: lw, h: 1.0, fontSize: 12, color: K.soft });
  });
  const x0 = M + lw + 0.4, x1 = W - M, cx = (x0 + x1) / 2;
  const sw = 3.0;
  box(s, cx - sw / 2, 2.0, sw, 0.9, K.panel2, { line: { color: K.accent, width: 1.25 } });
  T(s, 'Siège central', { x: cx - sw / 2, y: 2.0, w: sw, h: 0.9, fontSize: 18, bold: true, align: 'center', valign: 'middle' });
  const rw = 2.3, R = [x0 + 0.2, cx - rw / 2, x1 - rw - 0.2];
  R.forEach((rx, i) => {
    trait(s, cx, 2.9, rx + rw / 2, 3.55, K.core, 1.5);
    box(s, rx, 3.55, rw, 0.8, K.panel);
    T(s, 'Relais régional', { x: rx, y: 3.55, w: rw, h: 0.8, fontSize: 15, bold: true, align: 'center', valign: 'middle' });
    [rx + 0.05, rx + rw - 1.05].forEach((px) => {
      trait(s, rx + rw / 2, 4.35, px + 0.5, 5.1, K.muted, 1.25, { dashType: 'dash' });
      box(s, px, 5.1, 1.0, 0.6, K.panel);
      T(s, 'Poste', { x: px, y: 5.1, w: 1.0, h: 0.6, fontSize: 12, align: 'center', valign: 'middle', color: K.soft });
    });
  });
  T(s, 'réplication', { x: cx + 1.0, y: 3.12, w: 1.6, h: 0.3, fontSize: 11, italic: true, color: K.core });
  T(s, 'synchronisation quotidienne', { x: x0, y: 5.85, w: x1 - x0, h: 0.3, fontSize: 11, italic: true, color: K.muted, align: 'center' });
}
function pra(d) {
  const { K, T, box, fleche, trait, W, M } = d;
  const s = d.contenu('Validation technique', 'Aucun sinistre unique ne détruit tout, et la reprise est testée', '52',
    "La perte de données admissible et la fréquence des sauvegardes relèvent de la doctrine de continuité du ministère : la Phase 0 en teste la faisabilité, elle ne les fixe pas.", { vue: '#/flux/continuite' });
  T(s, 'RÈGLE 3-2-1', { x: M, y: 1.95, w: 5, h: 0.3, fontSize: 12, bold: true, color: K.accent, charSpacing: 2 });
  box(s, M, 2.35, 4.4, 3.0, K.bg, { line: { color: K.line, width: 1.25, dashType: 'dash' } });
  T(s, 'Site principal', { x: M + 0.2, y: 2.45, w: 3, h: 0.3, fontSize: 12, bold: true, color: K.muted });
  [['Copie 1', 'support A'], ['Copie 2', 'support B']].forEach(([t, txt], i) => {
    const x = M + 0.25 + i * 2.05;
    box(s, x, 3.0, 1.85, 1.9, K.panel);
    T(s, t, { x, y: 3.35, w: 1.85, h: 0.45, fontSize: 18, bold: true, align: 'center' });
    T(s, txt, { x, y: 3.85, w: 1.85, h: 0.35, fontSize: 13, color: K.soft, align: 'center' });
  });
  const dx = M + 5.5;
  box(s, dx, 2.35, 2.4, 3.0, K.bg, { line: { color: K.line, width: 1.25, dashType: 'dash' } });
  T(s, 'Site distant', { x: dx + 0.2, y: 2.45, w: 2, h: 0.3, fontSize: 12, bold: true, color: K.muted });
  box(s, dx + 0.27, 3.0, 1.85, 1.9, K.panel2);
  T(s, 'Copie 3', { x: dx + 0.27, y: 3.35, w: 1.85, h: 0.45, fontSize: 18, bold: true, align: 'center' });
  T(s, 'instantanés répliqués', { x: dx + 0.27, y: 3.85, w: 1.85, h: 0.6, fontSize: 13, color: K.soft, align: 'center' });
  fleche(s, [[M + 4.4, 3.95], [dx, 3.95]], K.core);
  T(s, 'réplication', { x: M + 4.4, y: 3.6, w: 1.1, h: 0.3, fontSize: 11, italic: true, color: K.core, align: 'center' });
  T(s, '3 copies, sur 2 supports, dont 1 sur un site distant.', { x: M, y: 5.5, w: 7.9, h: 0.4, fontSize: 15, color: K.soft });
  const cx = 9.2, cw = W - M - cx;
  T(s, 'LE RYTHME', { x: cx, y: 1.95, w: cw, h: 0.3, fontSize: 12, bold: true, color: K.accent, charSpacing: 2 });
  [['Chaque jour', 'Sauvegarde incrémentale.'], ['Chaque mois', 'Sauvegarde complète.'], ['Chaque trimestre', "Sinistre simulé : restauration, intégrité et temps de reprise mesurés."]].forEach(([t, txt], i) => {
    const y = 2.4 + i * 1.05;
    trait(s, cx, y, cx + cw, y, K.line, 1);
    T(s, t, { x: cx, y: y + 0.1, w: cw, h: 0.35, fontSize: 17, bold: true });
    T(s, txt, { x: cx, y: y + 0.45, w: cw, h: 0.55, fontSize: 13, color: K.soft });
  });
  d.box(s, M, 6.05, W - 2 * M, 0.6, K.panel2);
  T(s, [{ text: 'Doctrine  ', options: { bold: true, color: K.accent } }, { text: 'la perte de données admissible et le délai de reprise sont fixés par le ministère.', options: { color: K.text } }],
    { x: M + 0.3, y: 6.05, w: W - 2 * M - 0.6, h: 0.6, fontSize: 15, valign: 'middle' });
}
function securite(d) {
  const { K, T, box, trait, W, M } = d;
  const s = d.contenu('Validation technique', 'Trois protections emboîtées autour des données classifiées', '53',
    "Mécanismes à valider avant tout développement à grande échelle. Les exigences cryptographiques nationales et la doctrine de sécurité relèvent de l'autorité compétente. Cadre légal congolais à connaître (textes_nationaux.js, CADRE_DEFENSE) : " + require('./textes_nationaux').CADRE_DEFENSE.join(' '), { vue: '#/capacite/CS09' });
  const C = [['Audit et traçabilité', K.learn], ['Identités et accès', K.core], ['Chiffrement', K.accent]];
  const x = M, y = 1.95, w = 6.6, h = 4.6;
  C.forEach(([t, c], i) => {
    const e = i * 0.55;
    box(s, x + e, y + e, w - 2 * e, h - 2 * e, i === 0 ? K.bg : (i === 1 ? K.panel : K.panel2), { line: { color: c, width: 1.5 } });
    T(s, t, { x: x + e + 0.2, y: y + e + 0.08, w: 3.5, h: 0.4, fontSize: 13, bold: true, color: c });
  });
  const e = 3 * 0.55;
  box(s, x + e, y + e, w - 2 * e, h - 2 * e, K.line);
  T(s, 'Données classifiées', { x: x + e, y: y + e, w: w - 2 * e, h: h - 2 * e, fontSize: 20, bold: true, align: 'center', valign: 'middle' });
  const L = [['Audit et traçabilité', K.learn, ["Journal d'événements non modifiable, même par un administrateur", 'Chaque action attribuée à son auteur', 'Détection des usages anormaux']],
    ['Identités et accès', K.core, ['Authentification forte, multi-facteurs pour les accès sensibles', 'Rôles propres à la chaîne de défense', 'Aucune requête ne contourne le contrôle']],
    ['Chiffrement', K.accent, ['Au repos : bases, fichiers, caches locaux', 'En transit : toutes les connexions', 'Secrets centralisés, rotation automatique']]];
  const rx = 7.65, rw = W - M - rx;
  L.forEach(([t, c, items], i) => {
    const yy = 1.95 + i * 1.55;
    trait(s, rx, yy, rx + rw, yy, K.line, 1);
    T(s, t, { x: rx, y: yy + 0.08, w: rw, h: 0.35, fontSize: 16, bold: true, color: c });
    T(s, items.map((x2, k) => ({ text: x2, options: { bullet: { indent: 12 }, ...(k < items.length - 1 ? { breakLine: true } : {}) } })), { x: rx, y: yy + 0.45, w: rw, h: 1.05, fontSize: 12, color: K.soft });
  });
}
function support(d) {
  const { K, T, box, fleche, W, M } = d;
  const s = d.contenu('Validation technique', "Un incident remonte d'un niveau seulement s'il le faut", '54',
    "Les délais sont des objectifs dont la Phase 0 teste la faisabilité. Dix champions régionaux sont formés pour former à leur tour.", { vue: '#/flux/incident' });
  const w = 2.4, y = 2.6, h = 2.6, gap = (W - 2 * M - 4 * w) / 3;
  const N = [['', 'Incident signalé', 'Un utilisateur, un poste, un relais.', K.panel],
    ['NIVEAU 1  ·  LOCAL', 'Moins de 2 heures', 'Au relais régional : canaux légers, base de connaissances hors ligne.', K.panel],
    ['NIVEAU 2  ·  CENTRE', 'Moins de 4 heures', 'Accès distant sécurisé ; expertise système, données, sécurité, IA.', K.panel],
    ['NIVEAU 3  ·  EXPERTS', 'Escalade', 'Incidents critiques de disponibilité ou de sécurité.', K.panel2]];
  const lab = ['', 'pris en charge', 'non résolu', 'incident critique'];
  N.forEach(([tag, t, txt, f], i) => {
    const x = M + i * (w + gap);
    box(s, x, y, w, h, f, i === 0 ? { line: { color: K.muted, width: 1, dashType: 'dash' } } : {});
    if (tag) T(s, tag, { x: x + 0.2, y: y + 0.2, w: w - 0.4, h: 0.3, fontSize: 11, bold: true, color: K.accent, charSpacing: 1 });
    T(s, t, { x: x + 0.2, y: y + 0.55, w: w - 0.4, h: 0.85, fontSize: i ? 22 : 18, bold: true });
    T(s, txt, { x: x + 0.2, y: y + 1.4, w: w - 0.4, h: 0.9, fontSize: 13, color: K.soft });
    if (i) {
      fleche(s, [[x - gap, y + h / 2], [x, y + h / 2]], K.muted);
      T(s, lab[i], { x: x - gap, y: y + h / 2 - 0.4, w: gap, h: 0.3, fontSize: 10, italic: true, color: K.muted, align: 'center' });
    }
  });
  T(s, [{ text: 'Dix champions régionaux  ', options: { bold: true, color: K.accent } }, { text: 'formés pour former à leur tour.', options: { color: K.soft } }], { x: M, y: 5.75, w: 10, h: 0.5, fontSize: 18 });
}
function goNoGo(d) {
  const { K, T, box, trait, fleche, rond, W, M, pres } = d;
  const s = d.contenu('Validation technique', "L'industrialisation se décide sur des preuves", '55',
    "Avant tout développement, chaque critère est vérifié et documenté par un livrable. Sans preuve, la décision d'industrialiser n'est pas prise.", { vue: '#/phase0' });
  const C = [['Infrastructure', 'Hors ligne démontré, reprise après sinistre, tests réseau et énergie.'], ['Lecture automatique', 'Seuils atteints ; correction humaine sous 30 % du temps de saisie.'],
    ['Assistant', 'Scénarios faisables, réponses inventées maîtrisées, validation humaine.'], ['Sécurité et exploitation', 'Accès, chiffrement, secrets, audit ; support et formation prêts.']];
  const lw = 5.6, dx = 7.6, dy = 3.85;
  C.forEach(([t, txt], i) => {
    const y = 2.0 + i * 0.95;
    rond(s, M, y + 0.2, 0.28, K.panel2);
    T(s, '✓', { x: M, y: y + 0.17, w: 0.28, h: 0.32, fontSize: 13, bold: true, color: K.habil, align: 'center' });
    T(s, t, { x: M + 0.45, y: y + 0.05, w: lw - 0.5, h: 0.35, fontSize: 16, bold: true });
    T(s, txt, { x: M + 0.45, y: y + 0.42, w: lw - 0.5, h: 0.45, fontSize: 13, color: K.soft });
    fleche(s, [[M + lw, y + 0.35], [dx - 0.5, y + 0.35], [dx - 0.5, dy], [dx - 0.05, dy]], K.line, { width: 1.25 });
  });
  s.addShape(pres.shapes.DIAMOND, { x: dx, y: dy - 0.75, w: 1.5, h: 1.5, fill: { color: K.panel2 }, line: { color: K.accent, width: 1.5 } });
  T(s, 'Décision', { x: dx, y: dy - 0.75, w: 1.5, h: 1.5, fontSize: 14, bold: true, align: 'center', valign: 'middle' });
  const bx = 10.05, bw = W - M - bx;
  fleche(s, [[dx + 0.75, dy - 0.75], [dx + 0.75, 2.55], [bx, 2.55]], K.habil, { width: 1.75 });
  box(s, bx, 2.0, bw, 1.1, K.panel, { line: { color: K.habil, width: 1.25 } });
  T(s, [{ text: 'Go\n', options: { bold: true, color: K.habil, fontSize: 18 } }, { text: 'Industrialisation : Phase 1', options: { color: K.text, fontSize: 14 } }], { x: bx + 0.2, y: 2.0, w: bw - 0.4, h: 1.1, valign: 'middle' });
  fleche(s, [[dx + 0.75, dy + 0.75], [dx + 0.75, 5.15], [bx, 5.15]], K.alert, { width: 1.75 });
  box(s, bx, 4.6, bw, 1.1, K.panel, { line: { color: K.alert, width: 1.25 } });
  T(s, [{ text: 'No-Go\n', options: { bold: true, color: K.alert, fontSize: 18 } }, { text: "Pas d'industrialisation en l'état", options: { color: K.text, fontSize: 14 } }], { x: bx + 0.2, y: 4.6, w: bw - 0.4, h: 1.1, valign: 'middle' });
  trait(s, M, 6.05, W - M, 6.05, K.line, 1);
  T(s, [{ text: 'Cinq livrables obligatoires  ', options: { bold: true, color: K.accent } }, { text: "validation de l'infrastructure, performance de la lecture, faisabilité de l'assistant, validation sécurité, procédures d'exploitation.", options: { color: K.soft } }],
    { x: M, y: 6.12, w: W - 2 * M, h: 0.6, fontSize: 13 });
}
// ============================================================================================ J4 séance restreinte
function pourquoiP0(d) {
  const { K, T, trait, W, M } = d;
  const s = d.contenu('Phase 0', 'Avant tout engagement national, acheter la preuve', '22',
    "La Phase 0 achète, avant tout engagement national, la connaissance du terrain, les preuves techniques, les compétences et la réduction de risque.");
  T(s, 'La Phase 0 achète la connaissance du terrain, les preuves techniques, les compétences et la réduction de risque.', { x: M, y: 2.2, w: 5.4, h: 3.2, fontSize: 28, bold: true, color: K.soft });
  const x = 6.75, w = W - M - x;
  [['Éviter les échecs coûteux', "Adapter la technologie au terrain au lieu de l'importer : une lecture qui ne lit pas vos registres, une interface inutilisable hors ligne échouent."],
    ['Prouver sur données réelles', 'Écritures variables, abréviations locales, connectivité limitée : seule une validation sur vos documents répond.'],
    ["Garantir l'adoption", "Formats, flux, niveaux d'accès validés avec chaque institution ; l'adhésion des utilisateurs à tous les niveaux."]].forEach(([t, txt], i) => {
    const y = 2.05 + i * 1.45;
    trait(s, x, y, x + w, y, K.line, 1);
    T(s, String(i + 1), { x, y: y + 0.12, w: 0.5, h: 0.5, fontSize: 22, bold: true, color: K.accent });
    T(s, t, { x: x + 0.55, y: y + 0.15, w: w - 0.55, h: 0.4, fontSize: 18, bold: true });
    T(s, txt, { x: x + 0.55, y: y + 0.58, w: w - 0.55, h: 0.8, fontSize: 13, color: K.soft });
  });
}
function chiffresP0(d) {
  const { K, T, box, trait, W, M } = d;
  const s = d.contenu(d.restreint ? 'Phase 0  ·  Restreint' : 'Phase 0', 'Douze mois, une enveloppe maximale de 3,5 Md FCFA', '22 et 25',
    "Enveloppe maximale : la réserve n'est mobilisée que risque par risque, sur autorisation. Le budget est libéré par jalons, contre des livrables vérifiables.");
  T(s, '3,5 Md FCFA', { x: M, y: 1.95, w: 7, h: 1.2, fontSize: 66, bold: true, color: K.accent });
  T(s, 'environ 5,3 M€  ·  12 mois  ·  enveloppe maximale', { x: M, y: 3.1, w: 8, h: 0.4, fontSize: 18, color: K.soft });
  const x0 = M, L = W - 2 * M, y = 3.85, h = 0.75, base = L * 2.9 / 3.5;
  box(s, x0, y, base - 0.04, h, K.core);
  box(s, x0 + base, y, L - base, h, K.bg, { line: { color: K.accent, width: 1.5, dashType: 'dash' } });
  T(s, [{ text: '2,9 Md  ', options: { bold: true, color: K.bg } }, { text: 'budget de base, libéré par jalons', options: { color: K.bg } }], { x: x0 + 0.25, y, w: base - 0.5, h, fontSize: 18, valign: 'middle' });
  T(s, [{ text: '0,6 Md\n', options: { bold: true, color: K.accent } }, { text: 'réserve, sur autorisation', options: { color: K.soft, fontSize: 12 } }], { x: x0 + base + 0.1, y, w: L - base - 0.2, h, fontSize: 16, valign: 'middle', align: 'center' });
  trait(s, M, 5.0, W - M, 5.0, K.line, 1);
  T(s, [{ text: 'Contractualisée contre des résultats  ', options: { bold: true, color: K.accent } }, { text: 'quatorze familles de livrables vérifiables conditionnent la libération du budget à chaque jalon.', options: { color: K.soft } }], { x: M, y: 5.1, w: W - 2 * M, h: 0.55, fontSize: 15 });
  trait(s, M, 5.75, W - M, 5.75, K.line, 1);
  T(s, [{ text: 'Hors enveloppe  ', options: { bold: true, color: K.accent } }, { text: "l'étape préalable, le cadre d'architecture de capacités : prestation d'HIDIYA, 65 M FCFA HT, facturée séparément.", options: { color: K.soft } }], { x: M, y: 5.85, w: W - 2 * M, h: 0.55, fontSize: 15 });
}
function resultats(d) {
  const { K, T, trait, W, M, pres } = d;
  const s = d.contenu(d.restreint ? 'Phase 0  ·  Restreint' : 'Phase 0', 'Quatre résultats financés', '26',
    "Les 3,5 Md financent quatre résultats. En lecture d'ensemble : les compétences, le laboratoire et la chaîne de fabrication, les travaux opérationnels, et la réserve.");
  const R = [['Comprendre', "Le ministère, ses données, son système d'information et son terrain, décrits tels qu'ils sont."], ['Prouver', 'Laboratoire souverain, prototypes, mode déconnecté, analytique, sur vos données réelles.'],
    ['Sécuriser et transférer', 'Sécurité éprouvée par des tiers, chaîne souveraine, compétences reprises par vos équipes.'], ["Préparer l'industrialisation", 'Architecture, dimensionnement, trajectoire, équipes et budget de la Phase 1.']];
  const w = 6.3;
  R.forEach(([t, txt], i) => {
    const y = 2.0 + i * 1.12;
    trait(s, M, y, M + w, y, K.line, 1);
    T(s, String(i + 1).padStart(2, '0'), { x: M, y: y + 0.12, w: 0.6, h: 0.45, fontSize: 20, bold: true, color: K.accent });
    T(s, t, { x: M + 0.7, y: y + 0.1, w: w - 0.7, h: 0.4, fontSize: 18, bold: true });
    T(s, txt, { x: M + 0.7, y: y + 0.5, w: w - 0.7, h: 0.55, fontSize: 13, color: K.soft });
  });
  const lab = ['Compétences', 'Laboratoire et chaîne de fabrication', 'Travaux opérationnels', 'Réserve contrôlée'];
  s.addChart(pres.charts.DOUGHNUT, [{ name: 'Md FCFA', labels: lab, values: [1.5, 0.6, 0.8, 0.6] }], {
    x: 7.3, y: 1.85, w: W - M - 7.3, h: 4.75, holeSize: 58, chartColors: [K.accent, K.core, K.habil, K.line],
    showValue: true, showPercent: false, showLabel: false, dataLabelColor: K.text, dataLabelFontSize: 13, dataLabelFontFace: 'Calibri', dataLabelFormatCode: '0.0" Md"',
    showLegend: true, legendPos: 'b', legendColor: K.soft, legendFontSize: 12, legendFontFace: 'Calibri', dataBorder: { pt: 1.5, color: K.bg },
  });
  T(s, 'Lecture d\'ensemble, en milliards de FCFA.', { x: 7.3, y: 6.55, w: W - M - 7.3, h: 0.3, fontSize: 11, color: K.muted, align: 'center' });
}
function postes(d) {
  const { K, T, W, M, pres } = d;
  const s = d.contenu(d.restreint ? 'Phase 0  ·  Restreint' : 'Phase 0', 'Où vont les 3,5 Md FCFA', '25',
    "Les ressources humaines pèsent 42,9 % : la Phase 0 est d'abord un travail d'experts. La réserve, 17,1 %, n'est mobilisée que sur autorisation.");
  const P = [['Ressources humaines et expertises', 1500], ['Réserve contrôlée', 600], ['Infrastructure expérimentale souveraine', 350], ['Software & AI Factory', 250],
    ['Équipements et terminaux', 220], ['Terrain et logistique', 200], ['Cybersécurité et audits', 130], ['Réseau et énergie', 100], ['UAT, formation et transfert', 100], ['Logiciels et services', 50]];
  s.addChart(pres.charts.BAR, [{ name: 'M FCFA', labels: P.map(p => p[0]).reverse(), values: P.map(p => p[1]).reverse() }], {
    x: M, y: 1.85, w: W - 2 * M, h: 4.85, barDir: 'bar', chartColors: [K.accent],
    showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: K.text, dataLabelFontSize: 13, dataLabelFontFace: 'Calibri',
    catAxisLabelColor: K.soft, catAxisLabelFontSize: 14, catAxisLabelFontFace: 'Calibri', valAxisHidden: true,
    valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, barGapWidthPct: 45,
    catAxisLineShow: false, plotArea: { fill: { color: K.bg } },
  });
  T(s, 'En millions de FCFA ; total 3 500, dont 2 900 de base et 600 de réserve contrôlée.', { x: M, y: 6.65, w: 9, h: 0.3, fontSize: 12, color: K.muted });
}

function rh(d) {
  const { K, T, box, W, M } = d;
  const s = d.contenu(d.restreint ? 'Phase 0  ·  Restreint' : 'Phase 0', 'Les compétences : 1,5 Md FCFA', '27',
    "Ventilation de travail ; le plan d'équipe définitif viendra ensuite, et les profils de direction ne sont pas tous mobilisés à temps plein. Compétences locales, diaspora congolaise et experts internationaux ciblés, avec transfert.");
  const R = [['Direction et architecture', 240], ['IA, RAG et agents', 300], ['Données, connaissance, analytique', 210], ['Plateforme logicielle', 220],
    ['Cyber, infrastructure, réseau', 200], ['Métier, UX, pilotage, changement', 180], ['Expertise ponctuelle', 150]];
  const max = 300, x0 = M + 4.4, lw = W - M - x0 - 1.0;
  R.forEach(([t, v], i) => {
    const y = 1.95 + i * 0.66;
    T(s, t, { x: M, y, w: 4.2, h: 0.5, fontSize: 16, bold: true, valign: 'middle' });
    box(s, x0, y + 0.08, lw * v / max, 0.34, K.accent);
    T(s, `${v}`, { x: x0 + lw * v / max + 0.15, y, w: 0.9, h: 0.5, fontSize: 16, bold: true, color: K.text, valign: 'middle' });
  });
  T(s, 'En millions de FCFA.', { x: M, y: 6.65, w: 6, h: 0.3, fontSize: 12, color: K.muted });
}

function reserve(d) {
  const { K, T, box, chevron, W, M } = d;
  const s = d.contenu(d.restreint ? 'Phase 0  ·  Restreint' : 'Phase 0', 'La réserve contrôlée : 600 M FCFA, sur autorisation', '28',
    "Avant la Phase 0, l'état des datacenters, de l'énergie, du réseau, des archives et des volumes n'est pas connu. La réserve couvre ces risques, un par un, sur autorisation.");
  const C = ['Risque matérialisé', 'Justification', 'Estimation', 'Autorisation', 'Décaissement'];
  const cw = (W - 2 * M - 4 * 0.5) / 5;
  C.forEach((t, i) => {
    const x = M + i * (cw + 0.5);
    box(s, x, 1.95, cw, 0.9, i === 3 ? K.panel2 : K.panel);
    T(s, t, { x, y: 1.95, w: cw, h: 0.9, fontSize: 16, bold: true, align: 'center', valign: 'middle', color: i === 3 ? K.accent : K.text });
    if (i < 4) chevron(s, x + cw + 0.16, 2.27, K.muted, 0.18);
  });
  const R = [['Infrastructure et énergie', 120], ['Importation et délais', 100], ['Expertise rare', 90], ['Exigences cyber', 70], ['Données et numérisation', 50],
    ['Terrain et sites', 40], ['Matériel et pièces', 40], ['Planning', 40], ['Autres risques autorisés', 50]];
  R.forEach(([t, v], i) => {
    const col = Math.floor(i / 5), row = i % 5, x = M + col * 3.6, y = 3.2 + row * 0.55;
    T(s, t, { x, y, w: 2.6, h: 0.45, fontSize: 14, color: K.soft, valign: 'middle' });
    T(s, String(v), { x: x + 2.6, y, w: 0.7, h: 0.45, fontSize: 14, bold: true, align: 'right', valign: 'middle' });
  });
  box(s, 8.2, 3.15, W - M - 8.2, 2.8, K.panel);
  T(s, 'CE QUE LES 3,5 MD NE FINANCENT PAS', { x: 8.45, y: 3.35, w: W - M - 8.7, h: 0.3, fontSize: 12, bold: true, color: K.accent, charSpacing: 1 });
  T(s, 'Le déploiement national, les datacenters définitifs, l\'équipement de toutes les unités, la numérisation de toutes les archives, le SOC national, le fonctionnement 24 heures sur 24 : ils relèvent des phases suivantes.', { x: 8.45, y: 3.75, w: W - M - 8.7, h: 2.1, fontSize: 14, color: K.soft });
  T(s, 'Risques couverts, en millions de FCFA.', { x: M, y: 6.0, w: 6, h: 0.3, fontSize: 12, color: K.muted });
}

function gantt(d) {
  const { K, T, box, rond, trait, G, W, M } = d;
  const s = d.contenu('Phase 0', 'Neuf composantes sur douze mois', '23',
    "Les composantes se chevauchent ; le calendrier est indicatif. Les losanges marquent les jalons, qui libèrent le budget par étape.", { vue: '#/phase0' });
  const ws = G.nodes.filter(n => n.type === 'Workstream').sort((a, b) => a.order - b.order);
  const gates = G.nodes.filter(n => n.type === 'Gate').sort((a, b) => a.order - b.order);
  const xl = M + 4.6, x1 = W - M, mw = (x1 - xl) / 12, y0 = 2.15, rh2 = 0.47;
  for (let m = 1; m <= 12; m++) T(s, `M${m}`, { x: xl + (m - 1) * mw, y: 1.75, w: mw, h: 0.3, fontSize: 11, color: K.muted, align: 'center' });
  ws.forEach((w, i) => {
    const y = y0 + i * rh2;
    T(s, w.label, { x: M, y, w: 4.5, h: rh2 - 0.06, fontSize: 13, valign: 'middle' });
    box(s, xl + (w.debut - 1) * mw + 0.03, y + 0.07, (w.fin - w.debut + 1) * mw - 0.06, rh2 - 0.2, K.core);
  });
  const yb = y0 + ws.length * rh2 + 0.05;
  trait(s, xl, yb, x1, yb, K.line, 1);
  gates.forEach((g, i) => {
    const cx = xl + (g.mois - 0.5) * mw;
    s.addShape(d.pres.shapes.DIAMOND, { x: cx - 0.13, y: yb + 0.08, w: 0.26, h: 0.26, fill: { color: K.accent }, line: { color: K.accent, width: 0 } });
    T(s, `J${i}`, { x: cx - 0.3, y: yb + 0.35, w: 0.6, h: 0.3, fontSize: 11, bold: true, color: K.accent, align: 'center' });
  });
}

function livrables(d) {
  const { K, T, box, G, W, M } = d;
  const s = d.contenu('Phase 0', 'Quatorze familles de livrables, chacune exigée par un jalon', '24',
    "Le budget est contractualisé contre ces résultats. Le jalon qui exige chaque livrable est lu dans le corpus.", { vue: '#/phase0' });
  const L = G.nodes.filter(n => n.type === 'Deliverable').sort((a, b) => a.order - b.order);
  const gates = G.nodes.filter(n => n.type === 'Gate').sort((a, b) => a.order - b.order);
  const jalonDe = (l) => {
    const prod = G.edges.filter(e => e.type === 'PRODUCES' && e.to === l.id).map(e => e.from);
    const g = gates.find(gt => G.edges.some(e => e.type === 'REQUIRES' && e.from === gt.id && (e.to === l.id || prod.includes(e.to))));
    return g ? `J${gates.indexOf(g)}` : '';
  };
  const cols = 2, cw = (W - 2 * M - 0.3) / cols, rows = Math.ceil(L.length / cols);
  L.forEach((l, i) => {
    const col = Math.floor(i / rows), row = i % rows, x = M + col * (cw + 0.3), y = 1.9 + row * 0.66;
    box(s, x, y, cw, 0.56, K.panel);
    T(s, String(l.order), { x: x + 0.2, y, w: 0.5, h: 0.56, fontSize: 15, bold: true, color: K.accent, valign: 'middle' });
    T(s, l.label, { x: x + 0.75, y, w: cw - 1.75, h: 0.56, fontSize: 15, valign: 'middle' });
    const j = jalonDe(l);
    if (j) {
      box(s, x + cw - 0.85, y + 0.12, 0.65, 0.32, K.panel2, { line: { color: K.accent, width: 1 } });
      T(s, j, { x: x + cw - 0.85, y: y + 0.12, w: 0.65, h: 0.32, fontSize: 11, bold: true, color: K.accent, align: 'center', valign: 'middle' });
    }
  });
}
function comites(d) {
  const { K, T, box, W, M } = d;
  const s = d.contenu('Gouvernance', 'Deux comités pour piloter', '58 et 59',
    "La composition est celle que nous proposons ; elle appartient au ministère. Le comité technique traduit les orientations du comité de pilotage en décisions techniques traçables.");
  const C = [['COMITÉ DE PILOTAGE', 'Orientations et arbitrages', ['Ministre ou Secrétaire général', "Chef d'État-major ou représentant", 'Renseignement militaire, Gendarmerie, commandements territoriaux'],
    'Valide vision, périmètre et calendrier ; débloque les obstacles ; approuve hébergement et budget de la Phase 1.'],
  ['COMITÉ TECHNIQUE', 'Qualité d\'exécution', ['DSI du ministère', 'Responsables informatiques des structures', 'Responsables métier, données et développement'],
    'Valide formats, flux et interfaces ; fixe les standards de sécurité ; planifie formation et déploiement.']];
  C.forEach(([k, t, comp, mandat], i) => {
    const cw = 5.95, x = M + i * (cw + 0.2), y = 1.95;
    box(s, x, y, cw, 4.4, i === 0 ? K.panel2 : K.panel);
    T(s, k, { x: x + 0.35, y: y + 0.3, w: cw - 0.7, h: 0.35, fontSize: 13, bold: true, color: K.accent, charSpacing: 2 });
    T(s, t, { x: x + 0.35, y: y + 0.7, w: cw - 0.7, h: 0.6, fontSize: 22, bold: true });
    T(s, comp.map(x2 => ({ text: x2, options: { bullet: { indent: 14 }, breakLine: true } })), { x: x + 0.35, y: y + 1.4, w: cw - 0.7, h: 1.6, fontSize: 15, color: K.soft, paraSpaceAfter: 4 });
    T(s, mandat, { x: x + 0.35, y: y + 3.1, w: cw - 0.7, h: 1.15, fontSize: 15, bold: true });
  });
}

function decisionsFin(d) {
  const { K, T, box, trait, W, M } = d;
  const s = d.contenu('Fin de Phase 0', 'Quatre décisions à formaliser, sur les résultats mesurés', '63',
    "Ces décisions se prennent sur les résultats de la Phase 0, à l'atelier interinstitutionnel final.", { vue: '#/registre' });
  [['Périmètre de la Phase 1', "Composantes et zones pilotes ; calendrier fixé à l'issue de la Phase 0."], ['Fiches opérationnelles', 'Un format standard approuvé par toutes les composantes ; des taxonomies communes.'],
    ['Hébergement', 'Datacenter national certifié ; sauvegarde et reprise validées et testées.'], ['Gouvernance de la Phase 1', 'Comités confirmés, responsable nommé, budget approuvé et engagé.']].forEach(([t, txt], i) => {
    const y = 2.05 + i * 1.08;
    trait(s, M, y, W - M, y, K.line, 1);
    box(s, M, y + 0.25, 0.42, 0.42, K.bg, { line: { color: K.accent, width: 1.5 } });
    T(s, t, { x: M + 0.75, y: y + 0.15, w: 4.6, h: 0.6, fontSize: 20, bold: true, valign: 'middle' });
    T(s, txt, { x: M + 5.5, y: y + 0.15, w: W - 2 * M - 5.5, h: 0.6, fontSize: 15, color: K.soft, valign: 'middle' });
  });
}
function chiffrage(d) {
  const { K, T, box, trait, W, M } = d;
  const s = d.contenu('Fin de Phase 0', 'Trois scénarios, chiffrés sur ce qui aura été mesuré', '64 à 66',
    "Précision visée : plus ou moins 10 %. Investissement et fonctionnement distingués ; variantes optimiste, réaliste et prudente ; réserve de 10 à 15 % dans les scénarios de déploiement.");
  const x = M, y = 1.95, w = 6.6, h = 4.55;
  const S = [['SCÉNARIO 3  ·  NATIONAL', 0, K.bg, K.line], ['SCÉNARIO 2  ·  INTERMÉDIAIRE', 0.55, K.panel, K.core], ['SCÉNARIO 1  ·  PILOTE LIMITÉ', 1.1, K.panel2, K.accent]];
  S.forEach(([t, e, f, c]) => {
    box(s, x + e, y + e * 1.1, w - 2 * e, h - e * 1.1 - e * 0.2, f, { line: { color: c, width: 1.5 } });
    T(s, t, { x: x + e + 0.2, y: y + e * 1.1 + 0.1, w: 4.5, h: 0.3, fontSize: 11, bold: true, color: c, charSpacing: 1 });
  });
  T(s, 'Le périmètre s\'élargit ; chaque scénario contient le précédent.', { x: x + 1.4, y: y + 2.2, w: w - 2.8, h: 1.4, fontSize: 15, color: K.soft, align: 'center', valign: 'middle' });
  const rx = 7.65, rw = W - M - rx;
  [['Pilote limité', "Une ou deux garnisons et un commandement territorial isolé : valider l'industrialisation à risque maîtrisé.", K.accent],
    ['Intermédiaire', 'Les principales garnisons et les commandements clés : la majorité des flux critiques.', K.core],
    ['National', 'Toutes les composantes : la généralisation complète.', K.soft]].forEach(([t, txt, c], i) => {
    const yy = 1.95 + i * 1.18;
    trait(s, rx, yy, rx + rw, yy, K.line, 1);
    T(s, t, { x: rx, y: yy + 0.1, w: rw, h: 0.4, fontSize: 18, bold: true, color: c });
    T(s, txt, { x: rx, y: yy + 0.5, w: rw, h: 0.65, fontSize: 13, color: K.soft });
  });
  box(s, rx, 5.6, rw, 0.9, K.panel2);
  T(s, [{ text: 'Pour chaque scénario  ', options: { bold: true, color: K.accent } }, { text: 'périmètre, durée, prérequis, budget par année et par nature. Le choix appartient au ministère.', options: { color: K.text } }], { x: rx + 0.2, y: 5.6, w: rw - 0.4, h: 0.9, fontSize: 13, valign: 'middle' });
}
// ============================================================================================ J5 restitution
function entendu(d) {
  const { K, T, trait, W, M } = d;
  const s = d.contenu('Restitution', 'Ce que nous avons entendu', '',
    "À compléter pendant la semaine, à partir des relevés de séance : formulations exactes, demandes, objections. Ne rien inventer.");
  const n = 4, gap = 0.4, cw = (W - 2 * M - (n - 1) * gap) / n;
  ['Vos priorités', 'Vos contraintes', 'Vos questions', 'Les sites évoqués'].forEach((t, i) => {
    const x = M + i * (cw + gap);
    trait(s, x, 2.1, x + cw, 2.1, K.accent, 2);
    T(s, t, { x, y: 2.25, w: cw, h: 0.45, fontSize: 20, bold: true });
    T(s, '[à compléter en séance]', { x, y: 2.85, w: cw, h: 3.2, fontSize: 16, color: K.muted, italic: true });
  });
}
function prochaines(d) {
  const { K, T, rond, trait, W, M } = d;
  const s = d.contenu('Restitution', 'Les prochaines étapes', '63',
    "Dates à fixer avec le cabinet et le point focal ; elles figurent ensuite au relevé de conclusions.");
  const E = [['Relevé de conclusions', 'Validé par le cabinet', '[date]'], ['Point focal', 'Désigné par le ministère', '[date]'],
    ["Lettre d'intention", 'Et termes de référence de la Phase 0', '[date]'], ['Jalon 0', 'Lancement de la Phase 0', '[date]']];
  const x0 = M + 1.3, x1 = W - M - 1.3, yl = 3.0, pas = (x1 - x0) / (E.length - 1);
  trait(s, x0, yl, x1, yl, K.line, 2);
  E.forEach(([t, txt, dt], i) => {
    const cx = x0 + i * pas, cw = 2.6;
    rond(s, cx - 0.14, yl - 0.14, 0.28, i === E.length - 1 ? K.accent : K.core);
    T(s, dt, { x: cx - cw / 2, y: yl - 0.75, w: cw, h: 0.4, fontSize: 15, bold: true, color: K.accent, align: 'center' });
    T(s, t, { x: cx - cw / 2, y: yl + 0.35, w: cw, h: 0.5, fontSize: 19, bold: true, align: 'center' });
    T(s, txt, { x: cx - cw / 2, y: yl + 0.9, w: cw, h: 0.8, fontSize: 15, color: K.soft, align: 'center' });
  });
}

module.exports = {
  couverture, decisionAttendue, parcours, atlasLecture, ficheCapacite, fluxCapacites, mesures, garde, objections, competences, chemin, textesNationaux, dejaConstruit, etapePrealable, dejaPretsPhase0, pourAllerPlusLoin, constat, obstacles, reponse, benefices, capacites, effets, scenarioIntro, scenario, voieReflexe, principe, echecs,
  demarche, jalons, diagnostic, souverainete, gouvernance, suite, programme,
  brq, sites, documents, methodes, parcoursCR, protocole,
  garanties9, validation4, reseau, offline, ocr, rag, tiers, pra, securite, support, goNoGo,
  pourquoiP0, chiffresP0, resultats, postes, rh, reserve, gantt, livrables, comites, decisionsFin, chiffrage,
  entendu, prochaines,
};
