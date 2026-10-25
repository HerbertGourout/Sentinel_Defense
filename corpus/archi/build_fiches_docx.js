#!/usr/bin/env node
'use strict';
/**
 * SENTINEL DEFENSE — Fiches détaillées de capacité CS01 à CS10 (deuxième étape).
 *   node build_fiches_docx.js
 * Assemble, pour chaque capacité : énoncé, apports, garanties, sous-capacités et services habilitants
 * (niveau 2 → niveau 4), logigrammes réalisateurs, contrôles, indicateurs, dépendances, conditions et
 * points ouverts, état de couverture. Tout ce qui n'est pas narratif est lu dans content.js,
 * map_services.js et les exports --dump des 25 logigrammes.
 */
const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, PageBreak, Table, WidthType, AlignmentType, VerticalAlign } = require('docx');
const K = require('./charte.js');
const CT = require('./content.js');
const { FICHES, GARANTIES, NIVEAUX, MATURITE } = require('./fiches_content.js');
const { notes: RESERVES } = require('../reserves.js');
const { build, DOCS } = require('./map_services.js');
const { C, t, p, cell, row, h1, h2, body, badge, headRow, widths, txt, bullets, band, spacer, bd, NOB, TABLE_NOB, unsplittable } = K;

const OUT = path.join(__dirname, 'SENTINEL_DEFENSE_Capability_Architecture_Etape2_Fiches.docx');
const CFG = {
  title: 'Capability Architecture SENTINEL DEFENSE : Fiches de capacité',
  version: 'v1.0', classification: 'DIFFUSION RESTREINTE',
  org: 'SENTINEL DEFENSE  ·  DIRECTION DE LA TRANSFORMATION DATA', orgShort: 'SENTINEL DEFENSE',
  proposedBy: 'HIDIYA', proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle',
  date: require('../graph/graph.json').meta.corpus,
};
const W = K.A4L_W;
const { byCS, dumps } = build();
const NAT_ROLE = { principal: 'Réalisateur principal', contrib: 'Contributeur' };

// ----------------------------------------------------------------- utilitaires
const matrixByWf = Object.fromEntries(CT.MATRIX.map(m => [m.wf, m]));
const wfTitle = (k) => dumps[k].title;
function contributors(csId) {
  // logigrammes dont la colonne « contrib » cite csId, hors réalisateurs principaux
  return CT.MATRIX.filter(m => m.cs !== csId && m.contrib.split('·').map(s => s.trim()).includes(csId)).map(m => m.wf);
}
function pointsFor(cs) {
  const wfs = cs.workflows;
  return CT.POINTS.filter(pt => (pt.titre + ' ' + pt.detail).includes(cs.id) || wfs.some(w => new RegExp('\\b' + w + '\\b', 'i').test(pt.titre + ' ' + pt.detail)));
}
const note = (text, pal) => new Table({ columnWidths: [W], width: { size: W, type: WidthType.DXA }, borders: TABLE_NOB,
  rows: [row([cell(p([t('Hypothèse de travail retenue : ', { size: 9, bold: true, color: pal.badge }), t(text, { size: 9, color: C.ink2, italic: true })], { after: 0, line: 250 }), W,
    { fill: pal.fill, margins: { top: 90, bottom: 90, left: 140, right: 140 }, borders: { top: NOB.top, bottom: NOB.bottom, left: bd(pal.stroke, 18), right: NOB.right } })])] });

