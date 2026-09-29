'use strict';
/** Charte SENTINEL DEFENSE pour les documents d'architecture (docx-js) — helpers partagés. */
const fs = require('fs');
const {
  Paragraph, TextRun, Table, TableRow, TableCell, Header, Footer, PageNumber,
  WidthType, ShadingType, BorderStyle, AlignmentType, VerticalAlign, ImageRun, PageOrientation,
  HeadingLevel, TabStopType, convertMillimetersToTwip,
} = require('docx');

const C = {
  ink: '0B1220', ink2: '1F2937', muted: '64748B', muted2: '94A3B8', line: 'D8DEE6', white: 'FFFFFF', bg: 'F3F5F8',
  core: { fill: 'EEF2F5', stroke: '566573', badge: '566573', band: 'E2E8EE' },
  habil: { fill: 'D9EAD3', stroke: '38761D', badge: '2F6B23', band: 'DCEFD9' },
  gov: { fill: 'F4DDD8', stroke: '990000', badge: '8C0000', band: 'F4DDD8' },
  learn: { fill: 'FBF0C4', stroke: 'A16207', badge: 'A16207', band: 'FBF0C4' },
  sentinel: { fill: 'FCE5CD', stroke: 'B45F06', badge: 'B45F06', band: 'FCE5CD' },
  link: { fill: 'D9D2E9', stroke: '674EA7', badge: '674EA7', band: 'E5D6F1' },
  accent: 'B45F06',
};
const CS_PAL = (id) => id === 'CS03' ? C.habil : id === 'CS09' ? C.gov : id === 'CS10' ? C.learn : C.core;
const FONT = 'Bell MT';

const A4 = { w: 11906, h: 16838 }, A3 = { w: 16838, h: 23811 };
const MARG = { top: convertMillimetersToTwip(30), bottom: convertMillimetersToTwip(20), left: convertMillimetersToTwip(15), right: convertMillimetersToTwip(15) };
const A4L_W = A4.h - MARG.left - MARG.right;
const A3L_W = A3.h - MARG.left - MARG.right;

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
const TABLE_NOB = { ...NOB, insideHorizontal: bd('FFFFFF', 0), insideVertical: bd('FFFFFF', 0) };
const cell = (children, width, o = {}) => new TableCell({
  children: Array.isArray(children) ? children : [children],
  width: { size: width, type: WidthType.DXA },
  ...(o.fill ? { shading: { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } } : {}),
  borders: o.borders || { top: bd(C.line), bottom: bd(C.line), left: bd(C.line), right: bd(C.line) },
  verticalAlign: o.valign || VerticalAlign.TOP,
  margins: o.margins || { top: 70, bottom: 70, left: 90, right: 90 },
  ...(o.span ? { columnSpan: o.span } : {}),
});
const row = (children, o = {}) => new TableRow({ cantSplit: o.split ? false : true, ...(o.header ? { tableHeader: true } : {}), children });

const h1 = (num, text) => new Paragraph({
  children: [t(`${num}   `, { size: 15, bold: true, color: C.accent }), t(text, { size: 15, bold: true, color: C.ink })],
  heading: HeadingLevel.HEADING_1, spacing: { before: 320, after: 160 }, keepNext: true,
  border: { bottom: { style: BorderStyle.SINGLE, size: 10, color: C.accent, space: 6 } } });
const h2 = (text, o = {}) => new Paragraph({
  children: [t(text, { size: 11.5, bold: true, color: o.color || C.ink })],
  heading: HeadingLevel.HEADING_2, spacing: { before: 220, after: 90 }, ...(o.keepNext === false ? {} : { keepNext: true }) });
const body = (runs, o = {}) => p(runs, { after: 120, align: AlignmentType.JUSTIFIED, ...o, line: 360 }); // texte courant : interligne 1,5
const badge = (text, pal, size = 9) => t(` ${text} `, { size, bold: true, color: C.white, fill: pal.badge });
const headRow = (labels, widths) => row(labels.map((l, i) => cell(p(t(l, { size: 8.5, bold: true, color: C.white, spacing: 6 }), { after: 0, line: 240, keepNext: true }), widths[i],
  { fill: C.ink2, valign: VerticalAlign.CENTER, borders: { top: bd(C.ink2), bottom: bd(C.ink2), left: bd(C.ink2), right: bd(C.ink2) } })), { header: true });
