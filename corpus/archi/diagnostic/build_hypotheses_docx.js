#!/usr/bin/env node
/**
 * SENTINEL DEFENSE — Diagnostic terrain de la Phase 0 : registre des hypothèses.
 *
 *   node build_hypotheses_docx.js            # contrôle puis génère le document
 *   node build_hypotheses_docx.js --check    # contrôle seulement
 *
 * Contrôles : chaque origine existe dans le corpus (logigramme, point d'architecture, indicateur de bout en bout,
 * ligne de base, rubrique du dossier de projet) ; codes de méthode, de niveau, de site et de thème valides ;
 * identifiants uniques ; règles d'écriture ; les logigrammes que la composante c2 confronte à la pratique et les
 * points d'architecture qu'elle instruit sont tous couverts.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { Document, Packer, Table, WidthType } = require('docx');
const K = require('../charte.js');
const { THEMES, METHODES, NIVEAUX, SITES, H } = require('./hypotheses_content.js');
const P = require('../projet_content.js');
const G = require('../../graph/graph.json');
const { C, t, cell, row, h1, h2, body, headRow, widths, txt, band, bullets } = K;

// ---------------------------------------------------------------- contrôles
const err = [];
const ko = (m) => err.push(m);
const wf = new Set(G.nodes.filter(n => n.type === 'Workflow').map(n => n.key));
const points = new Set(G.nodes.filter(n => n.type === 'ArchitecturePoint').map(n => +n.id.split(':')[1]));
const e2e = new Set(G.nodes.filter(n => n.type === 'E2EIndicator').map(n => +n.id.split(':')[1]));
const rubriques = {};
for (const [c, secs] of Object.entries(P.DOSSIER)) rubriques[c] = new Set(secs.flatMap(s => [s.titre, ...s.items.map(i => i.titre)]));
const themes = new Set(THEMES.map(x => x[0]));
const ids = new Set();
const regles = (s, ou) => {
  if (!s || !String(s).trim()) return ko(`${ou} : vide`);
  if (s.includes('—')) ko(`${ou} : tiret long`);
  if (/workflow/i.test(s)) ko(`${ou} : « workflow »`);
  if (/’/.test(s)) ko(`${ou} : apostrophe typographique`);
  if (/,\s+(pas|jamais)\s/i.test(s) || /\bet non (pas )?(un|une|des|le|la|les|l')/i.test(s)) ko(`${ou} : antithèse`);
  if (s.includes('→') && !/Délai événement → décision/.test(s)) ko(`${ou} : flèche`);
};
for (const h of H) {
  if (ids.has(h.id)) ko(`${h.id} : identifiant en double`); ids.add(h.id);
  if (!themes.has(h.theme)) ko(`${h.id} : thème inconnu ${h.theme}`);
  if (!['Haute', 'Moyenne', 'Basse'].includes(h.priorite)) ko(`${h.id} : priorité inconnue`);
  for (const m of h.methodes) if (!METHODES[m]) ko(`${h.id} : méthode inconnue ${m}`);
  for (const n of h.niveaux) if (!NIVEAUX[n]) ko(`${h.id} : niveau inconnu ${n}`);
  for (const s of h.sites) if (!SITES[s]) ko(`${h.id} : site inconnu ${s}`);
  if (!h.origine.length) ko(`${h.id} : aucune origine`);
  for (const o of h.origine) {
    if (o.type === 'logigramme' && !wf.has(o.ref)) ko(`${h.id} : logigramme inconnu ${o.ref}`);
    else if (o.type === 'point' && !points.has(o.ref)) ko(`${h.id} : point inconnu ${o.ref}`);
    else if (o.type === 'e2e' && !e2e.has(o.ref)) ko(`${h.id} : indicateur inconnu ${o.ref}`);
    else if (o.type === 'base' && ![1, 2, 3].includes(o.ref)) ko(`${h.id} : ligne de base inconnue ${o.ref}`);
    else if (o.type === 'dossier') {
      const [c, titre] = o.ref.split(' · ');
      if (!rubriques[c] || !rubriques[c].has(titre)) ko(`${h.id} : rubrique du dossier introuvable « ${o.ref} »`);
    } else if (!['logigramme', 'point', 'e2e', 'base', 'dossier'].includes(o.type)) ko(`${h.id} : type d'origine inconnu ${o.type}`);
  }
  for (const k of ['hyp', 'question', 'mesure', 'populations', 'critere', 'effet']) regles(h[k], `${h.id} ${k}`);
}
// couverture : logigrammes confrontés par c2, points d'architecture instruits par c2, lignes de base, indicateurs de c2
const c2 = P.COMPOSANTES.find(c => c.id === 'c2');
const cites = (type) => new Set(H.flatMap(h => h.origine.filter(o => o.type === type).map(o => o.ref)));
for (const k of c2.workflows) if (!cites('logigramme').has(k)) ko(`logigramme ${k} (confronté par c2) : aucune hypothèse`);
for (const p of c2.points) if (!cites('point').has(p) && p !== 23) ko(`point ${p} (instruit par c2) : aucune hypothèse`);
for (const e of c2.e2e) if (!cites('e2e').has(e)) ko(`indicateur ${e} (ligne de base de c2) : aucune hypothèse`);
for (const b of [1, 2, 3]) if (!cites('base').has(b)) ko(`ligne de base ${b} : aucune hypothèse`);
if (err.length) { err.forEach(m => console.error('ERREUR ' + m)); process.exit(1); }
if (process.argv.includes('--check')) { console.log(`OK : ${H.length} hypothèses`); process.exit(0); }

// ---------------------------------------------------------------- document
const OUT = path.join(__dirname, 'SENTINEL_DEFENSE_Diagnostic_Registre_des_hypotheses.docx');
const CFG = { title: 'Diagnostic terrain : registre des hypothèses', version: 'v1.0', classification: 'DIFFUSION RESTREINTE',
  org: 'SENTINEL DEFENSE  ·  PHASE 0  ·  DIAGNOSTIC', orgShort: 'SENTINEL DEFENSE', proposedBy: 'HIDIYA',
  proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle' };
const W = K.A4L_W, S = 8;
const tableau = (cols, pct, rows, o = {}) => {
  const w = widths(W, pct);
  return new Table({ columnWidths: w, width: { size: W, type: WidthType.DXA }, rows: [headRow(cols, w),
    ...rows.map(r => row(r.map((v, j) => cell(Array.isArray(v) ? v : txt(String(v ?? ''), { size: o.size || S, bold: j === 0, color: j === 0 ? C.ink : undefined }), w[j],
      j === 0 && o.fill ? { fill: o.fill } : {}))))] });
};
const lignes = (arr) => arr.map(x => txt(String(x), { size: S }));
const wfLabel = Object.fromEntries(G.nodes.filter(n => n.type === 'Workflow').map(n => [n.key, n.label]));
const e2eLabel = Object.fromEntries(G.nodes.filter(n => n.type === 'E2EIndicator').map(n => [+n.id.split(':')[1], n.label]));
const BASES = { 1: 'Taux de champs incomplets', 2: 'Temps de recherche manuelle en archives', 3: 'Documents introuvables ou dégradés' };
const origine = (o) => o.type === 'logigramme' ? `Logigramme « ${wfLabel[o.ref]} »` : o.type === 'point' ? `Point d'architecture ${o.ref}`
  : o.type === 'e2e' ? `Indicateur « ${e2eLabel[o.ref]} »` : o.type === 'base' ? `Ligne de base ${o.ref} : ${BASES[o.ref]}` : `Dossier ${o.ref}`;
const A = [];

A.push(h1('', 'Lire ce registre'));
A.push(body([t('Le diagnostic terrain de la Phase 0 (composante c2) ', { size: 9.5 }), t('confronte le cadre d\'architecture à la pratique réelle.', { size: 9.5, bold: true, color: C.ink }),
  t(` Ce registre en donne le point de départ : ${H.length} hypothèses, tirées du cadre, que l'enquête confirme, nuance ou infirme.`, { size: 9.5 })]));
A.push(...bullets([
  'Une hypothèse n\'est pas un résultat. Elle se discute avec les responsables avant l\'enquête : on la garde, on la reformule, on l\'écarte ou on en ajoute. La colonne « Après échange » sert à noter ces décisions.',
  'Chaque hypothèse dit d\'où elle vient (rubrique du dossier de projet, logigramme, point d\'architecture, indicateur, ligne de base), quelle question elle pose, quelles méthodes y répondent, ce que l\'on relève, ce qui la confirme ou l\'infirme, et ce qui change dans le cadre si elle est infirmée.',
  'Les questionnaires, guides d\'entretien et grilles d\'observation sont construits à partir de ce registre (document « Instruments d\'enquête ») : chaque question renvoie à une hypothèse.',
  'Aucun chiffre n\'est posé à l\'avance. Les seules valeurs citées (heures d\'électricité, latence) sont les hypothèses de dimensionnement du dossier de projet, que les mesures remplaceront.',
], { size: 9.5 }));
A.push(tableau(['Méthodes', 'Niveaux', 'Types de sites'], [34, 33, 33], [[
  lignes(Object.entries(METHODES).map(([k, v]) => `${k} : ${v}`)), lignes(Object.entries(NIVEAUX).map(([k, v]) => `${k} : ${v}`)), lignes(Object.entries(SITES).map(([k, v]) => `${k} : ${v}`))]]));

A.push(h1('1', 'Vue d\'ensemble'));
A.push(tableau(['Thème', 'Hypothèses', 'Haute', 'Moyenne', 'Basse', ...Object.keys(METHODES)], [32, 9, 7, 7, 7, 6, 6, 6, 6, 7, 7],
  THEMES.map(([k, lib]) => { const hs = H.filter(h => h.theme === k); return [`${k}  ${lib}`, hs.length, ...['Haute', 'Moyenne', 'Basse'].map(p => hs.filter(h => h.priorite === p).length || ''),
    ...Object.keys(METHODES).map(m => hs.filter(h => h.methodes.includes(m)).length || '')]; })));
A.push(h2('Ce que le registre couvre dans le cadre'));
const cov = (type, liste, lib) => liste.map(x => [lib(x), H.filter(h => h.origine.some(o => o.type === type && o.ref === x)).map(h => h.id).join(' · ')]);
A.push(tableau(['Élément du cadre', 'Hypothèses'], [50, 50], [
  ...cov('logigramme', [...new Set(H.flatMap(h => h.origine.filter(o => o.type === 'logigramme').map(o => o.ref)))], k => `Logigramme « ${wfLabel[k]} »`),
  ...cov('point', [...cites('point')].sort((a, b) => a - b), p => `Point d'architecture ${p}`),
  ...cov('e2e', c2.e2e, e => `Indicateur « ${e2eLabel[e]} »`),
  ...cov('base', [1, 2, 3], b => `Ligne de base ${b} : ${BASES[b]}`),
]));

A.push(h1('2', 'Le registre'));
for (const [k, lib] of THEMES) {
  const hs = H.filter(h => h.theme === k);
  A.push(h2(`${k}  ${lib}`));
  A.push(tableau(['Id', 'Hypothèse et question', 'Méthodes, niveaux, sites, populations', 'Ce que l\'on relève', 'Confirmée ou infirmée si', 'Si elle est infirmée', 'Origine', 'Après échange'], [4, 21, 13, 14, 13, 13, 12, 10],
    hs.map(h => [[txt(h.id, { size: S, bold: true, color: C.ink }), txt(h.priorite, { size: 7, color: C.muted })],
      [txt(h.hyp, { size: S, bold: true, color: C.ink }), txt(`Question : ${h.question}`, { size: S, italic: true })],
      lignes([`Méthodes : ${h.methodes.join(' · ')}`, `Niveaux : ${h.niveaux.join(' · ')}`, `Sites : ${h.sites.join(' · ')}`, h.populations]),
      h.mesure, h.critere, h.effet, lignes(h.origine.map(origine)), ''])));
}

A.push(h1('3', 'Comment l\'utiliser avec les responsables'));
A.push(...bullets([
  'Avant l\'enquête : parcourir le registre avec chaque responsable concerné, noter dans « Après échange » ce qui est confirmé d\'emblée, reformulé, écarté ou ajouté, et les sites ou populations à préciser.',
  'Une hypothèse confirmée d\'emblée par un responsable reste à vérifier sur le terrain : la pratique peut différer de la règle.',
  'Une hypothèse ajoutée reçoit un identifiant à la suite et une origine (« échange avec … », par fonction, sans nom).',
  'Après l\'enquête : chaque hypothèse reçoit son verdict (confirmée, nuancée, infirmée, non établie), la preuve qui le fonde et l\'effet sur le cadre, repris dans le rapport « pratiques et contraintes ».',
], { size: 9.5 }));

const doc = new Document({ creator: 'HIDIYA', title: CFG.title, styles: K.docStyles(),
  sections: [{ properties: K.secProps(K.A4), ...K.hf(W, CFG), children: A }] });
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('✔', path.basename(OUT), Math.round(buf.length / 1024) + ' Ko', `· ${H.length} hypothèses`); });
