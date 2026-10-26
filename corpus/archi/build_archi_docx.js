#!/usr/bin/env node
'use strict';
/**
 * SENTINEL DEFENSE — Capability Architecture, première étape.
 * Word A4 paysage dans la charte du corpus ; les deux diagrammes sur des pages A3 paysage.
 *
 *   node build_archi_docx.js
 */
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, Header, Footer, PageNumber,
  WidthType, ShadingType, BorderStyle, AlignmentType, VerticalAlign, ImageRun, PageOrientation,
  PageBreak, HeadingLevel, TabStopType, convertInchesToTwip, convertMillimetersToTwip,
} = require('docx');
const CT = require('./content.js');
const { notes: RESERVES } = require('../reserves.js');
// Les dénombrements imprimés sont lus dans les exports du générateur, jamais recopiés : ce document
// a porté « 22 logigrammes » et « 320 services » pendant cinq jours après l'ajout de trois logigrammes.
const { dumps: DUMPS } = require('./map_services.js').build();
const N_WF = CT.MATRIX.length;
const GRAPHE = require('../graph/graph.json');
const N_CAP = CT.L1.length;
const NB_SOUS = Object.values(CT.L2).map(v => v.length);
const DECISIONS = require('./decisions_content.js').DECISIONS;
const N_SVC = Object.values(DUMPS).reduce((a, d) => a + d.services.length, 0);

const OUT = path.join(__dirname, 'SENTINEL_DEFENSE_Capability_Architecture_Etape1.docx');
const CFG = {
  title: 'Capability Architecture SENTINEL DEFENSE',
  subtitle: 'Première étape : Capability Map de niveau 1, décomposition de niveau 2, traçabilité des logigrammes, dépendances et points à valider',
  version: 'v1.0', classification: 'DIFFUSION RESTREINTE',
  org: 'SENTINEL DEFENSE  ·  DIRECTION DE LA TRANSFORMATION DATA', orgShort: 'SENTINEL DEFENSE',
  proposedBy: 'HIDIYA', proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle',
  date: GRAPHE.meta.corpus,
};

// ---- palette du corpus --------------------------------------------------
const C = {
  ink: '0B1220', ink2: '1F2937', muted: '64748B', muted2: '94A3B8', line: 'D8DEE6', white: 'FFFFFF', bg: 'F3F5F8',
  core: { fill: 'EEF2F5', stroke: '566573', badge: '566573', band: 'E2E8EE' },
  habil: { fill: 'D9EAD3', stroke: '38761D', badge: '2F6B23', band: 'DCEFD9' },
  gov: { fill: 'F4DDD8', stroke: '990000', badge: '8C0000', band: 'F4DDD8' },
  learn: { fill: 'FBF0C4', stroke: 'A16207', badge: 'A16207', band: 'FBF0C4' },
  accent: 'B45F06',
};
const TYPE_PAL = { 'Cœur de mission': C.core, 'Habilitante': C.habil, 'Transverse': C.gov };
const CS_PAL = (id) => id === 'CS03' ? C.habil : id === 'CS09' ? C.gov : id === 'CS10' ? C.learn : C.core;
const FONT = 'Bell MT';

// ---- pages ---------------------------------------------------------------
const A4 = { w: 11906, h: 16838 }, A3 = { w: 16838, h: 23811 };
const MARG = { top: convertMillimetersToTwip(30), bottom: convertMillimetersToTwip(20), left: convertMillimetersToTwip(15), right: convertMillimetersToTwip(15) };
const A4L_W = A4.h - MARG.left - MARG.right;   // largeur utile A4 paysage
const A3L_W = A3.h - MARG.left - MARG.right;   // largeur utile A3 paysage