// ----------------------------------------------------------------- une fiche
function fiche(cs, index) {
  const pal = K.CS_PAL(cs.id), F = FICHES[cs.id], out = [];
  const subs = CT.L2[cs.id];
  const svc = byCS[cs.id];
  const nSvc = Object.values(svc).reduce((a, l) => a + l.length, 0);
  const contribs = contributors(cs.id);
  const inds = cs.workflows.flatMap(k => dumps[k].indicators.map(i => ({ ...i, k })));
  const controls = cs.workflows.flatMap(k => dumps[k].steps.filter(s => s.nature !== 'Étape métier').map(s => ({ ...s, k })));
  const covered = subs.filter(s => !/Aucun logigramme/.test(s.wf)).length;

  if (index > 0) out.push(new Paragraph({ children: [new PageBreak()] }));

  // ---- bandeau de fiche
  out.push(new Table({ columnWidths: [W], width: { size: W, type: WidthType.DXA }, borders: TABLE_NOB, rows: [row([cell([
    p([t(`FICHE DE CAPACITÉ  ·  ${cs.type.toUpperCase()}`, { size: 8.5, bold: true, color: pal.badge, spacing: 30 })], { after: 60 }),
    p([badge(cs.id, pal, 13), t('   ', { size: 13 }), t(cs.nom, { size: 17, bold: true, color: C.ink })], { after: 40, line: 300 }),
    p(t(cs.objectif, { size: 10, italic: true, color: C.ink2 }), { after: 0, line: 260 }),
  ], W, { fill: pal.fill, margins: { top: 140, bottom: 140, left: 200, right: 200 }, borders: { top: bd(pal.stroke, 18), bottom: bd(pal.stroke, 6), left: bd(pal.stroke, 6), right: bd(pal.stroke, 6) } })])] }));
  out.push(spacer(120));

  // ---- 1. énoncé + carte d'identité
  const idW = widths(W, [64, 36]);
  out.push(new Table({ columnWidths: idW, width: { size: W, type: WidthType.DXA }, borders: TABLE_NOB, rows: [row([
    cell([h2(`${cs.id}.1   Énoncé`), body(t(F.enonce, { size: 10, color: C.ink2 }))], idW[0], { borders: NOB, margins: { top: 0, bottom: 0, left: 0, right: 200 } }),
    cell([
      p(t('Carte d\'identité', { size: 9, bold: true, color: pal.badge, spacing: 10 }), { after: 60 }),
      ...[
        ['Type', cs.type], ['Bénéficiaires', cs.beneficiaires],
        ['Réalisateurs (niveau 3)', cs.workflows.map(wfTitle).join(' · ')],
        ['Contributeurs', contribs.length ? contribs.map(wfTitle).join(' · ') : '-'],
        ['Sous-capacités', `${subs.length}dont ${covered} couvertes par un logigramme`],
        ['Services habilitants (niveau 4)', `${nSvc}`],
        ['Contrôles humains et de gouvernance', `${controls.length}`],
        ['Indicateurs de pilotage', `${inds.length}`],
      ].map(([k, v]) => p([t(k + '  ', { size: 8.5, bold: true, color: C.ink }), t(v, { size: 8.5, color: C.ink2 })], { after: 40, line: 240 })),
    ], idW[1], { fill: C.bg, margins: { top: 120, bottom: 120, left: 160, right: 160 }, borders: { top: bd(pal.stroke, 8), bottom: NOB.bottom, left: NOB.left, right: NOB.right } }),
  ], { split: true })] }));

  // ---- 2. apports
  out.push(h2(`${cs.id}.2   Ce que l'État acquiert`));
  out.push(...bullets(F.apport, { size: 10 }));
  // une durée citée dans les apports est un objectif (point 22) : la réserve l'accompagne
  if (F.apport.some(a => /\b(secondes|minutes|heures)\b/.test(a))) {
    out.push(p(t(RESERVES.apport, { size: 8.5, italic: true, color: C.muted }), { before: 60, after: 0, line: 360 }));
  }

  // ---- 3. garanties
  const gW = widths(W, [16, 84]);
  const gRows = [headRow(['Garantie', 'Comment la capacité la porte : étape ou service qui l\'assure'], gW)];
  for (const [key, label] of GARANTIES) {
    const v = F.garanties[key] || '-';
    const weak = /^(Assurée par|Non portée)|À confirmer/.test(v);
    gRows.push(row([
      cell(txt(label, { bold: true, size: 9, color: weak ? C.muted : C.ink }), gW[0], { fill: weak ? undefined : pal.fill }),
      cell(txt(v, { size: 9, color: weak ? C.muted : C.ink2, italic: weak }), gW[1]),
    ]));
  }
  out.push(unsplittable(new Table({ columnWidths: gW, width: { size: W, type: WidthType.DXA }, rows: gRows }), W, `${cs.id}.3   Garanties de souveraineté, de sécurité et de contrôle humain`));

  // ---- 4. sous-capacités et services habilitants
  out.push(h2(`${cs.id}.4   Sous-capacités (niveau 2) et services habilitants qui les réalisent (niveau 4)`));
  out.push(body(t('Chaque service est cité avec sa référence « Capacité Cnn » telle qu\'elle figure dans le document de logigramme correspondant, et l\'étape à laquelle il est rattaché. Un service peut servir deux sous-capacités lorsqu\'il porte une garantie transverse (chiffrement, retour d\'expérience).', { size: 9, color: C.muted })));
  const sW = widths(W, [15, 30, 55]);
  for (const sub of subs) {
    const list = svc[sub.id] || [];
    const missing = /Aucun logigramme/.test(sub.wf);
    out.push(spacer(40));
    out.push(band([
      p([badge(sub.id, missing ? C.gov : pal, 8.5), t('   ' + sub.nom, { size: 10, bold: true, color: C.ink })], { after: 30, line: 250 }),
      p([t(sub.desc + '   ', { size: 8.5, color: C.ink2 }), t(sub.wf, { size: 8, italic: true, color: missing ? C.gov.badge : C.muted })], { after: 0, line: 235 }),
    ], missing ? C.gov : pal, W, { pad: 70 }));
    if (list.length) {
      const rws = [headRow(['Référence', 'Service habilitant', 'Valeur ajoutée pour la sous-capacité'], sW)];
      for (const sv of list) rws.push(row([
        cell([p([t(sv.ref, { size: 8.5, bold: true, color: C.sentinel.badge }), t('  ·  ét. ' + sv.steps.join(', '), { size: 8, color: C.muted })], { after: 10, line: 230 }),
              p(t(sv.doc, { size: 7.5, color: C.muted, italic: true }), { after: 0, line: 220 })], sW[0]),
        cell(txt(sv.title, { bold: true, size: 9, color: C.ink }), sW[1]),
        cell(txt(sv.valeur || '-', { size: 8.5, italic: true }), sW[2]),
      ]));
      out.push(new Table({ columnWidths: sW, width: { size: W, type: WidthType.DXA }, rows: rws }));
    } else {
      out.push(p(t(missing ? 'Aucun service habilitant : la sous-capacité n\'est portée par aucun logigramme. À traiter avant de considérer la capacité comme couverte.' : 'Aucun service habilitant rattaché.', { size: 9, italic: true, color: C.gov.badge }), { before: 60, after: 60, line: 360 }));
    }
  }

  // ---- 5. logigrammes réalisateurs et contributeurs
  out.push(h2(`${cs.id}.5   Logigrammes réalisateurs et contributeurs (niveau 3)`));
  const wW = widths(W, [16, 10, 22, 24, 28]);
  const wRows = [headRow(['Logigramme', 'Rôle', 'Acteurs concernés', 'Produits / résultats', 'Données sensibles manipulées'], wW)];
  for (const k of cs.workflows) { const m = matrixByWf[k]; wRows.push(row([
    cell([txt(m.titre, { bold: true, size: 9, color: C.ink }), p(t(k + '  ·  ' + m.sous, { size: 7.5, color: C.muted }), { after: 0 })], wW[0], { fill: pal.fill }),
    cell(txt(NAT_ROLE.principal, { size: 8.5, bold: true, color: pal.badge }), wW[1]),
    cell(txt(m.acteurs, { size: 8.5 }), wW[2]), cell(txt(m.produits, { size: 8.5 }), wW[3]), cell(txt(m.donnees, { size: 8.5 }), wW[4]),
  ])); }
  for (const k of contribs) { const m = matrixByWf[k]; wRows.push(row([
    cell([txt(m.titre, { bold: true, size: 9, color: C.ink2 }), p(t(k + '  ·  rattaché à ' + m.cs, { size: 7.5, color: C.muted }), { after: 0 })], wW[0]),
    cell(txt(NAT_ROLE.contrib, { size: 8.5, color: C.muted }), wW[1]),
    cell(txt(m.acteurs, { size: 8.5, color: C.muted }), wW[2]), cell(txt(m.produits, { size: 8.5, color: C.muted }), wW[3]), cell(txt(m.donnees, { size: 8.5, color: C.muted }), wW[4]),
  ])); }
  out.push(new Table({ columnWidths: wW, width: { size: W, type: WidthType.DXA }, rows: wRows }));

  // ---- 6. contrôles
  out.push(h2(`${cs.id}.6   Contrôles humains, décisions et verrous de gouvernance`));
  const cW = widths(W, [22, 8, 16, 54]);
  const cRows = [headRow(['Logigramme', 'Étape', 'Nature', 'Intitulé'], cW)];
  const NPAL = { 'Contrôle humain': C.habil, 'Gouvernance / sécurité': C.gov, 'Décision': { fill: 'FFF2CC', badge: 'A16207', stroke: 'BF9000', band: 'FBF0C4' } };
  for (const s of controls) cRows.push(row([
    cell(txt(wfTitle(s.k), { size: 8.5 }), cW[0]), cell(txt(s.num, { bold: true, size: 9, color: C.ink, align: AlignmentType.CENTER }), cW[1]),
    cell(p(badge(s.nature, NPAL[s.nature], 7.5), { after: 0 }), cW[2]), cell(txt(s.title, { size: 9, color: C.ink }), cW[3]),
  ]));
  out.push(new Table({ columnWidths: cW, width: { size: W, type: WidthType.DXA }, rows: cRows }));
  const loops = cs.workflows.flatMap(k => dumps[k].loops.map(l => `${wfTitle(k)} : ${l.label} (${l.from} vers ${l.to})`));
  if (loops.length) out.push(p([t('Boucles et raccords  ', { size: 8.5, bold: true, color: C.ink }), t(loops.join('  ·  '), { size: 8.5, color: C.ink2 })], { before: 80, after: 0, line: 240 }));

  // ---- 7. indicateurs
  out.push(h2(`${cs.id}.7   Indicateurs de pilotage`));
  out.push(body(t('Hérités des logigrammes réalisateurs ; le sens indique l\'évolution recherchée. Les cibles relèvent de la doctrine de l\'institution et ne sont pas fournies : la colonne est à renseigner.', { size: 9, color: C.muted })));
  const iW = widths(W, [22, 34, 22, 8, 8, 6]);
  const iRows = [headRow(['Logigramme', 'Indicateur', 'Mesuré à', 'Famille', 'Sens', 'Cible'], iW)];
  for (const i of inds) iRows.push(row([
    cell(txt(wfTitle(i.k), { size: 8.5 }), iW[0]), cell(txt(i.label, { size: 9, bold: true, color: C.ink }), iW[1]), cell(txt(i.at, { size: 8.5, color: C.muted }), iW[2]),
    cell(txt(i.famille, { size: 8.5 }), iW[3]), cell(txt(i.sens === 'À augmenter' ? '▲  à augmenter' : '▼  à réduire', { size: 8.5, color: i.sens === 'À augmenter' ? C.habil.badge : C.sentinel.badge, bold: true }), iW[4]),
    cell(txt('. . . . .', { size: 8.5, color: C.muted2, align: AlignmentType.CENTER }), iW[5], { fill: 'FFF9E6' }),
  ]));
  out.push(new Table({ columnWidths: iW, width: { size: W, type: WidthType.DXA }, rows: iRows }));

  // ---- 8. dépendances
  out.push(h2(`${cs.id}.8   Dépendances`));
  const amont = CT.DEPS.filter(d => d.vers.includes(cs.id) || (d.vers === 'toutes' && d.de !== cs.id));
  const aval = CT.DEPS.filter(d => d.de.includes(cs.id) || (d.de.includes('toutes') && cs.id !== 'CS10'));
  const dW = widths(W, [50, 50]);
  out.push(new Table({ columnWidths: dW, width: { size: W, type: WidthType.DXA }, borders: TABLE_NOB, rows: [row([
    cell([p(t('Reçoit de', { size: 9, bold: true, color: pal.badge, spacing: 8 }), { after: 50 }),
      ...(amont.length ? bullets(amont.map(d => `${d.de} - ${d.quoi}`), { size: 9, color: pal.badge }) : [txt('-', { size: 9 })])], dW[0], { borders: NOB, margins: { top: 0, bottom: 0, left: 0, right: 200 } }),
    cell([p(t('Fournit à', { size: 9, bold: true, color: pal.badge, spacing: 8 }), { after: 50 }),
      ...(aval.length ? bullets(aval.map(d => `${d.vers} - ${d.quoi}`), { size: 9, color: pal.badge }) : [txt('-', { size: 9 })])], dW[1], { borders: NOB, margins: { top: 0, bottom: 0, left: 0, right: 0 } }),
  ], { split: true })] }));

  // ---- 9. conditions, hypothèse, points ouverts
  out.push(h2(`${cs.id}.9   Conditions de succès, hypothèses et points ouverts`));
  out.push(...bullets(F.conditions, { size: 9.5 }));
  if (F.hypothese) { out.push(spacer(60)); out.push(note(F.hypothese, pal)); }
  const pts = pointsFor(cs);
  if (pts.length) {
    out.push(p(t('Points d\'architecture concernés (document d\'étape 1, section 7)', { size: 9, bold: true, color: C.ink }), { before: 120, after: 50 }));
    out.push(...bullets(pts.map(pt => `[${pt.kind}] ${pt.titre}`), { size: 9, color: C.muted }));
  }

  // ---- 10. état de couverture
  const cov = [
    ['Sous-capacités', `${covered} / ${subs.length} couvertes par au moins un logigramme`],
    ['Services habilitants', `${nSvc} rattachés`],
    ['Logigrammes', `${cs.workflows.length} réalisateur${cs.workflows.length > 1 ? 's' : ''}, ${contribs.length} contributeur${contribs.length > 1 ? 's' : ''}`],
    ['Contrôles', `${controls.filter(c => c.nature === 'Contrôle humain').length} humains · ${controls.filter(c => c.nature === 'Gouvernance / sécurité').length} gouvernance · ${controls.filter(c => c.nature === 'Décision').length} décisions · ${loops.length} boucles`],
    ['Indicateurs', `${inds.length}, sans cible fixée`],
    ['Garanties portées en propre', `${GARANTIES.filter(([k]) => !/^(Assurée par|Non portée)|À confirmer/.test(F.garanties[k] || '-')).length} / 7`],
  ];
  const kW = widths(W, [22, 78]);
  out.push(unsplittable(new Table({ columnWidths: kW, width: { size: W, type: WidthType.DXA }, rows: cov.map(([a, b]) => row([
    cell(txt(a, { bold: true, size: 9, color: C.ink }), kW[0], { fill: pal.fill }), cell(txt(b, { size: 9 }), kW[1])])) }), W, `${cs.id}.10   État de couverture`));

  // ---- 11. niveaux de maturité (ajout v1.1)
  const mW = widths(W, [7, 17, 76]);
  const mRows = [headRow(['Niveau', 'Intitulé', 'Ce que ce niveau signifie pour la capacité'], mW)];
  MATURITE[cs.id].forEach((desc, n) => {
    const target = n === 4;   // cible décrite par le corpus
    mRows.push(row([
      cell(txt(String(n), { bold: true, size: 10, color: target ? pal.badge : C.ink, align: AlignmentType.CENTER }), mW[0], { fill: target ? pal.fill : undefined }),
      cell(txt(NIVEAUX[n], { bold: true, size: 9, color: target ? pal.badge : C.ink }), mW[1], { fill: target ? pal.fill : undefined }),
      cell(txt(desc, { size: 9 }), mW[2], { fill: target ? pal.fill : undefined }),
    ]));
  });
  mRows.push(row([cell(txt(RESERVES.maturite, { size: 8.5, italic: true, color: C.muted }), W, { span: 3, borders: NOB })]));
  out.push(unsplittable(new Table({ columnWidths: mW, width: { size: W, type: WidthType.DXA }, rows: mRows }), W, `${cs.id}.11   Niveaux de maturité : proposition à calibrer`));
  return out;
}

