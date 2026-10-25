#!/usr/bin/env node
/**
 * SENTINEL DEFENSE — Bilan des tableaux de bord indispensables, côté opérationnel et côté technique.
 *
 *   node build_bilan_docx.js
 *
 * Tout vient de analytique_content.js (DASHBOARDS, DEMARRAGE, RANGS, BILAN, GARDE_FOUS) et du graphe :
 * le côté se déduit de la famille, les indicateurs de pilotage sont ceux des logigrammes que le tableau
 * cite après « indicateurs », les points d'architecture sont ceux que ses notes citent. Aucun nombre écrit.
 * A4 paysage.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { Document, Packer, Table, WidthType, AlignmentType, VerticalAlign } = require('docx');
const K = require('../charte.js');
const CT = require('../content.js');
const AN = require('./analytique_content.js');
const G = require('../../graph/graph.json');
const { C, t, p, cell, row, h1, h2, body, badge, headRow, widths, txt, bullets, band } = K;

const TECHNIQUE = new Set(['F4', 'F5', 'F6']);
const STATUT = { produit: ['Produit existant', C.habil], indicateurs: ['Indicateurs existants', C.habil], partiel: ['Partiel', C.learn], 'à créer': ['À créer', C.gov], plateforme: ['Plateforme', C.core] };
const RANG_PAL = { pilote: C.habil, phase1: C.core, ensuite: C.learn };
const famById = Object.fromEntries(AN.FAMILLES.map(f => [f.id, f]));
const demarrage = new Map(AN.DEMARRAGE.map(d => [d.tb, d]));
const bilan = new Map(AN.BILAN.map(b => [b.n, b]));
const rangById = Object.fromEntries(AN.RANGS.map(r => [r.id, r]));
const wfKeys = new Set(G.nodes.filter(n => n.type === 'Workflow').map(n => n.key));
const indParWf = new Map();
for (const i of G.nodes.filter(n => n.type === 'Indicator')) { if (!indParWf.has(i.workflow)) indParWf.set(i.workflow, []); indParWf.get(i.workflow).push(i.label); }
const Maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const L = CT.lettres;
// étapes de contrôle humain, lues dans le graphe (tableau 18, marqué `humains`)
const WF_ORDRE = G.nodes.filter(n => n.type === 'Workflow').sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map(w => w.key);
const humParWf = WF_ORDRE.map(k => [k, G.nodes.filter(n => n.type === 'Step' && n.workflow === k && n.human).sort((a, b) => a.order - b.order).map(s => s.num)]).filter(([, ns]) => ns.length);
const ETAPES_HUMAINES = `Étapes de contrôle humain de ${L(humParWf.length)} logigrammes sur ${L(WF_ORDRE.length)} : ${humParWf.map(([k, ns]) => `${k} ét. ${ns.join(', ')}`).join(' · ')}`;
const corpusDe = (d) => (d.humains ? d.corpus.replace('Étapes de contrôle humain des logigrammes', ETAPES_HUMAINES) : d.corpus);

// ---------------------------------------------------------------- assemblage des lignes
const err = [];
const lignes = AN.DASHBOARDS.map(d => {
  const b = bilan.get(d.n), dm = demarrage.get(d.n);
  if (!b) { err.push(`tableau ${d.n} : absent du bilan`); return null; }
  if (!rangById[b.rang]) err.push(`tableau ${d.n} : rang « ${b.rang} » inconnu`);
  if (dm && (b.role || b.decision)) err.push(`tableau ${d.n} : rôle et décision viennent de DEMARRAGE`);
  if (!dm && !(b.role && b.decision)) err.push(`tableau ${d.n} : rôle ou décision manquant`);
  const cites = new Set();
  for (const seg of d.corpus.split(' · ').filter(x => /^indicateurs? /.test(x)))
    for (const k of seg.replace(/\([^)]*\)/g, ' ').split(/[\s,]+/)) if (wfKeys.has(k)) cites.add(k);
  const inds = [...cites].filter(k => indParWf.has(k)).map(k => [k, indParWf.get(k)]);
  const points = [...new Set([...d.note.matchAll(/points? (\d+)/g)].map(m => +m[1]))];
  return { ...d, corpus: corpusDe(d), rang: b.rang, role: dm ? dm.role : b.role, decision: dm ? dm.decision : b.decision, demarrage: !!dm,
    cote: TECHNIQUE.has(d.fam) ? 'technique' : 'opérationnel', inds, points };
}).filter(Boolean);
for (const b of AN.BILAN) if (!AN.DASHBOARDS.some(d => d.n === b.n)) err.push(`bilan : tableau ${b.n} inconnu`);
const textes = AN.BILAN.flatMap(b => [b.role || '', b.decision || '']).concat(AN.RANGS.map(r => r.detail), lignes.filter(l => l.origine === 'bilan').map(l => l.note));
for (const s of textes) { if (s.includes('—')) err.push('tiret long : ' + s.slice(0, 40)); if (/,\s+(pas|jamais)\s|\bet non\b/.test(s)) err.push('antithèse : ' + s.slice(0, 40)); }
if (err.length) { err.forEach(e => console.error('ERREUR ' + e)); process.exit(1); }

const W = K.A4L_W, S = 8;
const OUT = path.join(__dirname, 'SENTINEL_DEFENSE_Tableaux_de_bord_indispensables.docx');
const CFG = { title: 'Tableaux de bord indispensables : bilan opérationnel et technique', version: 'v1.0', classification: 'DIFFUSION RESTREINTE',
  org: 'SENTINEL DEFENSE  ·  ARCHITECTURE ANALYTIQUE', orgShort: 'SENTINEL DEFENSE',
  proposedBy: 'HIDIYA', proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle' };
const lab = (l) => `${l.n}  ${l.nom}`;
const parCote = (c) => lignes.filter(l => l.cote === c);
const parRang = (ls, r) => ls.filter(l => l.rang === r);

const A = [];
A.push(h1('', 'Lire ce document'));
A.push(...bullets([
  `Le bilan retient ${L(lignes.length)} tableaux de bord : les ${L(lignes.filter(l => l.origine !== 'bilan').length)} de la proposition analysée par l'architecture analytique et ${L(lignes.filter(l => l.origine === 'bilan').length)} tableaux ajoutés pour couvrir la permanence, les besoins de renseignement, le terrain, la lecture automatique et l'exploitation de la plateforme.`,
  `Côté opérationnel : ${L(parCote('opérationnel').length)} tableaux pour le commandement, les analystes, la permanence, les responsables de mission et la direction. Côté technique : ${L(parCote('technique').length)} tableaux pour les gestionnaires de données, l'équipe IA et plateforme, l'exploitation, la sécurité et l'audit. Le côté se déduit de la famille du tableau.`,
  'Pour chaque tableau : qui le lit, la décision qu\'il sert, ce que le corpus fournit déjà (services des logigrammes), les indicateurs de pilotage qui l\'alimentent, son statut et son rang de mise en place.',
  'Un tableau qui ne sert aucune décision n\'est pas retenu. Les indicateurs n\'ont pas encore de cible : les valeurs se fixent sur une ligne de base mesurée avec l\'institution.',
], { size: 9.5 }));
A.push(h2('Trois rangs de mise en place'));
A.push(new Table({ columnWidths: widths(W, [22, 78]), width: { size: W, type: WidthType.DXA }, rows: AN.RANGS.map(r => {
  const w = widths(W, [22, 78]);
  return row([cell(p(badge(r.nom, RANG_PAL[r.id], 9), { after: 0 }), w[0]), cell(txt(r.detail, { size: 9 }), w[1])]);
}) }));
A.push(body([t(`L'ensemble de démarrage de l'architecture analytique (tableaux ${AN.DEMARRAGE.map(d => d.tb).join(', ')}) se répartit entre le socle du pilote et le premier déploiement ; son rôle et sa décision sont repris tels quels.`, { size: 9, color: C.ink2 })], { before: 80 }));

// ---------------------------------------------------------------- 1. vue d'ensemble
A.push(h1('1', 'Vue d\'ensemble'));
const vW = widths(W, [20, 40, 40]);
A.push(new Table({ columnWidths: vW, width: { size: W, type: WidthType.DXA }, rows: [headRow(['Rang', 'Côté opérationnel', 'Côté technique'], vW),
  ...AN.RANGS.map(r => row([
    cell(p(badge(r.nom, RANG_PAL[r.id], 8.5), { after: 0 }), vW[0], { valign: VerticalAlign.TOP }),
    ...['opérationnel', 'technique'].map((c, j) => cell(parRang(parCote(c), r.id).map(l => txt(lab(l) + (l.origine === 'bilan' ? '  (ajouté)' : ''), { size: 8.5, bold: l.demarrage, color: C.ink })), vW[j + 1])),
  ]))] }));
A.push(p(t('En gras : tableaux de l\'ensemble de démarrage.', { size: 8, italic: true, color: C.muted }), { before: 60, after: 0 }));

// ---------------------------------------------------------------- 2 et 3. un tableau par côté
const dW = widths(W, [16, 12, 14, 31, 27]);
const ligneTb = (l) => {
  const [sl, sp] = STATUT[l.statut];
  return row([
    cell([txt(lab(l), { bold: true, size: 8.5, color: C.ink }), p(t(l.fam === 'transverse' ? 'transverse' : `${l.fam} ${famById[l.fam].nom}`, { size: 7, color: C.muted }), { after: 30 }), p(badge(sl, sp, 7), { after: 0 })], dW[0], { fill: C.bg }),
    cell(txt(l.role, { size: S }), dW[1]),
    cell(txt(l.decision, { size: S, color: C.ink }), dW[2]),
    cell([txt(l.corpus, { size: 7.5 }), p(t(l.note, { size: 7.5, italic: true, color: C.muted }), { before: 40, after: 0, line: 240 })], dW[3]),
    cell(l.inds.length ? l.inds.map(([k, ls]) => p([t(`${k} : `, { size: 7, bold: true, color: C.ink }), t(ls.join(' · '), { size: 7, color: C.ink2 })], { after: 40, line: 230 })) : txt('Aucun indicateur de pilotage : voir la note.', { size: 7, italic: true, color: C.muted }), dW[4]),
  ]);
};
[['2', 'opérationnel', 'Côté opérationnel : voir, comprendre, décider, suivre'], ['3', 'technique', 'Côté technique : données, plateforme, sécurité']].forEach(([num, c, titre]) => {
  A.push(h1(num, titre));
  for (const r of AN.RANGS) {
    const ls = parRang(parCote(c), r.id);
    if (!ls.length) continue;
    A.push(band(`${r.nom} : ${L(ls.length)} tableau${ls.length > 1 ? 'x' : ''}`, RANG_PAL[r.id], W, { size: 9 }));
    A.push(new Table({ columnWidths: dW, width: { size: W, type: WidthType.DXA }, rows: [headRow(['Tableau', 'Qui le lit', 'Décision servie', 'Ce que le corpus fournit', 'Indicateurs de pilotage'], dW), ...ls.map(ligneTb)] }));
  }
});

// ---------------------------------------------------------------- 4. ce qui reste à instruire
A.push(h1('4', 'Ce qui reste à instruire'));
A.push(body([t('Points du registre d\'architecture encore ouverts cités par les tableaux : tant qu\'ils restent ouverts, la part du tableau qu\'ils concernent ne se construit pas.', { size: 9.5, color: C.ink2 })]));
// un point « Décision prise » n'a plus rien à instruire : il reste cité dans la note du tableau, pas ici
const pts = [...new Set(lignes.flatMap(l => l.points))].filter(n => CT.POINTS[n - 1].kind !== 'Décision prise').sort((a, b) => a - b);
const pW = widths(W, [6, 44, 14, 36]);
A.push(new Table({ columnWidths: pW, width: { size: W, type: WidthType.DXA }, rows: [headRow(['Point', 'Intitulé', 'Nature', 'Tableaux concernés'], pW),
  ...pts.map(n => { const pt = CT.POINTS[n - 1]; return row([
    cell(txt(String(n), { bold: true, size: 8.5, color: C.ink, align: AlignmentType.CENTER }), pW[0]),
    cell(txt(pt.titre, { size: 8.5 }), pW[1]), cell(txt(pt.kind, { size: 8.5, color: C.ink2 }), pW[2]),
    cell(lignes.filter(l => l.points.includes(n)).map(l => txt(lab(l), { size: 8 })), pW[3]),
  ]); })] }));

// ---------------------------------------------------------------- 5. garde-fous
A.push(h1('5', 'Règles communes à tous les tableaux'));
A.push(...bullets(AN.GARDE_FOUS.map(g => g.regle), { size: 9.5 }));
A.push(body([t(`Les ${L(CT.COMPTES.indicateurs)} indicateurs de pilotage des logigrammes et les six indicateurs de bout en bout sont répartis par maillon et par famille dans le document Architecture analytique ; l'étape où chacun se mesure figure dans le document de son logigramme.`, { size: 9.5, color: C.ink2 })], { before: 80 }));

const doc = new Document({ creator: CFG.proposedBy, title: CFG.title, styles: K.docStyles(),
  sections: [{ properties: K.secProps(K.A4), ...K.hf(W, CFG), children: A }] });
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('✔', path.basename(OUT), Math.round(buf.length / 1024) + ' Ko', '·', lignes.length, 'tableaux,', pts.length, 'points'); });