// ---- helpers -------------------------------------------------------------
const t = (text, o = {}) => new TextRun({
  text, font: FONT, size: Math.round((o.size || 10) * 2), bold: !!o.bold, italics: !!o.italic,
  color: o.color || C.ink2, ...(o.fill ? { shading: { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } } : {}),
  ...(o.spacing ? { characterSpacing: o.spacing } : {}),
});
const p = (runs, o = {}) => new Paragraph({
  children: Array.isArray(runs) ? runs : [runs],
  alignment: o.align || AlignmentType.LEFT,
  spacing: { before: o.before ?? 0, after: o.after ?? 80, line: o.line ?? 264 },
  ...(o.keepNext ? { keepNext: true } : {}),
  ...(o.border ? { border: o.border } : {}),
  ...(o.shading ? { shading: { type: ShadingType.CLEAR, fill: o.shading, color: 'auto' } } : {}),
  ...(o.indent ? { indent: o.indent } : {}),
  ...(o.heading ? { heading: o.heading } : {}),
});
const bd = (color, size = 4) => ({ style: BorderStyle.SINGLE, size, color });
const NOB = { top: bd('FFFFFF', 0), bottom: bd('FFFFFF', 0), left: bd('FFFFFF', 0), right: bd('FFFFFF', 0) };
const TABLE_NOB = { top: bd('FFFFFF', 0), bottom: bd('FFFFFF', 0), left: bd('FFFFFF', 0), right: bd('FFFFFF', 0), insideHorizontal: bd('FFFFFF', 0), insideVertical: bd('FFFFFF', 0) };
const cell = (children, width, o = {}) => new TableCell({
  children: Array.isArray(children) ? children : [children],
  width: { size: width, type: WidthType.DXA },
  ...(o.fill ? { shading: { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } } : {}),
  borders: o.borders || { top: bd(C.line), bottom: bd(C.line), left: bd(C.line), right: bd(C.line) },
  verticalAlign: o.valign || VerticalAlign.TOP,
  margins: o.margins || { top: 70, bottom: 70, left: 90, right: 90 },
  ...(o.span ? { columnSpan: o.span } : {}),
});
const row = (children, o = {}) => new TableRow({ cantSplit: true, ...(o.header ? { tableHeader: true } : {}), children });

function h1(num, text) {
  return [
    new Paragraph({ children: [t(`${num}   `, { size: 15, bold: true, color: C.accent }), t(text, { size: 15, bold: true, color: C.ink })],
      heading: HeadingLevel.HEADING_1, spacing: { before: 320, after: 160 }, keepNext: true,
      border: { bottom: { style: BorderStyle.SINGLE, size: 10, color: C.accent, space: 6 } } }),
  ];
}
function h2(num, text) {
  return new Paragraph({ children: [t(`${num}   `, { size: 12, bold: true, color: C.accent }), t(text, { size: 12, bold: true, color: C.ink })],
    heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 100 }, keepNext: true });
}
function body(runs, o = {}) { return p(runs, { after: 120, align: AlignmentType.JUSTIFIED, ...o, line: 360 }); } // texte courant : interligne 1,5
function richPara(parts) {
  // ['texte', 'gras', 'texte', ...] : les éléments d'indice impair sont en gras
  return body(parts.map((s, i) => t(s, { size: 10.5, bold: i % 2 === 1, color: i % 2 === 1 ? C.ink : C.ink2 })));
}
function badge(text, pal, size = 9) {
  return t(` ${text} `, { size, bold: true, color: C.white, fill: pal.badge });
}
function headRow(labels, widths, o = {}) {
  return row(labels.map((l, i) => cell(p(t(l, { size: 8.5, bold: true, color: C.white, spacing: 6 }), { after: 0, line: 240 }), widths[i],
    { fill: C.ink2, valign: VerticalAlign.CENTER, borders: { top: bd(C.ink2), bottom: bd(C.ink2), left: bd(C.ink2), right: bd(C.ink2) } })), { header: true });
}
function widths(total, pct) { const w = pct.map(x => Math.round(total * x / 100)); w[w.length - 1] += total - w.reduce((a, b) => a + b, 0); return w; }
function txt(s, o = {}) { return p(t(s, { size: o.size || 9, color: o.color || C.ink2, italic: o.italic, bold: o.bold }), { after: 0, line: o.line || 250 }); }
function bullets(items, o = {}) {
  return items.map(it => p([t('•  ', { size: o.size || 9, color: C.accent }), t(it, { size: o.size || 9, color: C.ink2 })], { after: 30, line: 360, indent: { left: 140, hanging: 140 } }));
}
function image(file, widthPx, heightPx) {
  // Paragraphe sans interligne imposé : un « line » explicite fait clipper l'image par LibreOffice.
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 120 },
    children: [new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: widthPx, height: heightPx } })] });
}
function band(text, pal, width) {
  return new Table({ columnWidths: [width], width: { size: width, type: WidthType.DXA }, borders: TABLE_NOB,
    rows: [row([cell(p(t(text, { size: 9.5, bold: true, color: pal.badge, spacing: 4 }), { after: 0, line: 250 }), width,
      { fill: pal.band, margins: { top: 60, bottom: 60, left: 120, right: 120 }, borders: { top: bd(pal.stroke, 8), bottom: NOB.bottom, left: NOB.left, right: NOB.right } })])] });
}