// ----------------------------------------------------------------- document
const A = [];
A.push(p(t('CAPABILITY ARCHITECTURE  ·  DEUXIÈME ÉTAPE', { size: 11, bold: true, color: C.accent, spacing: 40 }), { after: 200, before: 200, line: 360 }));
A.push(p(t('Fiches de capacité CS01 à CS10', { size: 30, bold: true, color: C.ink }), { after: 60, before: 120, line: 360 }));
A.push(p(t('Dix capacités souveraines, décrites jusqu\'aux services habilitants qui les réalisent', { size: 14, italic: true, color: C.muted }), { after: 200 }));
A.push(p([t('Version ', { size: 9, color: C.muted }), t(CFG.version, { size: 9, bold: true, color: C.ink }), t('    ·    ', { size: 9, color: C.muted2 }),
  t(CFG.date, { size: 9, color: C.ink }), t('    ·    ', { size: 9, color: C.muted2 }), t(CFG.classification, { size: 9, bold: true, color: C.ink }),
  t('    ·    Se lit avec le document d\'étape 1 : Capability Map', { size: 9, color: C.muted })], { after: 240 }));

A.push(h1('0', 'Guide de lecture des fiches'));
A.push(body(t('Chaque fiche suit la même structure en onze rubriques, de sorte qu\'un lecteur puisse comparer les capacités entre elles et retrouver, pour chacune, la même information au même endroit.', { size: 10.5 })));
const GUIDE = [
  ['.1  Énoncé', 'Ce que la capacité permet à l\'État de faire, en une lecture ; carte d\'identité chiffrée en regard.'],
  ['.2  Ce que l\'État acquiert', 'Les effets opérationnels et de souveraineté, extraits des valeurs ajoutées des logigrammes.'],
  ['.3  Garanties', 'Souveraineté, confidentialité, résilience, interopérabilité, auditabilité, sécurité, contrôle humain : avec l\'étape ou le service qui porte chacune. « Assurée par … » : garantie portée par une autre capacité, le plus souvent CS09 ; « Non portée » : garantie que la capacité ne porte pas, avec son motif ; « À confirmer » : non établie par le corpus.'],
  ['.4  Sous-capacités et services', 'Le niveau 2 et, sous chaque sous-capacité, les services habilitants de niveau 4 qui la réalisent, cités avec leur référence « Capacité Cnn » du document de logigramme.'],
  ['.5  Logigrammes', 'Réalisateurs principaux et contributeurs, avec acteurs, produits et données sensibles issus de la matrice de traçabilité.'],
  ['.6  Contrôles', 'Toutes les étapes humaines, de gouvernance et de décision des logigrammes réalisateurs, avec leurs boucles.'],
  ['.7  Indicateurs', 'Hérités des logigrammes réalisateurs ; colonne « Cible » à renseigner par l\'institution.'],
  ['.8  Dépendances', 'Ce que la capacité reçoit des autres et ce qu\'elle leur fournit.'],
  ['.9  Conditions et points ouverts', 'Conditions de succès, hypothèse de travail retenue pour les arbitrages, renvoi aux points d\'architecture de l\'étape 1.'],
  ['.10  État de couverture', 'Sous-capacités couvertes, services, contrôles, indicateurs, garanties portées en propre.'],
  ['.11  Niveaux de maturité', 'Échelle 0 à 5 commune aux dix capacités (fragmenté, numérisé, standardisé, intégré, automatisé et mesuré, résilient et souverain) décrite pour la capacité ; le corpus décrit la cible de niveau 4. Proposition à calibrer avec l\'institution.'],
];
const guW = widths(W, [22, 78]);
A.push(new Table({ columnWidths: guW, width: { size: W, type: WidthType.DXA }, rows: GUIDE.map(([a, b]) => row([
  cell(txt(a, { bold: true, size: 9.5, color: C.ink }), guW[0], { fill: C.bg }), cell(txt(b, { size: 9.5 }), guW[1])])) }));
