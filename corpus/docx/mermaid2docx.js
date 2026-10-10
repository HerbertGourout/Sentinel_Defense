#!/usr/bin/env node
'use strict';
/**
 * mermaid2docx.js — Génère un Word (A3 portrait, 2 colonnes) à partir d'un flowchart Mermaid
 * du type « processus métier + capacités SENTINEL DEFENSE ».
 *
 * Usage :
 *   node mermaid2docx.js input.mmd output.docx [config.json] [--title "…"] [--subtitle "…"] [--version v1.0]
 *
 * Le Mermaid attendu :
 *   - nœuds métier      : ID["N. Titre<br/><small>description</small>"]
 *   - nœuds décision    : ID{"N. Question"}
 *   - nœuds Sentinel    : ID["SENTINEL DEFENSE<br/><b>Titre</b><br/>• puce…<br/><b>Valeur ajoutée</b><br/>texte"]
 *   - flux métier       : A --> B   |   A -->|label| B
 *   - enrichissement    : A -.-> SX
 *   - classes           : class A,B business;  class M human;  class C,K decision;  class SB,… sentinel;
 *   - légende           : subgraph LEGEND … end (LG1..LGn avec classes legend*)
 *
 * Les informations invariables (organisation, classification, titre, version, auteur, pagination)
 * sont placées dans l'EN-TÊTE et le PIED DE PAGE Word — répétés automatiquement sur chaque page.
 */
const fs = require('fs');
const path = require('path');
const docx = require('docx');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, Header, Footer, PageNumber,
  WidthType, ShadingType, BorderStyle, AlignmentType, VerticalAlign, TabStopType, convertInchesToTwip,
} = docx;
// jszip est une dépendance de docx : on la résout depuis docx, qu'elle soit imbriquée (node_modules/docx/node_modules)
// ou remontée à la racine (node_modules/jszip) selon la version de npm.
const JSZip = require(require.resolve('jszip', { paths: [path.dirname(require.resolve('docx'))] }));
// reserves du corpus : meme texte au document, au graphe et a l'ecran (voir ../reserves.js)
const { notes: RESERVES } = require(path.join(__dirname, '..', 'reserves.js'));

// =====================================================================
// CONFIG PAR DÉFAUT (surchargée par config.json puis par --flags)
// =====================================================================
const DEFAULT_CFG = {
  title: 'Logigramme SENTINEL DEFENSE',
  subtitle: '',
  org: 'SENTINEL DEFENSE  ·  DIRECTION DE LA TRANSFORMATION DATA',
  orgShort: 'SENTINEL DEFENSE',
  version: 'v1.0',
  classification: 'DIFFUSION RESTREINTE',
  proposedBy: 'HIDIYA',
  proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle',
  sentinelLabel: 'SENTINEL DEFENSE',
  leftColumnTitle: 'PROCESSUS MÉTIER',
  rightColumnTitle: 'CAPACITÉS SENTINEL DEFENSE',
  legendNote: "Les références Capacité C01, C02… identifient chaque capacité SENTINEL DEFENSE et permettent d'y renvoyer depuis les autres documents du corpus. "
    + 'Le contrôle humain reste souverain à chaque décision.',
  zones: [],            // [{ label:'ZONE 1 · …', at:'A' }]  → bande de zone insérée AVANT le nœud 'at'
  showEndBand: true,
  keepBands: false,     // true : chaque bande (zone, décision, convergence) reste solidaire de la ligne qui la suit
  endBandText: null,    // texte de la bande de fin ; null → « Fin du flux — <dernier nœud> »
  // Interligne du grand titre. Sans lineRule, Word lit « auto » (multiple) et LibreOffice « exact »
  // (twips) : un titre sur deux lignes se chevauche dans LibreOffice. Un titre long doit donc
  // demander { titleLine: 240, titleLineRule: 'auto' } — même rendu dans les deux logiciels.
  titleLine: 300,
  titleLineRule: null,
  // Vocabulaire du document. Les valeurs par défaut sont celles des logigrammes ; une autre famille
  // de documents (flux de capacité, par exemple) les surcharge sans toucher au générateur.
  stepWord: 'Étape',               // « Étape 5 · … » dans les renvois
  decisionWord: 'Décision',        // « Décision 7 · … » dans les renvois
  linkVerb: 'Enrichit',            // ligne de renvoi de la carte : « Enrichit → Étape N »
  linkLine: true,                  // false : pas de ligne de renvoi (carte toujours en face de son unique étape)
  cardLabel: 'Capacité',           // pastille de la carte : « Capacité C01 »
  cardRefPrefix: 'C',              // préfixe de la référence : C01, C02…
  valueLabel: 'Valeur ajoutée',    // marqueur et libellé du bloc de valeur de la carte
  stepNumPattern: '^(\\d+[A-Za-z]?)\\.?\\s+(.*)$',   // extraction du numéro d'étape dans le titre
  statsLabels: { steps: 'étapes', cards: 'capacités', decision: 'décision', paths: 'parcours' },
  statsLine: null,                 // ligne de statistiques imposée ; null → calculée avec statsLabels
  guide: {
    read: 'se lit de haut en bas, étape après étape',
    link: "la capacité SENTINEL qui enrichit l'étape",
    decision: 'point de décision',
    num: "numéro d'étape",
  },
  mergeBandText: "Tous les parcours rejoignent l'étape ",   // suivi de « N · Titre »
};

// =====================================================================
// CLI
// =====================================================================
const argv = process.argv.slice(2);
if (argv.length < 2) {
  console.error('usage: node mermaid2docx.js input.mmd output.docx [config.json] [--title "…"] [--subtitle "…"] [--version v1.0]');
  process.exit(1);
}
const [inPath, outPath] = argv;
const cfg = { ...DEFAULT_CFG };
for (let i = 2; i < argv.length; i++) {
  const a = argv[i];
  if (a.endsWith('.json')) Object.assign(cfg, JSON.parse(fs.readFileSync(a, 'utf8')));
  else if (a.startsWith('--')) cfg[a.slice(2)] = argv[++i];
}
// Les objets de vocabulaire se complètent clé par clé : une config n'a pas à tout redéfinir.
cfg.statsLabels = { ...DEFAULT_CFG.statsLabels, ...(cfg.statsLabels || {}) };
cfg.guide = { ...DEFAULT_CFG.guide, ...(cfg.guide || {}) };
const STEP_NUM_RE = new RegExp(cfg.stepNumPattern);
const VALUE_RE = new RegExp('^' + cfg.valueLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ée$/, 'é?e?'), 'i');