// ---- en-tête / pied ------------------------------------------------------
// docx-js : le paragraphe avec tabStops doit être construit avec l'option — on l'ajoute via une fabrique dédiée
function pTabs(runs, o) { return new Paragraph({ children: runs, spacing: { before: o.before ?? 0, after: o.after ?? 0 }, border: o.border, tabStops: o.tabStops }); }
// remplacer p(...) des en-têtes/pieds par pTabs (p ne transmet pas tabStops)
const headerFor = (width) => {
  const a = Math.round(width * 0.5), b = Math.round(width * 0.22), c = width - a - b;
  return new Header({ children: [
    new Table({ columnWidths: [a, b, c], width: { size: width, type: WidthType.DXA }, borders: TABLE_NOB, rows: [row([
      cell(p(t(CFG.org, { size: 7.5, bold: true, color: C.muted, spacing: 8 }), { after: 0 }), a, { borders: NOB, valign: VerticalAlign.CENTER }),
      cell(p(t(`  ${CFG.classification}  `, { size: 7.5, bold: true, color: C.white, fill: C.ink, spacing: 12 }), { after: 0, align: AlignmentType.CENTER }), b, { borders: NOB, valign: VerticalAlign.CENTER }),
      cell(p([t('Proposé par ', { size: 7.5, color: C.muted }), t(CFG.proposedBy, { size: 8.5, bold: true, color: C.ink })], { after: 0, align: AlignmentType.RIGHT }), c, { borders: NOB, valign: VerticalAlign.CENTER }),
    ])] }),
    pTabs([t(CFG.title, { size: 9.5, bold: true, color: C.ink }), t(`\t${CFG.version}`, { size: 8, bold: true, color: C.accent })],
      { before: 60, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: C.accent, space: 4 } }, tabStops: [{ type: TabStopType.RIGHT, position: width }] }),
  ] });
};
const footerFor = (width) => new Footer({ children: [ pTabs([
  t(CFG.orgShort, { size: 7.5, bold: true, color: C.ink }), t(`  ·  ${CFG.title}  ·  ${CFG.version}  ·  Proposé par `, { size: 7.5, color: C.muted }),
  t(CFG.proposedBy, { size: 7.5, bold: true, color: C.ink }), t(`  -  ${CFG.proposedByDesc}`, { size: 7.5, color: C.muted, italic: true }),
  t('\tPage ', { size: 7.5, bold: true, color: C.accent }),
  new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 15, bold: true, color: C.ink }),
  t(' / ', { size: 7.5, color: C.muted }), new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 15, bold: true, color: C.ink }),
], { before: 40, border: { top: { style: BorderStyle.SINGLE, size: 6, color: C.line, space: 6 } }, tabStops: [{ type: TabStopType.RIGHT, position: width }] }) ] });