A.push(body(t('Les quatre arbitrages laissés ouverts à l\'issue de l\'étape 1 (production et BRQ, périmètre de la gestion des alertes, rattachement de la logistique, dualité de l\'assistance IA) sont traités avec le rattachement principal retenu dans la Capability Map ; chaque fiche concernée porte l\'hypothèse de travail en rubrique .9. Production et BRQ font exception : l\'arbitrage se tranche au Gate 1 de la Phase 0, sur le verdict du diagnostic terrain (hypothèse H43). Aucun contenu métier n\'est inventé : les rubriques .4 à .8 sont assemblées mécaniquement depuis les ' + Object.keys(dumps).length + ' logigrammes.', { size: 10 }), { before: 160 }));

// synthèse de couverture
A.push(h1('0 bis', 'Vue d\'ensemble : couverture des dix capacités'));
const ovW = widths(W, [6, 30, 10, 12, 12, 14, 8, 8]);
const ovRows = [headRow(['Id', 'Capacité', 'Type', 'Sous-capacités couvertes', 'Services habilitants', 'Contrôles (hum. · gouv. · déc.)', 'Indicateurs', 'Garanties'], ovW)];
let TOT = { sub: 0, cov: 0, svc: 0, ind: 0 };
for (const cs of CT.L1) {
  const pal = K.CS_PAL(cs.id), subs = CT.L2[cs.id], covered = subs.filter(s => !/Aucun logigramme/.test(s.wf)).length;
  const nSvc = Object.values(byCS[cs.id]).reduce((a, l) => a + l.length, 0);
  const ctrl = cs.workflows.flatMap(k => dumps[k].steps.filter(s => s.nature !== 'Étape métier'));
  const inds = cs.workflows.reduce((a, k) => a + dumps[k].indicators.length, 0);
  const gar = GARANTIES.filter(([k]) => !/^(Assurée par|Non portée)|À confirmer/.test(FICHES[cs.id].garanties[k] || '-')).length;
  TOT.sub += subs.length; TOT.cov += covered; TOT.svc += nSvc; TOT.ind += inds;
  ovRows.push(row([
    cell(p(badge(cs.id, pal, 8.5), { after: 0 }), ovW[0], { fill: pal.fill }), cell(txt(cs.nom, { size: 9, bold: true, color: C.ink }), ovW[1]),
    cell(txt(cs.type, { size: 8.5, color: pal.badge, bold: true }), ovW[2]),
    cell(txt(`${covered} / ${subs.length}`, { size: 9, color: covered < subs.length ? C.gov.badge : C.ink2, bold: covered < subs.length, align: AlignmentType.CENTER }), ovW[3]),
    cell(txt(String(nSvc), { size: 9, align: AlignmentType.CENTER }), ovW[4]),
    cell(txt(`${ctrl.filter(c => c.nature === 'Contrôle humain').length} · ${ctrl.filter(c => c.nature === 'Gouvernance / sécurité').length} · ${ctrl.filter(c => c.nature === 'Décision').length}`, { size: 9, align: AlignmentType.CENTER }), ovW[5]),
    cell(txt(String(inds), { size: 9, align: AlignmentType.CENTER }), ovW[6]),
    cell(txt(`${gar} / 7`, { size: 9, align: AlignmentType.CENTER }), ovW[7]),
  ]));
}
ovRows.push(row([cell(txt('', { size: 9 }), ovW[0]), cell(txt('Total', { size: 9, bold: true, color: C.ink }), ovW[1]), cell(txt('', { size: 9 }), ovW[2]),
  cell(txt(`${TOT.cov} / ${TOT.sub}`, { size: 9, bold: true, align: AlignmentType.CENTER }), ovW[3]), cell(txt(`${TOT.svc} rattachements`, { size: 9, bold: true, align: AlignmentType.CENTER }), ovW[4]),
  cell(txt('', { size: 9 }), ovW[5]), cell(txt(String(TOT.ind), { size: 9, bold: true, align: AlignmentType.CENTER }), ovW[6]), cell(txt('', { size: 9 }), ovW[7])]));