// =====================================================================
// PALETTE (classDef Mermaid)
// =====================================================================
const C = {
  ink:'0B1220', ink2:'1F2937', muted:'64748B', muted2:'94A3B8', line:'D8DEE6', white:'FFFFFF', bg:'F3F5F8',
  business: { fill:'EEF2F5', stroke:'566573', badge:'566573', band:'E2E8EE', bandText:'334155' },
  human:    { fill:'D9EAD3', stroke:'38761D', badge:'2F6B23', band:'DCEFD9', bandText:'2F6B23' },
  decision: { fill:'FFF2CC', stroke:'BF9000', badge:'A16207', band:'FBF0C4', bandText:'A16207' },
  sentinel: { fill:'FCE5CD', stroke:'B45F06', badge:'B45F06' },
  governance: { fill:'E6B8AF', stroke:'990000', badge:'8C0000', band:'F4DDD8', bandText:'8C0000', desc:'6B2018' },
  security:   { fill:'E6B8AF', stroke:'990000', badge:'8C0000', band:'F4DDD8', bandText:'8C0000', desc:'6B2018' },
  link:     { fill:'D9D2E9', stroke:'674EA7' },
  // entrée d'une capacité / effet souverain produit (documents de flux de capacité)
  effect:   { fill:'DCE6F2', stroke:'1F4E79', badge:'1F4E79', band:'DCE6F2', bandText:'1F4E79' },
};
const BRANCH = [
  { fg:'2F6B23', bg:'D9EAD3' }, { fg:'1155CC', bg:'CFE2F3' }, { fg:'674EA7', bg:'E5D6F1' },
  { fg:'CC0000', bg:'F4CCCC' }, { fg:'0B7285', bg:'D3F0F4' }, { fg:'B45309', bg:'FCE5CD' },
  { fg:'6B4E16', bg:'F1E3B8' }, { fg:'8A1C6C', bg:'F6D5EA' },
];
const FONT = 'Bell MT';

// =====================================================================
// PAGE A3 portrait + colonnes
// =====================================================================
const PAGE_W = 16838, PAGE_H = 23811;
const M_LEFT = convertInchesToTwip(0.5), M_RIGHT = convertInchesToTwip(0.5);
const M_TOP = convertInchesToTwip(1.35), M_BOTTOM = convertInchesToTwip(0.85);
const HDR_DIST = convertInchesToTwip(0.35), FTR_DIST = convertInchesToTwip(0.35);
const CONTENT_W = PAGE_W - M_LEFT - M_RIGHT;
const COL_BIZ = Math.round(CONTENT_W * 0.30), COL_CONN = Math.round(CONTENT_W * 0.065);
const COL_SEN = CONTENT_W - COL_BIZ - COL_CONN;
const COLS = [COL_BIZ, COL_CONN, COL_SEN];

// =====================================================================
// PARSEUR MERMAID
// =====================================================================
const stripTags = (s) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