// =========================================================================
// SECTION A — titre, synthèse, capability map (tableau)
// =========================================================================
const W = A4L_W;
const A = [];

// bloc de titre
A.push(p(t('CAPABILITY ARCHITECTURE', { size: 11, bold: true, color: C.accent, spacing: 40 }), { after: 200, before: 200, line: 360 }));
A.push(p(t('SENTINEL DEFENSE', { size: 30, bold: true, color: C.ink }), { after: 60, before: 120, line: 360 }));
A.push(p(t('Quelles capacités souveraines l\'État acquiert-il grâce à SENTINEL DEFENSE ?', { size: 14, italic: true, color: C.muted }), { after: 200 }));
A.push(p(t(CFG.subtitle, { size: 10.5, color: C.ink2 }), { after: 120 }));
A.push(p([t('Version ', { size: 9, color: C.muted }), t(CFG.version, { size: 9, bold: true, color: C.ink }), t('    ·    ', { size: 9, color: C.muted2 }),
  t(CFG.date, { size: 9, color: C.ink }), t('    ·    ', { size: 9, color: C.muted2 }), t(CFG.classification, { size: 9, bold: true, color: C.ink }),
  t('    ·    Statut : ', { size: 9, color: C.muted }), t('proposition, à valider par l\'institution', { size: 9, bold: true, color: C.accent })], { after: 240 }));

// cartouche des quatre niveaux
const lvlW = widths(W, [25, 25, 25, 25]);
A.push(new Table({ columnWidths: lvlW, width: { size: W, type: WidthType.DXA }, borders: TABLE_NOB, rows: [row([
  ['Niveau 1', 'Capacités souveraines', `${N_CAP} capacités formulées en effets opérationnels et en souveraineté. Le présent document.`, C.core],
  ['Niveau 2', 'Sous-capacités', `Entre ${Math.min(...NB_SOUS)} et ${Math.max(...NB_SOUS)} par capacité, formulées comme des résultats. Le présent document.`, C.core],
  ['Niveau 3', 'Logigrammes opérationnels', `${N_WF} documents A3 produits : réalisations qui supportent les capacités.`, C.habil],
  ['Niveau 4', 'Services habilitants', `${N_SVC} services SENTINEL DEFENSE : colonne de droite des logigrammes. Seul niveau où apparaissent les technologies.`, C.learn],
].map(([a, b, c, pal], i) => cell([
  p(t(a, { size: 8, bold: true, color: pal.badge, spacing: 10 }), { after: 30 }),
  p(t(b, { size: 10.5, bold: true, color: C.ink }), { after: 50 }),
  p(t(c, { size: 8.5, color: C.ink2 }), { after: 0, line: 240 }),
], lvlW[i], { fill: pal.fill, margins: { top: 110, bottom: 110, left: 140, right: 140 }, borders: { top: bd(pal.stroke, 12), bottom: bd(pal.stroke, 4), left: bd(pal.stroke, 4), right: bd(pal.stroke, 4) } }))
)] }));
A.push(p(t('', { size: 4 }), { after: 200 }));

// 1. synthèse exécutive
A.push(...h1('1', 'Synthèse exécutive : de la Business Process Architecture à la Capability Architecture'));
for (const parts of CT.SYNTHESE) A.push(richPara(parts));

