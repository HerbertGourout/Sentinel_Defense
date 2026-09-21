#!/usr/bin/env node
/**
 * SENTINEL DEFENSE — Fiches de décision : les points du registre que ce dépôt ne peut pas trancher.
 *
 *   node build_decisions_docx.js
 *
 * Word A4 paysage dans la charte du corpus. Le contenu vient de decisions_content.js ; le statut et
 * l'intitulé de chaque point sont relus dans content.js POINTS, de sorte qu'un point tranché entre-temps
 * ne puisse pas continuer d'être présenté comme ouvert.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { Document, Packer, Table, WidthType, AlignmentType } = require('docx');
const K = require('./charte.js');
const CT = require('./content.js');
const { DECISIONS } = require('./decisions_content.js');
const { C, t, p, cell, row, h1, h2, body, badge, headRow, widths, txt, band, spacer } = K;

const OUT = path.join(__dirname, 'SENTINEL_DEFENSE_Capability_Architecture_Fiches_Decision.docx');
const CFG = {
  title: 'Capability Architecture SENTINEL DEFENSE — Fiches de décision',
  version: 'v1.0', classification: 'DIFFUSION RESTREINTE',
  org: 'SENTINEL DEFENSE  ·  DIRECTION DE LA TRANSFORMATION DATA', orgShort: 'SENTINEL DEFENSE',
  proposedBy: 'HIDIYA', proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle',
  date: '21 septembre 2026',
};
const W = K.A4L_W;
const POINT = (n) => CT.POINTS[n - 1];

// ----------------------------------------------------------------- page de tête
const A = [];
A.push(h1('', 'Ce que ce dossier ne tranche pas'));
A.push(body([
  t('Le registre des points d\'architecture compte ', { size: 9.5 }),
  t(`${CT.POINTS.filter(x => x.kind === 'Manque').length} manques, ${CT.POINTS.filter(x => x.kind === 'À confirmer').length} points à confirmer, ${CT.POINTS.filter(x => x.kind === 'Arbitrage').length} arbitrages`, { size: 9.5, bold: true, color: C.ink }),
  t(' et ', { size: 9.5 }),
  t(`${CT.POINTS.filter(x => x.kind === 'Décision prise').length} décisions déjà prises`, { size: 9.5, bold: true, color: C.ink }),
  t('. Les manques qui relevaient de la modélisation — un processus absent que la logique du corpus appelait — ont été comblés par l\'écriture des workflows correspondants. Les quatre points instruits ici ne relèvent pas de la modélisation : ils relèvent de la doctrine de sécurité de l\'institution. Le corpus porte lui-même, pour trois d\'entre eux, la mention « à instruire avec l\'autorité de sécurité ».', { size: 9.5 }),
], { after: 140 }));
A.push(body([
  t('Aucune de ces quatre fiches n\'apporte de réponse. ', { size: 9.5, bold: true, color: C.ink }),
  t('Chacune établit ce que le corpus couvre — avec ses références de service vérifiées —, ce qu\'il ne couvre pas, qui est compétent pour décider, les options ouvertes et leurs conséquences sur la carte des capacités. La rubrique « Ce que le corpus établit » est le seul endroit où ce document se prononce, et uniquement sur des faits vérifiables dans le corpus : c\'est un constat, pas une recommandation.', { size: 9.5 }),
], { after: 140 }));
A.push(body([
  t('Écrire un processus à la place de l\'autorité compétente exposerait ce dossier à deux issues également mauvaises : être approuvé sans examen, ou être jugé hors périmètre. Les quatre questions ci-dessous sont posées pour être tranchées ailleurs.', { size: 9.5, italic: true, color: C.muted }),
], { after: 160 }));

const sw = widths(W, [6, 40, 20, 34]);
const sumRows = [headRow(['Fiche', 'Question posée', 'Compétent', 'Effets sur la carte'], sw)];
for (const d of DECISIONS) {
  const pt = POINT(d.point);
  sumRows.push(row([
    cell(p([badge(`FD${d.n}`, C.gov, 8.5), t(`  point ${d.point}`, { size: 8, color: C.muted })], { after: 0 }), sw[0], { fill: C.gov.fill }),
    cell(txt(d.titre, { size: 9, bold: true, color: C.ink }), sw[1]),
    cell(txt(d.competent, { size: 8.5 }), sw[2]),
    cell(txt(d.effets, { size: 8.5, italic: true, color: C.muted }), sw[3]),
  ]));
  if (pt.kind === 'Décision prise') throw new Error(`fiche ${d.n} : le point ${d.point} est tranché`);
}
A.push(new Table({ columnWidths: sw, width: { size: W, type: WidthType.DXA }, rows: sumRows }));
A.push(p(t('Les références « workflow Cnn » citées dans les fiches sont vérifiées contre les exports des documents de workflow : une référence inconnue fait échouer la génération du graphe.', { size: 8.5, italic: true, color: C.muted }), { before: 100, after: 0, line: 240 }));

// ----------------------------------------------------------------- une fiche
function fiche(d) {
  const pt = POINT(d.point);
  const out = [];
  out.push(h1(`FD${d.n}`, d.titre));
  out.push(p([
    badge(`Point ${d.point}`, C.gov, 8.5), t('   ', { size: 9 }),
    t(pt.kind, { size: 9, bold: true, color: C.gov.badge }), t('   ·   ', { size: 9, color: C.muted }),
    t(pt.titre, { size: 9, color: C.muted, italic: true }),
  ], { after: 140 }));

  out.push(h2('Question posée'));
  out.push(body([t(d.question, { size: 10, color: C.ink })]));

  const cw = widths(W, [50, 50]);
  out.push(h2('État du corpus'));
  out.push(new Table({
    columnWidths: cw, width: { size: W, type: WidthType.DXA },
    rows: [
      headRow(['Ce que le corpus couvre', 'Ce qu\'il ne couvre pas'], cw),
      row([cell(txt(d.couvert, { size: 9 }), cw[0]), cell(txt(d.nonCouvert, { size: 9 }), cw[1], { fill: C.gov.fill })]),
    ],
  }));

  out.push(h2('Qui est compétent pour trancher'));
  out.push(body([t(d.competent, { size: 9.5 })]));

  const ow = widths(W, [34, 66]);
  out.push(h2('Options'));
  const oRows = [headRow(['Option', 'Conséquences'], ow)];
  for (const o of d.options) {
    oRows.push(row([
      cell(txt(o.titre, { size: 9, bold: true, color: C.ink }), ow[0], { fill: C.core.fill }),
      cell(txt(o.consequences, { size: 9 }), ow[1]),
    ]));
  }
  out.push(new Table({ columnWidths: ow, width: { size: W, type: WidthType.DXA }, rows: oRows }));

  out.push(spacer(120));
  out.push(band('Ce que le corpus établit — constat, non recommandation', C.learn, W, { size: 9 }));
  out.push(p(t(d.eclairage, { size: 9.5, color: C.ink }), { after: 120, line: 276, align: AlignmentType.JUSTIFIED }));

  out.push(h2('Effets sur la carte si la décision est prise'));
  out.push(body([t(d.effets, { size: 9.5 })]));
  return out;
}

const B = [];
DECISIONS.forEach((d, i) => {
  if (i) B.push(spacer(240));
  B.push(...fiche(d));
});

const doc = new Document({
  creator: CFG.proposedBy, title: CFG.title, styles: K.docStyles(),
  sections: [
    { properties: K.secProps(K.A4), ...K.hf(W, CFG), children: A },
    { properties: K.secProps(K.A4), ...K.hf(W, CFG), children: B },
  ],
});
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('✔', path.basename(OUT), Math.round(buf.length / 1024) + ' Ko'); });