function parseMermaid(src) {
  // Normalisation des libellés d'arête placés AVANT la flèche :
  //   A -. txt .-> B   =>  A -.->|txt| B
  //   A -- txt --> B   =>  A -->|txt| B
  //   A == txt ==> B   =>  A ==>|txt| B
  const normalize = (l) => l
    .replace(/-\.\s+([^|]+?)\s+\.->/g, (m, x) => '-.->|' + x.trim() + '|')
    .replace(/(?:^|\s)--\s+([^|>-][^|]*?)\s+-->/g, (m, x) => ' -->|' + x.trim() + '|')
    .replace(/(?:^|\s)==\s+([^|>=][^|]*?)\s+==>/g, (m, x) => ' ==>|' + x.trim() + '|');

  // Recollage des libellés étalés sur plusieurs lignes physiques :
  //   SB["SENTINEL DEFENSE
  //
  //   Titre
  //   • puce"]
  // devient une seule ligne logique, les retours étant convertis en <br/>.
  const rawLines = src.split(/\r?\n/);
  const lines = [];
  let buf = null;
  for (const phys of rawLines) {
    if (buf === null) {
      const l = phys.replace(/%%.*$/, '').trim();
      if (!l) continue;
      if ((l.match(/"/g) || []).length % 2 === 1) { buf = l; continue; }
      lines.push(l);
    } else {
      const l = phys.replace(/\s+$/, '');
      buf += '<br/>' + l.trim();
      if ((l.match(/"/g) || []).length % 2 === 1) { lines.push(buf.trim()); buf = null; }
    }
  }
  if (buf !== null) lines.push(buf.trim());
  const nodes = {}, order = [], flow = [], enrich = [], classes = {}, legend = [], shapes = {};
  let inLegend = false;

  const bracketRe = /^([A-Za-z0-9_]+)\s*(\[\[|\(\[|\(\(|\[|\{\{|\{|\()\s*"?([\s\S]*?)"?\s*(\]\]|\]\)|\)\)|\]|\}\}|\}|\))\s*(?::::([A-Za-z0-9_]+))?\s*;?$/;
  const atLabelRe  = /^([A-Za-z0-9_]+)\s*@\{\s*label:\s*"([\s\S]*)"\s*\}\s*(?::::([A-Za-z0-9_]+))?\s*;?$/;
  const atShapeRe  = /^([A-Za-z0-9_]+)\s*@\{\s*shape:\s*([A-Za-z0-9_-]+)\s*\}\s*;?$/;
  const classOnlyRe = /^([A-Za-z0-9_]+):::([A-Za-z0-9_]+)\s*;?$/;

  const addNode = (id, shape, raw) => {
    const rec = { id, shape, raw };
    if (inLegend) { legend.push(rec); return id; }
    if (!nodes[id]) { nodes[id] = rec; order.push(id); }
    else if (raw && !nodes[id].raw) nodes[id].raw = raw;
    return id;
  };

  const declareNode = (seg) => {
    const x = seg.trim();
    if (!x) return null;
    let m = x.match(atLabelRe);
    if (m) { if (m[3]) classes[m[1]] = m[3]; const id = addNode(m[1], 'rect', m[2]); if (nodes[id]) nodes[id].modern = true; return id; }
    m = x.match(bracketRe);
    if (m) { if (m[5]) classes[m[1]] = m[5]; return addNode(m[1], (m[2] === '{' || m[2] === '{{') ? 'decision' : 'rect', m[3]); }
    m = x.match(classOnlyRe);
    if (m) { classes[m[1]] = m[2]; return m[1]; }
    const idm = x.match(/^([A-Za-z0-9_]+)/);
    return idm ? idm[1] : null;
  };

  for (const raw0 of lines) {
    const line = normalize(raw0);
    if (/^(flowchart|graph)\b/i.test(line)) continue;
    if (/^subgraph\b/i.test(line)) { inLegend = /legend/i.test(line); continue; }
    if (/^end\b/i.test(line)) { inLegend = false; continue; }
    if (/^(classDef|style|linkStyle|click|direction)\b/i.test(line)) continue;

    // shape seule : mémorisée, n'écrase pas un libellé déjà lu
    let m = line.match(atShapeRe);
    if (m) { shapes[m[1]] = m[2]; continue; }

    // class A,B,C nom;
    if (/^class\s/i.test(line)) {
      const cm = line.match(/^class\s+([A-Za-z0-9_,\s]+?)\s+([A-Za-z0-9_]+)\s*;?$/);
      if (cm) cm[1].split(',').map(z => z.trim()).filter(Boolean).forEach(id => classes[id] = cm[2]);
      continue;
    }

    // ID:::classe  (ligne seule)
    m = line.match(classOnlyRe);
    if (m) { classes[m[1]] = m[2]; continue; }

    // arêtes
    if (/(-->|-\.->|==>)/.test(line)) {
      const toks = line.split(/\s*(-->|-\.->|==>)\s*/);
      let from = toks[0].split('&').map(z => declareNode(z)).filter(Boolean);
      for (let i = 1; i < toks.length; i += 2) {
        const arrow = toks[i];
        let rhs = toks[i + 1] || '';
        let label = null;
        const lm = rhs.match(/^\|([^|]*)\|\s*([\s\S]*)$/);
        if (lm) { label = lm[1].trim(); rhs = lm[2]; }
        const to = rhs.split('&').map(z => declareNode(z)).filter(Boolean);
        for (const f of from) for (const tt of to) (arrow === '-.->' ? enrich : flow).push({ from: f, to: tt, label });
        from = to;
      }
      continue;
    }

    declareNode(line);
  }

  for (const id of order) {
    if (shapes[id] && shapes[id] !== 'rect') nodes[id].shape = 'decision';
    nodes[id].cls = classes[id] || (nodes[id].shape === 'decision' ? 'decision' : 'business');
  }
  for (const l of legend) l.cls = classes[l.id] || '';
  return { nodes, order, flow, enrich, legend };
}

function parseStep(raw, node = {}) {
  const sm = raw.match(/<small>([\s\S]*?)<\/small>/i);
  let head, desc;
  if (sm) {
    // syntaxe classique : titre puis <small>description</small>
    desc = stripTags(sm[1].replace(/<br\s*\/?>/gi, ' '));
    head = stripTags(raw.replace(/<small>[\s\S]*?<\/small>/i, '').replace(/<br\s*\/?>/gi, ' '));
  } else if (node.modern && node.shape !== 'decision') {
    // syntaxe moderne sans <small> : titre <br> description (une ou plusieurs lignes)
    const segs = raw.split(/<br\s*\/?>/i).map(stripTags).filter(s => s !== '');
    head = segs.shift() || '';
    desc = segs.join(' ');
  } else {
    // décision, ou libellé simple replié sur plusieurs lignes : tout est le titre
    desc = '';
    head = stripTags(raw.replace(/<br\s*\/?>/gi, ' '));
  }
  const nm = head.match(STEP_NUM_RE);
  return nm ? { num: nm[1], title: nm[2].trim(), desc } : { num: '', title: head, desc };
}

function parseSentinel(raw, sentinelLabel) {
  const parts = raw.split(/<br\s*\/?>/i).map(stripTags);
  let title = '', bullets = [], value = [], mode = 'head';
  for (const s of parts) {
    if (!s) continue;
    if (s.toUpperCase() === sentinelLabel.toUpperCase()) continue;
    if (VALUE_RE.test(s)) { mode = 'value'; continue; }
    if (/^[•·\-]\s*/.test(s)) { bullets.push(s.replace(/^[•·\-]\s*/, '')); mode = 'bul'; continue; }
    if (mode === 'head' && !title) { title = s; continue; }
    if (mode === 'value') { value.push(s); continue; }
    if (mode === 'bul' && bullets.length) bullets[bullets.length - 1] += ' ' + s; else title += ' ' + s;
  }
  return { title, bullets, value: value.join(' ') };
}

// =====================================================================
// HELPERS DOCX
// =====================================================================
const bd = (color, size = 12) => ({ style: BorderStyle.SINGLE, size, color });
const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const NO_BORDERS = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const cellBorders = (c, s = 16) => ({ top: bd(c, s), bottom: bd(c, s), left: bd(c, s), right: bd(c, s) });
const paraBorders = (c, s = 8) => ({ top: bd(c, s), left: bd(c, s), bottom: bd(c, s), right: bd(c, s) });
const TABLE_NO_BORDERS = { ...NO_BORDERS, insideHorizontal: NONE, insideVertical: NONE };

const t = (text, o = {}) => new TextRun({
  text, font: FONT, size: (o.size || 10) * 2, bold: !!o.bold, italics: !!o.italic,
  color: o.color || C.ink2, characterSpacing: o.spacing,
  ...(o.fill ? { shading: { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } } : {}),
});
const p = (runs, o = {}) => new Paragraph({
  children: Array.isArray(runs) ? runs : [runs],
  alignment: o.align || AlignmentType.LEFT,
  spacing: { before: o.before ?? 0, after: o.after ?? 50, line: o.line ?? 270, ...(o.lineRule ? { lineRule: o.lineRule } : {}) },
  ...(o.border ? { border: o.border } : {}),
  ...(o.shading ? { shading: { type: ShadingType.CLEAR, fill: o.shading, color: 'auto' } } : {}),
  ...(o.tabStops ? { tabStops: o.tabStops } : {}),
  ...(o.keepNext ? { keepNext: true } : {}),
});
const cell = (children, width, o = {}) => new TableCell({
  children, width: { size: width, type: WidthType.DXA },
  ...(o.fill ? { shading: { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } } : {}),
  borders: o.borders || NO_BORDERS,
  verticalAlign: o.valign || VerticalAlign.CENTER,
  margins: o.margins || { top: 0, bottom: 0, left: 0, right: 0 },
  ...(o.span ? { columnSpan: o.span } : {}),
});
const empty = (w) => cell([p(t('', { size: 4 }), { after: 0 })], w);
const row = (children, o = {}) => new TableRow({ cantSplit: true, ...(o.header ? { tableHeader: true } : {}), children });

// ---- cellule ÉTAPE ----
function bizCell(step, cls, o = {}) {
  const pal = C[cls] || C.business;
  const kids = [];
  if (o.tag) kids.push(p(t('  ' + o.tag + '  ', { size: 9, bold: true, color: o.tagFg, spacing: 10 }),
    { align: AlignmentType.CENTER, after: 110, line: 250, shading: o.tagBg, border: paraBorders(o.tagFg, 8) }));
  if (cls === 'decision') kids.push(p(t('◆', { size: 20, bold: true, color: pal.stroke }), { align: AlignmentType.CENTER, after: 40, line: 260 }));
  kids.push(p([
    ...(step.num ? [t(' ' + step.num + ' ', { size: 12, bold: true, color: C.white, fill: o.badge || pal.badge }), t('   ', { size: 12 })] : []),
    t(step.title, { size: 12, bold: true, color: C.ink }),
  ], { align: AlignmentType.CENTER, after: step.desc || o.extra ? 70 : 0, line: 280 }));
  if (step.desc) kids.push(p(t(step.desc, { size: 9.5, color: pal.desc || C.muted }), { align: AlignmentType.CENTER, after: 0, line: 250 }));
  if (o.extra) kids.push(...o.extra);
  return cell(kids, COL_BIZ, { fill: pal.fill, borders: cellBorders(pal.stroke, 18), margins: { top: 95, bottom: 95, left: 160, right: 160 } });
}

// ---- connecteur ----
const connCell = (show, cont = false) => cell([show
  ? p(t(cont ? '+ – – ►' : '– – – ►', { size: 15, bold: true, color: cont ? C.muted2 : C.sentinel.stroke }), { align: AlignmentType.CENTER, after: 0, line: 240 })
  : p(t('', { size: 4 }), { after: 0 })], COL_CONN, { margins: { top: 0, bottom: 0, left: 20, right: 20 } });

// ---- cellule SENTINEL ----
function senCell(code, s, linked) {
  const kids = [];
  kids.push(p([
    t('  ' + cfg.cardLabel + ' ' + code + '  ', { size: 8.5, bold: true, color: C.white, fill: C.sentinel.stroke, spacing: 8 }),
    t('   ' + s.title, { size: 12, bold: true, color: C.ink }),
  ], { after: 60, line: 280 }));
  if (linked && cfg.linkLine) kids.push(p([
    t(cfg.linkVerb + ' ', { size: 8.5, color: C.muted, spacing: 0 }),
    t('→ ', { size: 10, bold: true, color: C.sentinel.stroke }),
    t(linked, { size: 9.5, bold: true, color: C.ink2 }),
  ], { after: 90, line: 240 }));
  const half = Math.ceil(s.bullets.length / 2);
  const colA = s.bullets.slice(0, half), colB = s.bullets.slice(half);
  const subW = Math.round((COL_SEN - 420) / 2);
  const bp = (b) => p([t('•  ', { size: 11, bold: true, color: C.sentinel.stroke }), t(b, { size: 9.5, color: C.ink2 })], { after: 40, line: 240 });
  kids.push(new Table({ columnWidths: [subW, subW], width: { size: subW * 2, type: WidthType.DXA }, borders: TABLE_NO_BORDERS,
    rows: [row([
      cell(colA.length ? colA.map(bp) : [p(t(''))], subW, { valign: VerticalAlign.TOP, margins: { top: 0, bottom: 0, left: 0, right: 100 } }),
      cell(colB.length ? colB.map(bp) : [p(t(''))], subW, { valign: VerticalAlign.TOP, margins: { top: 0, bottom: 0, left: 100, right: 0 } }),
    ])] }));
  if (s.value) kids.push(new Paragraph({
    children: [t(cfg.valueLabel + '   ', { size: 8.5, bold: true, color: C.sentinel.stroke, spacing: 8 }), t(s.value, { size: 9.5, color: C.ink2, italic: true })],
    spacing: { before: 110, after: 0, line: 250 },
    border: { top: { style: BorderStyle.DASHED, size: 8, color: C.sentinel.stroke, space: 6 } },
  }));
  return cell(kids, COL_SEN, { fill: C.sentinel.fill, borders: cellBorders(C.sentinel.stroke, 18), margins: { top: 95, bottom: 95, left: 190, right: 190 } });
}

// ---- lignes ----
const arrowRow = () => row([
  cell([p(t('↓', { size: 20, bold: true, color: C.business.stroke }), { align: AlignmentType.CENTER, after: 0, line: 220 })], COL_BIZ),
  empty(COL_CONN), empty(COL_SEN)]);
const spacerRow = (h = 45) => row([cell([p(t('', { size: 2 }), { after: 0, line: 100 })], CONTENT_W, { span: 3, margins: { top: h, bottom: 0, left: 0, right: 0 } })]);
const zoneBand = (label, pal, icon = '⇣') => row([cell([p([t(icon + '   ', { size: 12, bold: true, color: pal.bandText }), t(label, { size: 10.5, bold: true, color: pal.bandText, spacing: 14 })],
  { after: 0, line: 260 })], CONTENT_W, { fill: pal.band, span: 3, margins: { top: 70, bottom: 70, left: 200, right: 200 } })]);
const bandRow = (runs, fill) => row([cell([p(runs, { align: AlignmentType.CENTER, after: 0, line: 280 })], CONTENT_W, { fill, span: 3, margins: { top: 80, bottom: 80, left: 200, right: 200 } })]);
const colHeaderRow = () => row([
  cell([p(t(cfg.leftColumnTitle, { size: 9.5, bold: true, color: C.business.stroke, spacing: 18 }), { align: AlignmentType.CENTER, after: 0 })], COL_BIZ, { margins: { top: 40, bottom: 60, left: 0, right: 0 } }),
  empty(COL_CONN),
  cell([p(t(cfg.rightColumnTitle, { size: 9.5, bold: true, color: C.sentinel.stroke, spacing: 18 }), { align: AlignmentType.CENTER, after: 0 })], COL_SEN, { margins: { top: 40, bottom: 60, left: 0, right: 0 } }),
], { header: true });

// =====================================================================
// MODÈLE → LIGNES
// =====================================================================
const src = fs.readFileSync(inPath, 'utf8');
const G = parseMermaid(src);
const isSentinel = (id) => G.nodes[id] && G.nodes[id].cls === 'sentinel';
const succ = {}; for (const e of G.flow) (succ[e.from] ||= []).push(e);
const pred = {}; for (const e of G.flow) (pred[e.to] ||= []).push(e);
const enrichOf = {}, feedbackOf = {}, senLinks = {};
for (const e of G.enrich) {
  if (isSentinel(e.to)) { (enrichOf[e.from] ||= []).push(e.to); (senLinks[e.to] ||= []).push(e.from); }
  else feedbackOf[e.from] = e;
}
const stepOf = {}; for (const id of G.order) if (!isSentinel(id)) stepOf[id] = parseStep(G.nodes[id].raw, G.nodes[id]);
const senOf = {}; for (const id of G.order) if (isSentinel(id)) senOf[id] = parseSentinel(G.nodes[id].raw, cfg.sentinelLabel);
const zoneAt = {}; for (const z of cfg.zones || []) zoneAt[z.at] = z;

const start = G.order.find(id => !isSentinel(id) && !(pred[id] || []).length);
const reach = (from) => { const seen = new Set(), ord = [], q = [from]; while (q.length) { const n = q.shift(); if (seen.has(n)) continue; seen.add(n); ord.push(n); for (const e of succ[n] || []) q.push(e.to); } return { seen, ord }; };
// Pour la convergence seulement : un raccord pointillé vers une étape métier est un chemin.
const succAll = {}; for (const k of Object.keys(succ)) succAll[k] = succ[k].slice();
for (const k of Object.keys(feedbackOf)) (succAll[k] ||= []).push(feedbackOf[k]);
const reachAll = (from) => { const seen = new Set(), ord = [], q = [from]; while (q.length) { const n = q.shift(); if (seen.has(n)) continue; seen.add(n); ord.push(n); for (const e of succAll[n] || []) q.push(e.to); } return { seen, ord }; };
const findMerge = (dec) => {
  const ss = succ[dec].map(e => e.to);
  const sets = ss.map(x => reachAll(x).seen);
  // ordre global de découverte depuis la décision
  const ordered = []; const seen = new Set(); const q = [...ss];
  while (q.length) { const n = q.shift(); if (seen.has(n)) continue; seen.add(n); ordered.push(n); for (const e of succAll[n] || []) q.push(e.to); }
  let best = null, bestCount = 1;
  for (const n of ordered) {
    if (ss.includes(n) && ss.length > 1) continue;          // pas une tête de branche
    const c = sets.filter(S => S.has(n)).length;
    if (c > bestCount) { bestCount = c; best = n; }
    if (bestCount === ss.length) break;                      // convergence totale : on s'arrête au plus tôt
  }
  return best;
};
const senLinkLabel = (sid) => (senLinks[sid] || []).filter(x => stepOf[x]).map(stepLabel).join('   et   ');
const stepLabel = (id) => { const s = stepOf[id]; const k = G.nodes[id].cls === 'decision' ? cfg.decisionWord : cfg.stepWord; return s.num ? `${k} ${s.num} · ${s.title}` : `${k} · ${s.title}`; };
const senSeq = {};
let senN = 0;
// `senFixed` (config, facultatif) : { nœud: numéro } — un service ajouté après coup garde un numéro fixe
// (le suivant du dernier) au lieu de prendre celui de sa position, qui décalerait les références Cnn
// déjà citées ailleurs dans le corpus. Les services sans numéro fixe sont numérotés comme avant.
const senFixed = cfg.senFixed || {};
const senCode = (id) => {
  if (!senSeq[id]) senSeq[id] = cfg.cardRefPrefix + String(senFixed[id] || ++senN).padStart(2, '0');
  return senSeq[id];
};

const rows = [colHeaderRow()];
let lastEmitted = null;

// keepBands : une bande (zone, décision, convergence) reste solidaire de la ligne de contenu qui la suit.
// Les bandes en attente et la ligne suivante sont emboîtées dans une ligne extérieure cantSplit —
// un keepNext posé sur la bande ne suffit pas, LibreOffice ne lie pas deux lignes d'un tableau.
let pendingBands = [];
const pushBand = (r) => { if (cfg.keepBands) pendingBands.push(r); else rows.push(r); };
const pushContent = (r) => {
  if (!pendingBands.length) { rows.push(r); return; }
  const inner = new Table({ columnWidths: COLS, width: { size: CONTENT_W, type: WidthType.DXA }, borders: TABLE_NO_BORDERS, rows: [...pendingBands, r] });
  rows.push(row([cell([inner], CONTENT_W, { span: 3, margins: { top: 0, bottom: 0, left: 0, right: 0 } })]));
  pendingBands = [];
};

function emitNode(id, o = {}) {
  if (zoneAt[id]) { pushBand(zoneBand(zoneAt[id].label, C[zoneAt[id].palette] || C.business)); pushBand(spacerRow(20)); }
  const node = G.nodes[id], step = stepOf[id], cls = node.cls;
  const sid = enrichOf[id];
  const fb = feedbackOf[id];
  const extras = [...(o.extra || [])];
  if (fb && stepOf[fb.to]) extras.push(p([
    t('\u21A9  ', { size: 12, bold: true, color: C.link.stroke }),
    t((fb.label || 'Retour') + '  \u2192  ', { size: 8.5, bold: true, color: C.link.stroke }),
    t(stepLabel(fb.to), { size: 8.5, bold: true, color: C.ink2 }),
  ], { align: AlignmentType.CENTER, before: 100, after: 0, line: 250, shading: C.link.fill }));
  const opts = extras.length ? { ...o, extra: extras } : o;
  const sids = sid || [];
  const nodeRows = [row([bizCell(step, cls, opts), connCell(sids.length > 0),
    sids.length ? senCell(senCode(sids[0]), senOf[sids[0]], senLinkLabel(sids[0])) : empty(COL_SEN)])];
  for (let k = 1; k < sids.length; k++) {
    nodeRows.push(row([empty(COL_BIZ), connCell(true, true), senCell(senCode(sids[k]), senOf[sids[k]], senLinkLabel(sids[k]))]));
  }
  if (cfg.keepBands && nodeRows.length > 1) {
    // keepBands : l'étape et ses cartes de continuation ne se séparent pas
    const inner = new Table({ columnWidths: COLS, width: { size: CONTENT_W, type: WidthType.DXA }, borders: TABLE_NO_BORDERS, rows: nodeRows });
    pushContent(row([cell([inner], CONTENT_W, { span: 3, margins: { top: 0, bottom: 0, left: 0, right: 0 } })]));
  } else nodeRows.forEach((r, i) => i ? rows.push(r) : pushContent(r));
  lastEmitted = id;
}

function branchIsLeaf(id, merge) { const s = succ[id] || []; return s.length === 1 && s[0].to === merge && !(enrichOf[id] || []).length && !stepOf[id].desc && (G.nodes[id].cls !== 'decision'); }

function gridRow(branches, merge) {
  const n = branches.length, perLine = n <= 4 ? n : 3, lines = Math.ceil(n / perLine);
  const cw = Math.round((CONTENT_W - 200 * (perLine - 1)) / perLine);
  const trs = [];
  for (let l = 0; l < lines; l++) {
    const cells = [];
    for (let c = 0; c < perLine; c++) {
      const i = l * perLine + c;
      if (i >= n) { cells.push(empty(cw)); continue; }
      const b = branches[i], step = stepOf[b.to], col = BRANCH[i % BRANCH.length], pal = C[G.nodes[b.to].cls] || C.business;
      const kids = [];
      if (b.label) kids.push(p(t('  ' + b.label + '  ', { size: 8.5, bold: true, color: col.fg, spacing: 10 }), { align: AlignmentType.CENTER, after: 70, line: 240, shading: col.bg, border: paraBorders(col.fg, 8) }));
      kids.push(p([...(step.num ? [t(' ' + step.num + ' ', { size: 11, bold: true, color: C.white, fill: col.fg }), t('  ', { size: 11 })] : []), t(step.title, { size: 11, bold: true, color: C.ink })], { align: AlignmentType.CENTER, after: 0, line: 260 }));
      cells.push(cell(kids, cw, { fill: pal.fill, borders: cellBorders(pal.stroke, 16), margins: { top: 90, bottom: 90, left: 120, right: 120 } }));
    }
    trs.push(row(cells));
    if (l < lines - 1) trs.push(row(Array.from({ length: perLine }, () => cell([p(t('', { size: 2 }), { after: 0, line: 100 })], cw, { margins: { top: 90, bottom: 0, left: 0, right: 0 } }))));
  }
  const inner = new Table({ columnWidths: Array(perLine).fill(cw), width: { size: cw * perLine, type: WidthType.DXA }, borders: TABLE_NO_BORDERS, rows: trs });
  return row([cell([inner], CONTENT_W, { span: 3, margins: { top: 40, bottom: 40, left: 0, right: 0 } })]);
}

function emitChain(from, stop, opts = {}) {
  let cur = from, first = true;
  while (cur && cur !== stop) {
    const s = succ[cur] || [];
    if (s.length <= 1) {
      emitNode(cur, first ? opts : {});
      first = false;
      const next = s[0] && s[0].to;
      if (next && next !== stop) pushBand(arrowRow());
      cur = next;
      continue;
    }
    // ---- décision : fan-out ----
    const merge = findMerge(cur);
    const branches = s;
    const labeled = branches.every(b => b.label);
    const listRuns = [];
    if (branches.length <= 4) {
      branches.forEach((b, i) => {
        const col = BRANCH[i % BRANCH.length], st = stepOf[b.to];
        const lbl = b.label || st.num || st.title;
        listRuns.push(t(' ' + lbl + ' ', { size: 8, bold: true, color: col.fg, fill: col.bg }));
        listRuns.push(t(' → ' + (st.num ? st.num : st.title) + (i < branches.length - 1 ? '      ' : ''), { size: 8.5, bold: true, color: C.ink2 }));
      });
    } else {
      listRuns.push(t(`${branches.length} parcours possibles : voir ci-dessous`, { size: 8.5, bold: true, color: C.decision.badge }));
    }
    emitNode(cur, { ...(first ? opts : {}), extra: [p(listRuns, { align: AlignmentType.CENTER, before: 110, after: 0, line: 270 })] });
    first = false;
    const decTitle = stepOf[cur].title;
    pushBand(bandRow([
      t('▼   ', { size: 13, bold: true, color: C.decision.bandText }),
      t((labeled ? 'Un seul parcours est suivi, selon la réponse' : `Un seul des ${branches.length} parcours est suivi, selon « ${decTitle} »`), { size: 10, bold: true, color: C.decision.bandText, spacing: 4 }),
    ], C.decision.band));
    if (branches.every(b => branchIsLeaf(b.to, merge))) {
      pushContent(gridRow(branches, merge));
    } else {
      branches.forEach((b, i) => {
        const col = BRANCH[i % BRANCH.length];
        emitChain(b.to, merge, { tag: b.label || null, tagFg: col.fg, tagBg: col.bg, badge: col.fg });
        if (i < branches.length - 1) rows.push(spacerRow(45));
      });
    }
    if (merge) {
      const ms = stepOf[merge];
      pushBand(bandRow([
        t('▼   ', { size: 13, bold: true, color: C.business.bandText }),
        t(`${cfg.mergeBandText}${ms.num ? ms.num + ' · ' : ''}${ms.title}`, { size: 10, bold: true, color: C.business.bandText, spacing: 4 }),
      ], C.business.band));
    }
    cur = merge;
  }
}

emitChain(start, null);
rows.push(...pendingBands); pendingBands = [];   // rien ne suit : les bandes restantes sont posées telles quelles
if (cfg.showEndBand && lastEmitted) {
  const endBand = bandRow([t(cfg.endBandText || ('Fin du flux : ' + stepOf[lastEmitted].title), { size: 10, bold: true, color: C.human.bandText, spacing: 4 })], C.human.band);
  if (cfg.keepBands && rows.length > 1) {
    // keepBands : la bande de fin reste solidaire de la dernière ligne du flux
    const last = rows.pop();
    const inner = new Table({ columnWidths: COLS, width: { size: CONTENT_W, type: WidthType.DXA }, borders: TABLE_NO_BORDERS, rows: [last, endBand] });
    rows.push(row([cell([inner], CONTENT_W, { span: 3, margins: { top: 0, bottom: 0, left: 0, right: 0 } })]));
  } else rows.push(endBand);
}

// =====================================================================
// STATISTIQUES + LÉGENDE
// =====================================================================
const stepsIds = G.order.filter(id => !isSentinel(id));
const nSteps = stepsIds.length, nSen = G.order.length - nSteps;
const nDec = stepsIds.filter(id => G.nodes[id].cls === 'decision').length;
const nBranches = stepsIds.filter(id => G.nodes[id].cls === 'decision').reduce((a, id) => a + (succ[id] || []).length, 0);
const SL = cfg.statsLabels;
const statsLine = cfg.statsLine || `${nSteps} ${SL.steps} · ${nSen} ${SL.cards} · ${nDec} ${SL.decision}${nDec > 1 ? 's' : ''} · ${nBranches} ${SL.paths}`;

// --dump <fichier.json> : exporte l'analyse du flux (mêmes compteurs que le document).
// Permet aux outils de synthèse de relire le corpus sans redévelopper la grammaire Mermaid.
const dumpIdx = process.argv.indexOf('--dump');
if (dumpIdx > -1 && process.argv[dumpIdx + 1]) {
  const kindOf = (id) => {
    const c = G.nodes[id].cls || '';
    if (/governance|security/.test(c)) return 'Gouvernance / sécurité';
    if (/human/.test(c)) return 'Contrôle humain';
    if (/decision/.test(c)) return 'Décision';
    return 'Étape métier';
  };
  fs.writeFileSync(process.argv[dumpIdx + 1], JSON.stringify({
    title: cfg.title, subtitle: cfg.subtitle || '',
    nSteps, nSen, nDec, nBranches,
    zones: (cfg.zones || []).map(z => z.label),
    // services habilitants (niveau 4) dans la numérotation exacte du document
    services: Object.keys(senSeq).sort((a, b) => senSeq[a].localeCompare(senSeq[b])).map(id => ({
      ref: senSeq[id], title: senOf[id].title, bullets: senOf[id].bullets, valeur: senOf[id].value,
      steps: (senLinks[id] || []).filter(x => stepOf[x]).map(x => stepOf[x].num || ''),
    })),
    indicators: (cfg.indicators || []).map(i => ({
      label: i.label, at: i.at || '', famille: i.famille || '',
      sens: i.sens === 'up' ? 'À augmenter' : 'À réduire',
    })),
    steps: stepsIds.map(id => ({ num: stepOf[id].num || '', title: stepOf[id].title, nature: kindOf(id), desc: stepOf[id].desc || '' })),
    // zones (phases) avec l'étape d'ancrage — complète `zones` (libellés seuls) sans le modifier
    zonesAt: (cfg.zones || []).map(z => ({ label: z.label, at: stepOf[z.at] ? (stepOf[z.at].num || '') : z.at, palette: z.palette || '' })),
    decisions: stepsIds.filter(id => G.nodes[id].cls === 'decision').map(id => ({
      step: stepOf[id].num || '', question: stepOf[id].title,
      issues: (succ[id] || []).map(e => e.label || ('→ ' + (stepOf[e.to] ? stepOf[e.to].num : e.to))),
      // cibles des branches (étape d'arrivée), en plus des libellés ci-dessus
      branches: (succ[id] || []).map(e => ({ label: e.label || '', to: stepOf[e.to] ? (stepOf[e.to].num || '') : e.to })),
    })),
    // arêtes du flux principal (étape → étape), dans l'ordre du source
    flow: G.flow.filter(e => stepOf[e.from] && stepOf[e.to]).map(e => ({
      from: stepOf[e.from].num || '', to: stepOf[e.to].num || '', label: e.label || '',
    })),
    governance: stepsIds.filter(id => /governance|security/.test(G.nodes[id].cls || '')).map(id => stepOf[id].num || ''),
    human: stepsIds.filter(id => /human/.test(G.nodes[id].cls || '')).map(id => stepOf[id].num || ''),
    loops: Object.keys(feedbackOf).map(k => ({
      label: feedbackOf[k].label || 'raccord',
      from: stepOf[k] ? stepOf[k].num : k,
      to: stepOf[feedbackOf[k].to] ? stepOf[feedbackOf[k].to].num : feedbackOf[k].to,
    })),
  }, null, 1), 'utf8');
}

// Type d'un témoin de légende : d'abord sa classe, sinon déduit de son libellé
const legendKind = (cls, label) => {
  const c = cls || '';
  if (/governance|security/i.test(c)) return 'governance';
  if (/human/i.test(c)) return 'human';
  if (/sentinel/i.test(c)) return 'sentinel';
  if (/decision/i.test(c)) return 'decision';
  if (/link/i.test(c)) return 'link';
  if (/effect/i.test(c)) return 'effect';
  if (/business/i.test(c)) return 'business';
  const t = (label || '').toLowerCase();
  if (/lien|enrichissement/.test(t)) return 'link';
  if (/entrée|effet/.test(t)) return 'effect';
  if (/gouvernance|s\u00e9curit\u00e9|classification|habilitation/.test(t)) return 'governance';
  if (/d\u00e9cision de parcours|d'acc\u00e8s|parcours/.test(t)) return 'decision';
  if (/humain|analyste|expertise|contr\u00f4le/.test(t)) return 'human';
  if (/sentinel|capacit\u00e9/.test(t)) return 'sentinel';
  return 'business';
};
const legendItems = G.legend.length ? G.legend.map(l => {
  const label = stripTags(l.raw.replace(/<br\s*\/?>/gi, ' '));
  return { label, kind: legendKind(l.cls, label) };
}) : [
  { label: 'Étape du processus métier', kind: 'business' }, { label: 'Capacité apportée par Sentinel Defense', kind: 'sentinel' },
  { label: 'Contrôle ou correction humaine', kind: 'human' }, { label: 'Décision de parcours', kind: 'decision' }, { label: "Lien d'enrichissement fonctionnel", kind: 'link' },
];
// Complétion : tout type réellement employé dans le flux doit avoir son témoin
const DEFAULT_LEGEND = {
  business:  'Étape du processus métier',
  human:     'Contrôle ou décision humaine',
  decision:  'Décision de parcours',
  governance:'Règle de gouvernance ou de sécurité',
  sentinel:  'Capacité apportée par SENTINEL DEFENSE',
  link:      "Lien d'enrichissement fonctionnel",
  effect:    'Entrée de la capacité ou effet souverain produit',
};
const usedKinds = new Set();
for (const id of G.order) {
  const c = G.nodes[id].cls || '';
  usedKinds.add(/governance|security/i.test(c) ? 'governance' : /human/i.test(c) ? 'human'
    : /decision/i.test(c) ? 'decision' : /sentinel/i.test(c) ? 'sentinel' : /effect/i.test(c) ? 'effect' : 'business');
}
if (G.enrich.length) usedKinds.add('link');
const shown = new Set(legendItems.map(it => it.kind));
for (const k of ['business', 'human', 'decision', 'governance', 'sentinel', 'link', 'effect']) {
  if (usedKinds.has(k) && !shown.has(k)) legendItems.push({ label: DEFAULT_LEGEND[k], kind: k });
}

const lw = Math.round(CONTENT_W / legendItems.length);
const swatchTable = new Table({ columnWidths: legendItems.map((_, i) => i < legendItems.length - 1 ? lw : CONTENT_W - lw * (legendItems.length - 1)), width: { size: CONTENT_W, type: WidthType.DXA }, borders: TABLE_NO_BORDERS,
  rows: [row(legendItems.map((it, i) => {
    const w = i < legendItems.length - 1 ? lw : CONTENT_W - lw * (legendItems.length - 1);
    const sw = it.kind === 'link'
      ? p(t('– – – ►', { size: 12, bold: true, color: C.sentinel.stroke }), { after: 60, line: 220 })
      : p(t('      ', { size: 9 }), { after: 60, line: 220, shading: C[it.kind].fill, border: paraBorders(C[it.kind].stroke, 12) });
    return cell([sw, p(t(it.label, { size: 9, color: C.ink2 }), { after: 0, line: 230 })], w, { valign: VerticalAlign.TOP, margins: { top: 40, bottom: 40, left: 60, right: 160 } });
  }))] });

// Témoins et note tiennent dans UNE SEULE ligne de tableau (cantSplit) : le bloc de
// légende est insécable et la note ne peut jamais se retrouver orpheline en fin de document.
const legendTable = new Table({ columnWidths: [CONTENT_W], width: { size: CONTENT_W, type: WidthType.DXA }, borders: TABLE_NO_BORDERS,
  rows: [row([cell([
    swatchTable,
    p(t(cfg.legendNote, { size: 9, color: C.muted, italic: true }), { before: 60, after: 0 }),
  ], CONTENT_W, { valign: VerticalAlign.TOP })])] });

// =====================================================================
// EN-TÊTE / PIED DE PAGE (répétés automatiquement sur chaque page)
// =====================================================================
const hA = Math.round(CONTENT_W * 0.50), hB = Math.round(CONTENT_W * 0.22), hC = CONTENT_W - hA - hB;
const header = new Header({ children: [
  new Table({ columnWidths: [hA, hB, hC], width: { size: CONTENT_W, type: WidthType.DXA }, borders: TABLE_NO_BORDERS, rows: [row([
    cell([p(t(cfg.org, { size: 8.5, bold: true, color: C.muted, spacing: 12 }), { after: 0 })], hA, { margins: { top: 0, bottom: 0, left: 0, right: 100 } }),
    cell([p(t(cfg.classification, { size: 8, bold: true, color: C.white, spacing: 16 }), { align: AlignmentType.CENTER, after: 0, line: 280, shading: C.ink })], hB, { margins: { top: 0, bottom: 0, left: 150, right: 150 } }),
    cell([p([t('Proposé par  ', { size: 8.5, color: C.muted }), t(cfg.proposedBy, { size: 10, bold: true, color: C.ink })], { align: AlignmentType.RIGHT, after: 0 })], hC, { margins: { top: 0, bottom: 0, left: 100, right: 0 } }),
  ])] }),
  new Paragraph({
    children: [t(cfg.title, { size: 12, bold: true, color: C.ink }), t('\t' + cfg.version, { size: 9, bold: true, color: C.sentinel.stroke })],
    tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_W }],
    spacing: { before: 90, after: 0 },
    border: { top: { style: BorderStyle.SINGLE, size: 24, color: C.sentinel.stroke, space: 6 }, bottom: { style: BorderStyle.SINGLE, size: 6, color: C.line, space: 6 } },
  }),
] });

const footer = new Footer({ children: [
  new Paragraph({
    children: [
      t(cfg.orgShort, { size: 8.5, bold: true, color: C.ink }),
      t('  ·  ' + cfg.title + '  ·  ' + cfg.version + '  ·  Proposé par ', { size: 8.5, color: C.muted }),
      t(cfg.proposedBy, { size: 8.5, bold: true, color: C.ink }),
      t('  -  ' + cfg.proposedByDesc, { size: 8, color: C.muted, italic: true }),
      t('\tPage ', { size: 8.5, bold: true, color: C.sentinel.stroke }),
      new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 17, bold: true, color: C.sentinel.stroke }),
      t(' / ', { size: 8.5, bold: true, color: C.sentinel.stroke }),
      new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 17, bold: true, color: C.sentinel.stroke }),
    ],
    tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_W }],
    spacing: { before: 0, after: 0 },
    border: { top: { style: BorderStyle.SINGLE, size: 6, color: C.line, space: 8 } },
  }),
] });