// 2. capability map niveau 1
A.push(new Paragraph({ children: [new PageBreak()] }));
A.push(...h1('2', 'Capability Map de niveau 1 : les dix capacités souveraines'));
A.push(body(t('Chaque capacité est identifiée CS01 à CS10 - préfixe distinct des références « Capacité Cnn » qui désignent, dans les documents de logigramme, les services habilitants de niveau 4. Le type distingue les capacités de cœur de mission, la capacité habilitante et les deux capacités transverses. Les effets sont extraits des valeurs ajoutées énoncées dans les logigrammes qui réalisent la capacité.', { size: 10, color: C.ink2 })));
const l1W = widths(W, [5, 17, 26, 8, 16, 28]);
const l1Rows = [headRow(['Id', 'Capacité souveraine', 'Objectif stratégique', 'Type', 'Bénéficiaires', 'Principaux effets opérationnels'], l1W)];
for (const c of CT.L1) {
  const pal = TYPE_PAL[c.type];
  l1Rows.push(row([
    cell(p(badge(c.id, pal, 9), { after: 0 }), l1W[0], { fill: pal.fill, valign: VerticalAlign.TOP }),
    cell([txt(c.nom, { bold: true, size: 9.5, color: C.ink }), p(t(c.workflows.map(w => w).join(' · '), { size: 7.5, color: C.muted, italic: true }), { before: 50, after: 0 })], l1W[1]),
    cell(txt(c.objectif), l1W[2]),
    cell(p(t(c.type, { size: 8.5, bold: true, color: pal.badge }), { after: 0 }), l1W[3], { fill: pal.fill }),
    cell(txt(c.beneficiaires), l1W[4]),
    cell(bullets(c.effets, { size: 8.5 }), l1W[5]),
  ]));
}
A.push(new Table({ columnWidths: l1W, width: { size: W, type: WidthType.DXA }, rows: l1Rows }));
A.push(p(t(RESERVES.Capability, { size: 8.5, italic: true, color: C.muted }), { before: 100, after: 0, line: 360 }));
A.push(p(t("Les durées citées dans les effets (« en quelques secondes », « en quelques heures ») sont des objectifs : elles se confirment par les lignes de base mesurées pendant la Phase 0 (point d'architecture 22).", { size: 8.5, italic: true, color: C.muted }), { before: 60, after: 0, line: 360 }));

// =========================================================================
// SECTION B — diagramme capability map (A3 paysage)
// =========================================================================
const B = [];
B.push(...h1('3', 'Capability Map : représentation graphique'));
// la légende du visuel a été retirée dans le document remis (retouche faite dans Word, reportée ici)
{
  const px = Math.round((A3L_W / 1440) * 96);       // largeur utile en pixels (96 dpi)
  const png = fs.readFileSync(path.join(__dirname, 'capability_map_exec.png'));
  B.push(image(path.join(__dirname, 'capability_map_exec.png'), px, Math.round(px * png.readUInt32BE(20) / png.readUInt32BE(16))));
}

// =========================================================================
// SECTION C — niveau 2 + matrice (A4 paysage)
// =========================================================================
const Cc = [];
Cc.push(...h1('4', 'Décomposition de niveau 2 : sous-capacités'));
Cc.push(body(t('Chaque sous-capacité est formulée comme un résultat attendu ; aucune technologie n\'y figure. La colonne de droite indique les logigrammes qui la réalisent, avec les étapes concernées. Aucune sous-capacité n\'est sans logigramme ; CS09.7 reste diffuse (présente comme service habilitant dans plusieurs logigrammes sans constituer un processus) et la carte le dit.', { size: 10, color: C.ink2 })));
const l2W = widths(W, [7, 27, 41, 25]);
for (const c of CT.L1) {
  const pal = CS_PAL(c.id);
  Cc.push(p(t('', { size: 4 }), { after: 60 }));
  Cc.push(band(`${c.id}  ·  ${c.nom}  ·  ${c.type}`, pal, W));
  const rows = [headRow(['Id', 'Sous-capacité', 'Description synthétique', 'Logigrammes existants associés'], l2W)];
  for (const s of CT.L2[c.id]) {
    const missing = /Aucun logigramme/.test(s.wf);
    rows.push(row([
      cell(p(t(s.id, { size: 8.5, bold: true, color: pal.badge }), { after: 0 }), l2W[0], { fill: pal.fill }),
      cell(txt(s.nom, { bold: true, size: 9, color: C.ink }), l2W[1]),
      cell(txt(s.desc), l2W[2]),
      cell(txt(s.wf, { italic: missing, color: missing ? C.gov.badge : C.ink2 }), l2W[3], missing ? { fill: 'FDF2F0' } : {}),
    ]));
  }
  Cc.push(new Table({ columnWidths: l2W, width: { size: W, type: WidthType.DXA }, rows }));
}

