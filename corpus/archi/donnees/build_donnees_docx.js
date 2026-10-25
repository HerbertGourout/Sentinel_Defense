#!/usr/bin/env node
/**
 * SENTINEL DEFENSE — Modèle conceptuel de données.
 *
 *   node build_donnees_docx.js           # écrit le document
 *   node build_donnees_docx.js --check   # contrôles seuls
 *
 * Source : donnees_content.js. Les intitulés d'étapes viennent du graphe, les formes de stockage de
 * realisation_content.js (OUTILS). Contrôles : chaque étape citée existe ; chaque relation désigne un objet ou
 * un référentiel ; chaque forme de stockage existe ; les vingt-cinq logigrammes créent ou font évoluer au
 * moins un objet ; un objet sans étape de naissance porte une note ; aucun tiret long ni antithèse. A4 paysage.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { Document, Packer, Table, WidthType, AlignmentType, VerticalAlign } = require('docx');
const K = require('../charte.js');
const CT = require('../content.js');
const D = require('./donnees_content.js');
const R = require('../realisation_content.js');
const G = require('../../graph/graph.json');
const { C, t, p, cell, row, h1, h2, body, badge, headRow, widths, txt, bullets, band } = K;

// ---------------------------------------------------------------- index et contrôles
const steps = new Map(G.nodes.filter(n => n.type === 'Step').map(s => [`${s.workflow} ${s.num}`, s]));
const wfs = G.nodes.filter(n => n.type === 'Workflow').sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
const wfLabel = new Map(wfs.map(w => [w.key, w.label]));
const objById = new Map(D.OBJETS.map(o => [o.id, o]));
const refById = new Map(D.REFERENTIELS.map(r => [r.id, r]));
const domById = new Map(D.DOMAINES.map(d => [d.id, d]));
const err = [];
const etape = (ref, ou) => { if (!steps.has(ref)) err.push(`${ou} : étape « ${ref} » absente du graphe`); return steps.get(ref); };
for (const o of D.OBJETS) {
  if (!domById.has(o.dom)) err.push(`${o.id} : domaine ${o.dom} inconnu`);
  if (o.nait) etape(o.nait, o.id); else if (!o.note) err.push(`${o.id} : ni étape de naissance ni note`);
  o.evolue.forEach(s => etape(s, o.id));
  for (const l of o.liens) if (!objById.has(l) && !refById.has(l)) err.push(`${o.id} : relation vers « ${l} » inconnue`);
  for (const s of o.stockage) if (!R.OUTILS[s]) err.push(`${o.id} : forme de stockage « ${s} » absente de OUTILS`);
}
for (const r of D.REFERENTIELS) {
  r.utilise.forEach(s => etape(s, r.id));
  for (const s of r.stockage) if (!R.OUTILS[s]) err.push(`${r.id} : forme de stockage « ${s} » absente de OUTILS`);
}
D.EVOLUTION_REF.forEach(s => etape(s, 'référentiels'));
for (const o of D.OBJETS.filter(x => x.cycle)) for (const ref of [o.nait, ...o.evolue]) {
  if (!o.cycle[ref]) err.push(`${o.id} : état atteint à « ${ref} » non déclaré`);
  else if (!o.etats.includes(o.cycle[ref])) err.push(`${o.id} : état « ${o.cycle[ref]} » absent de la liste des états`);
}
const wfOf = (ref) => ref.split(' ')[0];
const touches = new Set([...D.OBJETS.flatMap(o => [o.nait, ...o.evolue].filter(Boolean)), ...D.REFERENTIELS.flatMap(r => r.utilise)].map(wfOf));
for (const w of wfs) if (!touches.has(w.key)) err.push(`logigramme ${w.key} : aucun objet de données`);
const textes = [...D.PRINCIPES, ...D.COMMUNS.flat(), ...D.OBJETS.flatMap(o => [o.def, o.note || '', ...o.attributs, ...o.etats]), ...D.REFERENTIELS.map(r => r.contenu), ...D.COTES.map(c => c.detail)];
for (const s of textes) { if (s.includes('—')) err.push('tiret long : ' + s.slice(0, 50)); if (/,\s+(pas|jamais)\s|\bet non\b/.test(s)) err.push('antithèse : ' + s.slice(0, 50)); }
if (err.length) { err.forEach(e => console.error('ERREUR ' + e)); process.exit(1); }
if (process.argv.includes('--check')) { console.log(`contrôles passés : ${D.OBJETS.length} objets, ${D.REFERENTIELS.length} référentiels, ${touches.size} logigrammes`); process.exit(0); }

// ---------------------------------------------------------------- mise en forme
const W = K.A4L_W, S = 8;
const L = CT.lettres;
const Maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const COTE_PAL = { operationnel: C.core, referentiel: C.habil, gouvernance: C.gov, technique: C.learn, pilotage: C.core };
const nomDe = (id) => (objById.get(id) || refById.get(id)).nom;
const etapeTxt = (ref) => { const s = steps.get(ref); const [w, n] = ref.split(' '); return `${w} ${n} : ${s.label}`; };
const lignes = (arr, o = {}) => (arr.length ? arr : ['']).map(x => txt(x, { size: o.size || S, color: o.color, italic: o.italic }));
const tableau = (cols, pct, rows) => {
  const w = widths(W, pct);
  return new Table({ columnWidths: w, width: { size: W, type: WidthType.DXA }, rows: [headRow(cols, w),
    ...rows.map(r => row(r.map((v, j) => cell(Array.isArray(v) ? v : txt(String(v ?? ''), { size: S, bold: j === 0, color: j === 0 ? C.ink : undefined }), w[j]))))] });
};
const OUT = path.join(__dirname, 'SENTINEL_DEFENSE_Modele_conceptuel_de_donnees.docx');
const CFG = { title: 'Modèle conceptuel de données', version: 'v1.0', classification: 'DIFFUSION RESTREINTE',
  org: 'SENTINEL DEFENSE  ·  ARCHITECTURE DES DONNÉES', orgShort: 'SENTINEL DEFENSE',
  proposedBy: 'HIDIYA', proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle' };
const parCote = (c) => D.OBJETS.filter(o => domById.get(o.dom).cote === c);
const ecarts = D.OBJETS.filter(o => !o.nait);

const A = [];
A.push(h1('', 'Lire ce document'));
A.push(...bullets([
  `Le modèle décrit ${L(D.OBJETS.length)} objets de données en ${L(D.DOMAINES.length)} domaines, et ${L(D.REFERENTIELS.length)} référentiels partagés. Chaque objet est rattaché à l'étape de logigramme qui le fait naître et à celles qui le font changer d'état : les ${L(wfs.length)} logigrammes sont tous couverts.`,
  'Il décrit des modèles, génériques et non classifiés. Le patrimoine réel (quelles bases existent au ministère, ce qu\'elles contiennent, qui en est propriétaire) s\'inventorie au ministère, au livrable Data Assessment de la Phase 0, en confrontant ses bases à ce modèle.',
  'Les personnes, les unités et les lieux apparaissent comme des types ; aucune donnée réelle n\'y figure. Dans les données d\'analyse, les personnes sont désignées par leur fonction et les unités par un code.',
  'Les formes de stockage renvoient aux candidats du document Profils et outils de réalisation.',
], { size: 9.5 }));

// ---- 1. principes
A.push(h1('1', 'Principes'));
A.push(...bullets(D.PRINCIPES, { size: 9.5 }));
A.push(h2('Attributs communs à tous les objets'));
A.push(tableau(['Attribut', 'Règle'], [22, 78], D.COMMUNS));

// ---- 2. vue d'ensemble
A.push(h1('2', 'Vue d\'ensemble'));
const vRows = [];
for (const c of D.COTES) for (const d of D.DOMAINES.filter(x => x.cote === c.id)) {
  const os = D.OBJETS.filter(o => o.dom === d.id);
  const ws = [...new Set(os.flatMap(o => [o.nait, ...o.evolue].filter(Boolean)).map(wfOf))];
  vRows.push([[p(badge(c.nom, COTE_PAL[c.id], 7), { after: 20 }), txt(`${d.id}  ${d.nom}`, { size: 8.5, bold: true, color: C.ink })], os.map(o => o.nom).join(' · '), ws.join(', ')]);
}
vRows.push([[p(badge('Référentiels', C.habil, 7), { after: 20 }), txt('Tables de référence', { size: 8.5, bold: true, color: C.ink })], D.REFERENTIELS.map(r => r.nom).join(' · '), [...new Set(D.REFERENTIELS.flatMap(r => r.utilise).map(wfOf))].join(', ')]);
A.push(tableau(['Domaine', 'Objets', 'Logigrammes qui les manipulent'], [24, 50, 26], vRows));

// ---- 3. cycle de vie de l'information
const info = objById.get('information');
A.push(h1('3', 'Le cycle de vie de l\'information'));
A.push(body([t('C\'est l\'objet central : la même information change d\'état de logigramme en logigramme ; la réponse au demandeur ne contient que des informations validées, sauf la réponse d\'urgence, remise marquée non validée puis consolidée (point 25 ; boucle de retour vers l\'orientation). Les étapes qui la font évoluer :', { size: 9.5, color: C.ink2 })]));
A.push(tableau(['Étape', 'Logigramme', 'Effet sur l\'information'], [40, 18, 42],
  [info.nait, ...info.evolue].map(ref => { const s = steps.get(ref); return [`${ref.split(' ')[1]}  ${s.label}`, wfLabel.get(wfOf(ref)), (ref === info.nait ? 'Naissance : ' : 'Devient : ') + info.cycle[ref]]; })));
A.push(p(t(`États : ${info.etats.join(', ')}.`, { size: 8.5, italic: true, color: C.muted }), { before: 60, after: 0 }));

// ---- 4. objets par côté et par domaine
let num = 4;
for (const c of D.COTES) {
  const os = parCote(c.id);
  if (!os.length) continue;
  A.push(h1(String(num++), `${c.nom} : ${L(os.length)} objets`));
  A.push(body([t(c.detail, { size: 9.5, color: C.ink2 })]));
  for (const d of D.DOMAINES.filter(x => x.cote === c.id)) {
    A.push(band(`${d.id}  ${d.nom}`, COTE_PAL[c.id], W, { size: 9 }));
    A.push(tableau(['Objet', 'Attributs propres', 'États', 'Naît à', 'Évolue à', 'Relié à', 'Stockage'], [16, 16, 13, 14, 19, 11, 11],
      D.OBJETS.filter(o => o.dom === d.id).map(o => [
        [txt(o.nom, { size: 8.5, bold: true, color: C.ink }), txt(o.def, { size: 7.5, italic: true, color: C.muted })],
        lignes(o.attributs, { size: 7.5 }),
        o.etats.join(', '),
        o.nait ? lignes([etapeTxt(o.nait)], { size: 7.5 }) : lignes([o.note], { size: 7.5, italic: true, color: C.gov.badge }),
        lignes(o.evolue.map(etapeTxt), { size: 7 }),
        lignes(o.liens.map(nomDe), { size: 7.5 }),
        lignes(o.stockage.map(s => R.OUTILS[s].candidats.join(', ')), { size: 7.5 }),
      ])));
  }
}

// ---- référentiels
A.push(h1(String(num++), `Les ${L(D.REFERENTIELS.length)} référentiels`));
A.push(body([t(`Leur structure est conçue ici ; leur contenu et leur propriétaire sont désignés par l'institution. Tous évoluent par le retour d'expérience validé (${D.EVOLUTION_REF.map(etapeTxt).join(' ; ')}).`, { size: 9.5, color: C.ink2 })]));
A.push(tableau(['Référentiel', 'Contenu', 'Utilisé à', 'Objets qui s\'y rattachent', 'Stockage', 'Propriétaire'], [15, 25, 24, 13, 11, 12],
  D.REFERENTIELS.map(r => [r.nom, r.contenu, lignes(r.utilise.map(etapeTxt), { size: 7 }),
    lignes(D.OBJETS.filter(o => o.liens.includes(r.id)).map(o => o.nom), { size: 7.5 }),
    lignes(r.stockage.map(s => R.OUTILS[s].candidats.join(', ')), { size: 7.5 }),
    txt('À désigner par l\'institution', { size: 7.5, italic: true, color: C.gov.badge })])));

// ---- formes de stockage
A.push(h1(String(num++), 'Formes de stockage'));
A.push(body([t('Un modèle commun, plusieurs formes de stockage, chacune adaptée à la nature de la donnée. Les candidats sont ceux du document Profils et outils de réalisation ; le choix se fait en Phase 0 (Lab souverain) et en Phase 1.', { size: 9.5, color: C.ink2 })]));
const usages = new Map();
for (const x of [...D.OBJETS, ...D.REFERENTIELS]) for (const s of x.stockage) { if (!usages.has(s)) usages.set(s, []); usages.get(s).push(x.nom); }
A.push(tableau(['Besoin', 'Candidats', 'Objets concernés'], [30, 22, 48],
  [...usages.entries()].sort((a, b) => b[1].length - a[1].length).map(([s, ns]) => [R.OUTILS[s].besoin, R.OUTILS[s].candidats.join(', '), ns.join(' · ')])));

// ---- matrice logigrammes × objets
A.push(h1(String(num++), 'Ce que chaque logigramme crée et fait évoluer'));
const mRows = wfs.map(w => {
  const nait = D.OBJETS.filter(o => o.nait && wfOf(o.nait) === w.key).map(o => o.nom);
  const evol = D.OBJETS.filter(o => o.evolue.some(s => wfOf(s) === w.key) && !nait.includes(o.nom)).map(o => o.nom);
  const refs = D.REFERENTIELS.filter(r => r.utilise.some(s => wfOf(s) === w.key)).map(r => r.nom);
  return [w.label, nait.join(' · '), evol.join(' · '), refs.join(' · ')];
});
A.push(tableau(['Logigramme', 'Objets créés', 'Objets qu\'il fait évoluer', 'Référentiels utilisés'], [22, 26, 30, 22], mRows));

// ---- ce qui reste à instruire
A.push(h1(String(num++), 'Ce qui reste à instruire'));
A.push(...bullets([
  `${Maj(L(ecarts.length))} objets n'ont pas d'étape de naissance dans les logigrammes : ${ecarts.map(o => `${o.nom.toLowerCase()} (${o.note})`).join(' ; ')}`,
  'Le patrimoine réel : quelles bases existent, leur contenu, leur qualité, leur volumétrie et leur classification. C\'est l\'objet du livrable Data Assessment de la Phase 0, qui confronte les bases du ministère à ce modèle objet par objet.',
  'Le contenu et le propriétaire de chaque référentiel, à désigner par l\'institution.',
  'Les règles de conservation par type d\'objet (durées, versement, destruction), à fixer selon les textes de l\'institution (memoire : étape 9).',
  "La notation des sources reste gouvernée (point 21) : le modèle prévoit la provenance de chaque information ; une note de fiabilité par unité n'y entrerait qu'après décision de l'institution.",
], { size: 9.5 }));

const doc = new Document({ creator: CFG.proposedBy, title: CFG.title, styles: K.docStyles(),
  sections: [{ properties: K.secProps(K.A4), ...K.hf(W, CFG), children: A }] });
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('✔', path.basename(OUT), Math.round(buf.length / 1024) + ' Ko', '·', D.OBJETS.length, 'objets,', D.REFERENTIELS.length, 'référentiels,', touches.size, 'logigrammes'); });