const widths = (total, pct) => { const w = pct.map(x => Math.round(total * x / 100)); w[w.length - 1] += total - w.reduce((a, b) => a + b, 0); return w; };
const txt = (s, o = {}) => p(t(s, { size: o.size || 9, color: o.color || C.ink2, italic: o.italic, bold: o.bold }), { after: o.after ?? 0, line: o.line || 250, align: o.align });
const bullets = (items, o = {}) => items.map(it => p([t('•  ', { size: o.size || 9.5, color: o.color || C.accent }), t(it, { size: o.size || 9.5, color: C.ink2 })],
  { after: 50, line: 360, indent: { left: 160, hanging: 160 }, align: AlignmentType.JUSTIFIED }));
const image = (file, widthPx, heightPx) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 120 },
  children: [new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: widthPx, height: heightPx } })] });
const band = (text, pal, width, o = {}) => new Table({ columnWidths: [width], width: { size: width, type: WidthType.DXA }, borders: TABLE_NOB,
  rows: [row([cell(Array.isArray(text) ? text : p(t(text, { size: 9.5, bold: true, color: pal.badge, spacing: 4 }), { after: 0, line: 250 }), width,
    { fill: pal.band, margins: { top: o.pad ?? 60, bottom: o.pad ?? 60, left: 120, right: 120 }, borders: { top: bd(pal.stroke, 8), bottom: NOB.bottom, left: NOB.left, right: NOB.right } })])] });
const pTabs = (runs, o) => new Paragraph({ children: runs, spacing: { before: o.before ?? 0, after: o.after ?? 0 }, border: o.border, tabStops: o.tabStops });
const spacer = (after = 100) => p(t('', { size: 4 }), { after });
// Bloc insécable : une ligne extérieure cantSplit qui contient le tableau — LibreOffice ne peut pas le couper.
// `title` : intitulé de rubrique placé DANS le bloc, sans keepNext. Un titre keepNext posé devant un bloc
// emboîté fait basculer tout le bloc à la page suivante dans LibreOffice, même quand il tiendrait.
const unsplittable = (table, width, title) => new Table({ columnWidths: [width], width: { size: width, type: WidthType.DXA }, borders: TABLE_NOB,
  rows: [row([cell([...(title ? [h2(title, { keepNext: false })] : []), table, p(t('', { size: 2 }), { after: 0, line: 100 })], width, { borders: NOB, margins: { top: 0, bottom: 0, left: 0, right: 0 } })])] });

function headerFor(width, CFG) {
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
}
function footerFor(width, CFG) {
  return new Footer({ children: [pTabs([
    t(CFG.orgShort, { size: 7.5, bold: true, color: C.ink }), t(`  ·  ${CFG.title}  ·  ${CFG.version}  ·  Proposé par `, { size: 7.5, color: C.muted }),
    t(CFG.proposedBy, { size: 7.5, bold: true, color: C.ink }), t(`  -  ${CFG.proposedByDesc}`, { size: 7.5, color: C.muted, italic: true }),
    t('\tPage ', { size: 7.5, bold: true, color: C.accent }),
    new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 15, bold: true, color: C.ink }),
    t(' / ', { size: 7.5, color: C.muted }), new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 15, bold: true, color: C.ink }),
  ], { before: 40, border: { top: { style: BorderStyle.SINGLE, size: 6, color: C.line, space: 6 } }, tabStops: [{ type: TabStopType.RIGHT, position: width }] })] });
}
const secProps = (pg) => ({ page: { size: { width: pg.w, height: pg.h, orientation: PageOrientation.LANDSCAPE },
  margin: { ...MARG, header: convertMillimetersToTwip(10), footer: convertMillimetersToTwip(10) } } });
const hf = (w, CFG) => ({ headers: { default: headerFor(w, CFG) }, footers: { default: footerFor(w, CFG) } });
const docStyles = () => ({ default: { document: { run: { font: FONT, size: 20, color: C.ink2 } } },
  paragraphStyles: [
    { id: 'Heading1', name: 'heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 30, bold: true, color: C.ink }, paragraph: { outlineLevel: 0 } },
    { id: 'Heading2', name: 'heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 23, bold: true, color: C.ink }, paragraph: { outlineLevel: 1 } },
  ] });

module.exports = { unsplittable, C, CS_PAL, FONT, A4, A3, A4L_W, A3L_W, MARG, t, p, bd, NOB, TABLE_NOB, cell, row, h1, h2, body, badge, headRow, widths, txt, bullets, image, band, spacer, secProps, hf, docStyles };