A.push(new Table({ columnWidths: ovW, width: { size: W, type: WidthType.DXA }, rows: ovRows }));
// Phrase de synthèse calculée : recopier ces nombres à la main les rendrait faux au premier ajout.
{
  const seen = {};
  for (const cs of Object.keys(byCS)) for (const sub of Object.keys(byCS[cs])) for (const sv of byCS[cs][sub]) {
    const key = sv.k + ':' + sv.ref; seen[key] = (seen[key] || 0) + 1;
  }
  const distincts = Object.keys(seen).length;
  const multi = Object.values(seen).filter(n => n > 1).length;
  const orphelines = TOT.sub - TOT.cov;
  A.push(p(t(`Les ${distincts} services habilitants du corpus donnent ${TOT.svc} rattachements : ${multi} servent plusieurs sous-capacités parce qu'ils portent une garantie transverse : chiffrement (CS09.7) ou retour d'expérience (CS10.5). ${orphelines === 0 ? 'Aucune sous-capacité n\'est sans logigramme.' : `${orphelines} sous-capacité(s) restent sans logigramme.`}`,
    { size: 8.5, italic: true, color: C.muted }), { before: 100, after: 0, line: 360 }));
}

// fiches
const B = [];
CT.L1.forEach((cs, i) => B.push(...fiche(cs, i)));

const doc = new Document({
  creator: CFG.proposedBy, title: CFG.title, styles: K.docStyles(),
  sections: [
    { properties: K.secProps(K.A4), ...K.hf(W, CFG), children: A },
    { properties: K.secProps(K.A4), ...K.hf(W, CFG), children: B },
  ],
});
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('✔', path.basename(OUT), Math.round(buf.length / 1024) + ' Ko'); });