// =====================================================================
// CORPS — bloc de titre (page 1 uniquement) + guide + tableau + légende
// =====================================================================
const guideTable = new Table({ columnWidths: [CONTENT_W], width: { size: CONTENT_W, type: WidthType.DXA }, borders: TABLE_NO_BORDERS,
  rows: [row([cell([p([
    t('Guide de lecture   ', { size: 9, bold: true, color: C.ink, spacing: 6 }),
    t('↓', { size: 14, bold: true, color: C.business.stroke }), t('  ' + cfg.guide.read + '      ', { size: 9.5, color: C.ink2 }),
    t('– – – ►', { size: 11, bold: true, color: C.sentinel.stroke }), t('  ' + cfg.guide.link + '      ', { size: 9.5, color: C.ink2 }),
    t('◆', { size: 12, bold: true, color: C.decision.stroke }), t('  ' + cfg.guide.decision + '      ', { size: 9.5, color: C.ink2 }),
    t(' ' + (cfg.guide.numSample || '1') + ' ', { size: 9.5, bold: true, color: C.white, fill: C.business.badge }), t('  ' + cfg.guide.num, { size: 9.5, color: C.ink2 }),
  ], { align: AlignmentType.CENTER, after: 0, line: 290 })], CONTENT_W, { fill: C.bg, margins: { top: 80, bottom: 80, left: 200, right: 200 } })])] });