Cc.push(new Paragraph({ children: [new PageBreak()] }));
Cc.push(...h1('5', 'Matrice de traçabilité : du logigramme aux contrôles, par capacité, sous-capacités, acteurs et produits'));
Cc.push(body(t(`Les ${N_WF} logigrammes sont rattachés, dans l'ordre des capacités. Les acteurs sont extraits des descriptions d\'étapes ; les contrôles reprennent les étapes marquées « gouvernance », « contrôle humain », les décisions et les boucles de chaque source. Les rattachements ambigus sont signalés en italique sous le nom du logigramme.`, { size: 10, color: C.ink2 })));
const mW = widths(W, [12, 5, 9, 7, 15, 16, 14, 22]);
const mRows = [headRow(['Logigramme', 'CS', 'Sous-capacités', 'Contrib.', 'Acteurs concernés', 'Produits / résultats', 'Données sensibles', 'Contrôles humains et de sécurité'], mW)];
// sous-capacités de la capacité principale dont la plage cite ce logigramme (L2) : la matrice doit les citer toutes
// CS09.7 reste diffuse : portée par des services habilitants, sans processus propre ; elle n'est pas attendue ici
const sousDe = (m) => CT.L2[m.cs].filter(x => !/services habilitants/.test(x.wf || '')).filter(x => (x.wf || '').split(';').some(r => r.trim().startsWith(m.wf + ' '))).map(x => x.id);
const citees = (txt) => { const r = []; for (const g of txt.split('·')) { const a = g.match(/CS(\d\d)\.(\d)(?:\s*à\s*CS\d\d\.(\d))?/); if (a) for (let i = +a[2]; i <= +(a[3] || a[2]); i++) r.push(`CS${a[1]}.${i}`); } return r; };
for (const m of CT.MATRIX) { const att = sousDe(m), ecr = citees(m.sous); const manque = att.filter(x => !ecr.includes(x)), trop = ecr.filter(x => !att.includes(x)); if (manque.length || trop.length) throw new Error(`matrice, ${m.wf} : sous-capacités ${m.sous} ; attendues d'après L2 : ${att.join(' · ')}`); }
const ORDRE_CS = CT.L1.map(c => c.id);
const MATRICE = CT.MATRIX.map((m, i) => ({ m, i })).sort((a, b) => ORDRE_CS.indexOf(a.m.cs) - ORDRE_CS.indexOf(b.m.cs) || a.i - b.i).map(x => x.m);
for (const m of MATRICE) {
  const pal = CS_PAL(m.cs);
  const wfCell = [txt(m.titre, { bold: true, size: 8.5, color: C.ink }), p(t(m.wf, { size: 7.5, color: C.muted }), { after: 0 })];
  if (m.note) wfCell.push(p(t(m.note, { size: 7.5, italic: true, color: C.gov.badge }), { before: 50, after: 0, line: 230 }));
  mRows.push(row([
    cell(wfCell, mW[0]),
    cell(p(badge(m.cs, pal, 8), { after: 0 }), mW[1], { fill: pal.fill }),
    cell(txt(m.sous, { size: 8 }), mW[2]),
    cell(txt(m.contrib, { size: 8 }), mW[3]),
    cell(txt(m.acteurs, { size: 8 }), mW[4]),
    cell(txt(m.produits, { size: 8 }), mW[5]),
    cell(txt(m.donnees, { size: 8 }), mW[6]),
    cell(txt(m.controles, { size: 8 }), mW[7]),
  ]));
}
Cc.push(new Table({ columnWidths: mW, width: { size: W, type: WidthType.DXA }, rows: mRows }));