// ---------------------------------------------------------------------
// INDICATEURS DE PILOTAGE (facultatif : rendu seulement si cfg.indicators)
// Bloc récapitulatif compact placé avant la légende. Le flux n'est pas touché :
// chaque indicateur nomme l'étape ou la décision où il se mesure.
// ---------------------------------------------------------------------
const IND_W = [Math.round(CONTENT_W * 0.36), Math.round(CONTENT_W * 0.32),
               Math.round(CONTENT_W * 0.08)];
IND_W.push(CONTENT_W - IND_W[0] - IND_W[1] - IND_W[2]);

const indCell = (runs, w, o = {}) => cell(
  [p(runs, { after: 0, line: 208, align: o.align || AlignmentType.LEFT })], w,
  { fill: o.fill, valign: VerticalAlign.CENTER,
    borders: { top: bd(C.line, 4), bottom: bd(C.line, 4), left: bd(o.fill || C.white, 4), right: bd(o.fill || C.white, 4) },
    margins: { top: 34, bottom: 34, left: 90, right: 90 } });

const indicatorsBlock = !(cfg.indicators || []).length ? [] : (() => {
  const head = ['Indicateur', 'Mesuré à', 'Sens', 'Cible'].map((h, i) =>
    indCell(t(h, { size: 8.5, bold: true, color: C.white, spacing: 6 }), IND_W[i],
      { fill: C.business.badge, align: i >= 2 ? AlignmentType.CENTER : AlignmentType.LEFT }));

  const lines = (cfg.indicators || []).map((ind, n) => {
    const fill = n % 2 ? C.bg : undefined;
    return row([
      indCell(t(ind.label, { size: 9, color: C.ink }), IND_W[0], { fill }),
      indCell(t(ind.at || '-', { size: 9, color: C.muted }), IND_W[1], { fill }),
      indCell(t(ind.sens === 'up' ? '▲' : '▼',
        { size: 10, bold: true, color: ind.sens === 'up' ? C.human.stroke : C.sentinel.stroke }),
        IND_W[2], { fill, align: AlignmentType.CENTER }),
      indCell(t('. . . . . . . . . .', { size: 9, color: C.muted2 }), IND_W[3], { fill, align: AlignmentType.CENTER }),
    ]);
  });

  const inner = new Table({ columnWidths: IND_W, width: { size: CONTENT_W, type: WidthType.DXA },
    borders: TABLE_NO_BORDERS, rows: [row(head, { header: true }), ...lines] });

  // Une seule ligne extérieure : le bloc ne peut pas être coupé entre deux pages.
  const wrapped = new Table({ columnWidths: [CONTENT_W], width: { size: CONTENT_W, type: WidthType.DXA },
    borders: TABLE_NO_BORDERS, rows: [row([cell([
      inner,
      p([
        t('▼', { size: 8, color: C.sentinel.stroke }), t('  à réduire       ', { size: 8.5, color: C.muted }),
        t('▲', { size: 8, color: C.human.stroke }), t('  à augmenter       ', { size: 8.5, color: C.muted }),
        t(cfg.indicatorsNote || RESERVES.Indicator,
          { size: 8.5, color: C.muted, italic: true }),
      ], { before: 46, after: 0, line: 208 }),
    ], CONTENT_W, { valign: VerticalAlign.TOP })])] });

  return [
    p(t('', { size: 4 }), { after: 30 }),
    new Paragraph({ children: [t('Indicateurs de pilotage', { size: 10, bold: true, color: C.ink, spacing: 6 })],
      spacing: { before: 0, after: 50 }, keepNext: true,
      border: { top: { style: BorderStyle.SINGLE, size: 8, color: C.line, space: 8 } } }),
    wrapped,
  ];
})();

const legendBlock = [
  p(t('', { size: 4 }), { after: 60 }),
  new Paragraph({ children: [t('Légende', { size: 10, bold: true, color: C.ink, spacing: 6 })], spacing: { before: 0, after: 70 }, keepNext: true, border: { top: { style: BorderStyle.SINGLE, size: 8, color: C.line, space: 8 } } }),
  legendTable,
];
const body = [
  p(t(cfg.title, { size: 26, bold: true, color: C.ink }), { align: AlignmentType.CENTER, after: 40, line: cfg.titleLine, lineRule: cfg.titleLineRule }),
  ...(cfg.subtitle ? [p(t(cfg.subtitle, { size: 11.5, color: C.muted, italic: true }), { align: AlignmentType.CENTER, after: 60, line: 360 })] : []),
  p(t(statsLine, { size: 9.5, color: C.muted, spacing: 0 }), { align: AlignmentType.CENTER, after: 120, line: 360 }),
  guideTable,
  p(t('', { size: 4 }), { after: 40 }),
  new Table({ columnWidths: COLS, width: { size: CONTENT_W, type: WidthType.DXA }, borders: TABLE_NO_BORDERS, rows }),
  ...(cfg.keepBands ? [
    // keepBands : indicateurs et légende forment un seul bloc insécable — ils changent de page ensemble,
    // la légende ne peut pas rester seule sur une page de fin. Le paragraphe intermédiaire est
    // indispensable : deux tableaux adjacents sans paragraphe entre eux fusionnent en un seul.
    p(t('', { size: 4 }), { after: 0 }),
    new Table({ columnWidths: [CONTENT_W], width: { size: CONTENT_W, type: WidthType.DXA }, borders: TABLE_NO_BORDERS,
      rows: [row([cell([...indicatorsBlock, ...legendBlock], CONTENT_W, { valign: VerticalAlign.TOP })])] }),
  ] : [...indicatorsBlock, ...legendBlock]),
];