// =========================================================================
// SECTION D — dépendances (A3 paysage)
// =========================================================================
const D = [];
D.push(...h1('6', 'Dépendances entre capacités'));
D.push(body([t('La carte se lit de gauche à droite, du besoin exprimé à l\'action exécutée ; le cycle se referme par des boucles, toutes tracées ici. La principale ramène la validation à l\'orientation : une information collectée, qualifiée, structurée puis validée revient évaluer la couverture du besoin, qui est restitué ou relancé. ', { size: 10, color: C.ink2 }), t('Trait plein : produit consommé en aval. Pointillé : orientation ou boucle de retour. Le cadre CS09 signifie que la gouvernance et la sécurité s\'appliquent à chaque étape de chaque capacité ; CS10 est alimentée par les résultats de toutes les capacités et restitue référentiels, règles et modèles.', { size: 10, color: C.ink2 })]));
{
  const px = Math.round((A3L_W / 1440) * 96);
  // proportions lues dans le PNG : un rapport écrit en dur a écrasé ce schéma quand il a changé de taille
  const png = fs.readFileSync(path.join(__dirname, 'dependencies.png'));
  D.push(image(path.join(__dirname, 'dependencies.png'), px, Math.round(px * png.readUInt32BE(20) / png.readUInt32BE(16))));
}
const dW = widths(A3L_W, [12, 14, 10, 64]);
const dRows = [headRow(['De', 'Vers', 'Nature', 'Ce qui circule'], dW)];
const NAT = { produit: 'Produit aval', socle: 'Socle', orientation: 'Orientation', retour: 'Boucle de retour', transverse: 'Transverse' };
for (const d of CT.DEPS) dRows.push(row([
  cell(txt(d.de, { bold: true, size: 9, color: C.ink }), dW[0]), cell(txt(d.vers, { bold: true, size: 9, color: C.ink }), dW[1]),
  cell(txt(NAT[d.nature], { size: 8.5, color: d.nature === 'transverse' ? C.gov.badge : d.nature === 'retour' ? C.learn.badge : C.ink2, bold: true }), dW[2]),
  cell(txt(d.quoi, { size: 9 }), dW[3]),
]));
D.push(p(t('', { size: 4 }), { after: 100 }));
D.push(new Table({ columnWidths: dW, width: { size: A3L_W, type: WidthType.DXA }, rows: dRows }));

// =========================================================================
// SECTION E — points à valider + annexes (A4 paysage)
// =========================================================================
const E = [];
E.push(...h1('7', 'Points d\'architecture : questions ouvertes et décisions prises'));
E.push(body(t('Les points ci-dessous sont classés par nature : arbitrage à rendre, hypothèse retenue à confirmer, manque identifié, information à établir avec les parties prenantes, décision déjà prise. Aucun ne bloque la validation de la carte ; plusieurs conditionnent le contenu des fiches CS01 à CS10.', { size: 10, color: C.ink2 })));
const KIND_PAL = { 'Arbitrage': C.learn, 'Hypothèse': C.core, 'Manque': C.gov, 'À confirmer': C.core, 'Décision prise': C.habil };
const pW = widths(W, [4, 11, 30, 55]);
const pRows = [headRow(['N°', 'Nature', 'Point', 'Détail et proposition'], pW)];
CT.POINTS.forEach((pt, i) => {
  const pal = KIND_PAL[pt.kind];
  pRows.push(row([
    cell(txt(String(i + 1), { bold: true, size: 9, color: C.ink }), pW[0]),
    cell(p(badge(pt.kind, pal, 8), { after: 0 }), pW[1], { fill: pal.fill }),
    cell(txt(pt.titre, { bold: true, size: 9, color: C.ink }), pW[2]),
    cell(txt(pt.detail), pW[3]),
  ]));
});
E.push(new Table({ columnWidths: pW, width: { size: W, type: WidthType.DXA }, rows: pRows }));
{
  const par = (k) => CT.POINTS.map((pt, i) => [pt, i + 1]).filter(([pt]) => pt.kind === k).map(([, n]) => n);
  const liste = (ns) => ns.length > 1 ? ns.slice(0, -1).join(', ') + ' et ' + ns[ns.length - 1] : String(ns[0]);
  const fiches = DECISIONS.map(d => d.point);
  const phrases = [
    `Ce document se lit avec les dix fiches détaillées (étape 2), les dix flux de capacité, le modèle d'exploitation agentique et l'architecture analytique, qui rattachent les ${N_SVC} services habilitants (niveau 4).`,
    `Sont tranchés les points ${liste(par('Décision prise'))}.`,
    `Restent ouverts : les arbitrages ${liste(par('Arbitrage'))} ; l'hypothèse ${liste(par('Hypothèse'))} ; les manques ${liste(par('Manque'))} ; les points à confirmer ${liste(par('À confirmer'))}, à établir avec l'autorité de sécurité, les unités de terrain et la direction de la transformation.`,
    `Les points ${liste(fiches)}, qui relèvent de la doctrine de l'institution, font chacun l'objet d'une fiche de décision.`,
  ];
  E.push(p(t(phrases.join(' '), { size: 9.5, bold: true, color: C.ink }), { before: 160, after: 0, line: 360 }));
}