const doc = new Document({
  creator: cfg.proposedBy, title: cfg.title,
  styles: { default: { document: { run: { font: FONT, size: 20, color: C.ink2 } } } },
  sections: [{
    properties: { page: { size: { width: PAGE_W, height: PAGE_H }, margin: { top: M_TOP, bottom: M_BOTTOM, left: M_LEFT, right: M_RIGHT, header: HDR_DIST, footer: FTR_DIST } } },
    headers: { default: header }, footers: { default: footer },
    children: body,
  }],
});

// =====================================================================
// ÉCRITURE + correction de l'ordre des bordures de paragraphe (schéma OOXML)
// =====================================================================
(async () => {
  const buf = await Packer.toBuffer(doc);
  const zip = await JSZip.loadAsync(buf);
  const ORDER = ['top', 'left', 'bottom', 'right', 'between', 'bar'];
  for (const name of Object.keys(zip.files)) {
    if (!/^word\/(document|header\d*|footer\d*)\.xml$/.test(name)) continue;
    let xml = await zip.file(name).async('string');
    xml = xml.replace(/<w:pBdr>([\s\S]*?)<\/w:pBdr>/g, (m, inner) => {
      const els = inner.match(/<w:(?:top|left|bottom|right|between|bar)\b[^>]*\/>/g) || [];
      els.sort((a, b) => ORDER.indexOf(a.match(/<w:(\w+)/)[1]) - ORDER.indexOf(b.match(/<w:(\w+)/)[1]));
      return '<w:pBdr>' + els.join('') + '</w:pBdr>';
    });
    zip.file(name, xml);
  }
  fs.writeFileSync(outPath, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
  console.log(`✔ ${outPath}  (${nSteps} ${SL.steps}, ${nSen} ${SL.cards}, ${nDec} ${SL.decision}(s), ${nBranches} ${SL.paths})`);
})();