// annexe A — source Mermaid
E.push(new Paragraph({ children: [new PageBreak()] }));
E.push(...h1('A', 'Annexe : sources Mermaid des diagrammes'));
E.push(body(t('Sources complètes, exportables en SVG ou PNG (mermaid-cli, ou tout éditeur compatible). Le style, la palette et la légende sont définis dans la source.', { size: 10, color: C.ink2 })));
for (const [label, file] of [['A.1  Capability Map : niveau 1', 'capability_map.mmd'], ['A.2  Dépendances entre capacités', 'dependencies.mmd']]) {
  E.push(h2('', label));
  const src = fs.readFileSync(path.join(__dirname, file), 'utf8').split('\n');
  const codeRows = src.map(line => row([cell(new Paragraph({ children: [new TextRun({ text: line || ' ', font: 'Consolas', size: 14, color: C.ink2 })], spacing: { before: 0, after: 0, line: 220 } }), W,
    { fill: C.bg, borders: NOB, margins: { top: 0, bottom: 0, left: 160, right: 160 } })]));
  E.push(new Table({ columnWidths: [W], width: { size: W, type: WidthType.DXA }, borders: TABLE_NOB, rows: codeRows }));
  E.push(p(t('', { size: 4 }), { after: 120 }));
}

// =========================================================================
// ASSEMBLAGE
// =========================================================================
const secProps = (pg, w) => ({
  page: { size: { width: pg.w, height: pg.h, orientation: PageOrientation.LANDSCAPE }, margin: { ...MARG, header: convertMillimetersToTwip(10), footer: convertMillimetersToTwip(10) } },
});
const hf = (w) => ({ headers: { default: headerFor(w) }, footers: { default: footerFor(w) } });

const doc = new Document({
  creator: CFG.proposedBy, title: CFG.title,
  styles: { default: { document: { run: { font: FONT, size: 20, color: C.ink2 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 30, bold: true, color: C.ink }, paragraph: { outlineLevel: 0 } },
      { id: 'Heading2', name: 'heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 24, bold: true, color: C.ink }, paragraph: { outlineLevel: 1 } },
    ] },
  sections: [
    { properties: secProps(A4, A4L_W), ...hf(A4L_W), children: A },
    { properties: secProps(A3, A3L_W), ...hf(A3L_W), children: B },
    { properties: secProps(A4, A4L_W), ...hf(A4L_W), children: Cc },
    { properties: secProps(A3, A3L_W), ...hf(A3L_W), children: D },
    { properties: secProps(A4, A4L_W), ...hf(A4L_W), children: E },
  ],
});

Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('✔', path.basename(OUT), Math.round(buf.length / 1024) + ' Ko'); });
