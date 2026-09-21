#!/usr/bin/env node
/**
 * SENTINEL DEFENSE — Note d'accompagnement du dossier : ce qui est remis, ce qui est demandé.
 *
 *   node build_note_docx.js
 *
 * Word A4 paysage dans la charte du corpus. Les parties rédigées sont dans note_content.js ; tout ce
 * qui est dénombrable est calculé ici, à partir du corpus lui-même — documents, capacités, workflows,
 * services, indicateurs, points du registre, questions ouvertes. Une note dont les chiffres seraient
 * recopiés deviendrait fausse au premier ajout.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { Document, Packer, Table, WidthType, AlignmentType } = require('docx');
const K = require('./charte.js');
const CT = require('./content.js');
const { DECISIONS } = require('./decisions_content.js');
const N = require('./note_content.js');
const { build, DOCS } = require('./map_services.js');
const { C, t, p, cell, row, h1, h2, body, badge, headRow, widths, txt, band, spacer, bullets } = K;

const OUT = path.join(__dirname, 'SENTINEL_DEFENSE_Capability_Architecture_Note_Accompagnement.docx');
const CFG = {
  title: 'Capability Architecture SENTINEL DEFENSE — Note d\'accompagnement',
  version: 'v1.0', classification: 'DIFFUSION RESTREINTE',
  org: 'SENTINEL DEFENSE  ·  DIRECTION DE LA TRANSFORMATION DATA', orgShort: 'SENTINEL DEFENSE',
  proposedBy: 'HIDIYA', proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle',
  date: '21 septembre 2026',
};
const W = K.A4L_W;

// ---------------------------------------------------------------- ce que le corpus permet de compter
const { dumps } = build();
const KEYS = Object.keys(DOCS);
const COUNT = {
  cs: CT.L1.length,
  sub: Object.values(CT.L2).reduce((a, l) => a + l.length, 0),
  wf: KEYS.length,
  steps: KEYS.reduce((a, k) => a + dumps[k].steps.length, 0),
  svc: KEYS.reduce((a, k) => a + dumps[k].services.length, 0),
  ind: KEYS.reduce((a, k) => a + dumps[k].indicators.length, 0),
};
const byKind = (kind) => CT.POINTS.map((pt, i) => ({ ...pt, n: i + 1 })).filter(pt => pt.kind === kind);
const KINDS = ['Manque', 'À confirmer', 'Arbitrage', 'Hypothèse', 'Décision prise'];
// le graphe n'est lu que pour ses totaux ; son absence ne doit pas empêcher de produire la note
let META = null;
try { META = JSON.parse(fs.readFileSync(path.join(__dirname, '../graph/graph.json'), 'utf8')).meta; } catch { /* graphe non encore généré */ }

const rich = (s) => {
  // **gras** dans les textes rédigés
  const out = [];
  for (const part of s.split(/(\*\*[^*]+\*\*)/g)) {
    if (!part) continue;
    if (part.startsWith('**')) out.push(t(part.slice(2, -2), { size: 9.5, bold: true, color: C.ink }));
    else out.push(t(part, { size: 9.5 }));
  }
  return out;
};

const A = [];

// ---------------------------------------------------------------- 1. objet
A.push(h1('1', 'Objet du dossier'));
for (const s of N.OBJET) A.push(body(rich(s)));

// ---------------------------------------------------------------- 2. périmètre et réserves
A.push(h1('2', 'Périmètre et réserves — à lire avant tout le reste'));
for (const s of N.PERIMETRE) A.push(body(rich(s)));
if (META) {
  A.push(spacer(80));
  A.push(band('Types de données prévus par le modèle et volontairement laissés vides', C.gov, W, { size: 9 }));
  A.push(p(t(META.emptyTypes.join('   ·   '), { size: 9.5, bold: true, color: C.gov.badge }), { after: 120, line: 260 }));
}

// ---------------------------------------------------------------- 3. ce que contient le dossier
A.push(h1('3', 'Ce que contient le dossier'));
const iw = widths(W, [22, 12, 66]);
const inv = [headRow(['Niveau', 'Nombre', 'Ce que c\'est'], iw)];
const INV = [
  ['Capacités souveraines', COUNT.cs, "Niveau 1 — ce que l'État acquiert, formulé en effets opérationnels et stable dans le temps."],
  ['Sous-capacités', COUNT.sub, "Niveau 2 — la décomposition de chaque capacité en résultats, non en technologies."],
  ['Workflows', COUNT.wf, "Niveau 3 — les processus opérationnels, considérés comme des réalisations qui supportent les capacités."],
  ['Étapes de processus', COUNT.steps, "Le détail des processus, avec leurs décisions, leurs contrôles humains et leurs verrous de gouvernance."],
  ['Services habilitants', COUNT.svc, "Niveau 4 — ce que la plateforme apporte à chaque étape. C'est là, et là seulement, que les technologies apparaissent."],
  ['Indicateurs de pilotage', COUNT.ind, "Rattachés à une étape précise. Aucun ne porte de cible : une cible relève de la doctrine de l'institution."],
];
for (const [l, n, d] of INV) {
  inv.push(row([
    cell(txt(l, { size: 9, bold: true, color: C.ink }), iw[0], { fill: C.core.fill }),
    cell(txt(String(n), { size: 10, bold: true, align: AlignmentType.CENTER }), iw[1]),
    cell(txt(d, { size: 9 }), iw[2]),
  ]));
}
A.push(new Table({ columnWidths: iw, width: { size: W, type: WidthType.DXA }, rows: inv }));
if (META) {
  A.push(p(t(`L'ensemble est également remis sous forme d'un graphe exploitable par machine : ${META.nodes} objets et ${META.edges} relations typées, dérivés mécaniquement des mêmes sources. Il permet d'interroger le dossier — « quels services portent cette sous-capacité », « quels processus touche ce point d'architecture » — sans relire les documents.`,
    { size: 8.5, italic: true, color: C.muted }), { before: 100, after: 0, line: 240 }));
}

// ---------------------------------------------------------------- 4. comment le lire
A.push(h1('4', 'Par où entrer, selon le lecteur'));
const lw = widths(W, [26, 40, 34]);
const lec = [headRow(['Lecteur', 'Ce qu\'il y trouve', 'Ordre de lecture'], lw)];
for (const l of N.LECTURE) {
  lec.push(row([
    cell(txt(l.qui, { size: 9, bold: true, color: C.ink }), lw[0], { fill: C.core.fill }),
    cell(txt(l.quoi, { size: 9 }), lw[1]),
    cell(txt(l.ordre, { size: 8.5, italic: true, color: C.muted }), lw[2]),
  ]));
}
A.push(new Table({ columnWidths: lw, width: { size: W, type: WidthType.DXA }, rows: lec }));

// ---------------------------------------------------------------- 5. ce qui est demandé
const B = [];
B.push(h1('5', 'Ce qui est demandé à l\'institution'));
for (const s of N.DEMANDE) B.push(body(rich(s)));
N.DEMANDES.forEach((d, i) => {
  B.push(h2(`${i + 1}.  ${d.titre}`));
  B.push(body([t(d.detail, { size: 9.5 })]));
});

B.push(h2('Les questions instruites, à trancher'));
const dw = widths(W, [8, 54, 38]);
const dec = [headRow(['Fiche', 'Question', 'Compétent'], dw)];
for (const d of DECISIONS) {
  dec.push(row([
    cell(p([badge(`FD${d.n}`, C.gov, 8.5)], { after: 0 }), dw[0], { fill: C.gov.fill }),
    cell(txt(d.titre, { size: 9, bold: true, color: C.ink }), dw[1]),
    cell(txt(d.competent, { size: 8.5 }), dw[2]),
  ]));
}
B.push(new Table({ columnWidths: dw, width: { size: W, type: WidthType.DXA }, rows: dec }));

B.push(h2('L\'état du registre'));
const rw = widths(W, [18, 10, 72]);
const reg = [headRow(['Nature', 'Nombre', 'Ce que cela veut dire'], rw)];
const SENS = {
  'Manque': "Un processus ou un mécanisme absent du dossier. Les manques de modélisation ont été comblés ; ceux qui restent relèvent de la doctrine et font l'objet d'une fiche de décision.",
  'À confirmer': "Une information que les processus ne permettent pas d'établir. Elle reste vide dans le dossier plutôt que d'être supposée.",
  'Arbitrage': "Un choix de découpage défendable dans les deux sens. Une option a été retenue et documentée ; l'alternative reste écrite.",
  'Hypothèse': "Un choix retenu lors d'une revue, qui peut être infirmé sans remettre en cause la carte.",
  'Décision prise': "Un point tranché dans ce dossier, avec son motif. Il peut être rouvert, en connaissance de cause.",
};
for (const kind of KINDS) {
  const list = byKind(kind);
  if (!list.length) continue;
  reg.push(row([
    cell(txt(kind, { size: 9, bold: true, color: C.ink }), rw[0], { fill: kind === 'Manque' ? C.gov.fill : C.core.fill }),
    cell(txt(String(list.length), { size: 10, bold: true, align: AlignmentType.CENTER }), rw[1]),
    cell(txt(SENS[kind], { size: 8.5 }), rw[2]),
  ]));
}
B.push(new Table({ columnWidths: rw, width: { size: W, type: WidthType.DXA }, rows: reg }));

B.push(h2('Les points ouverts, un par un'));
const pw = widths(W, [7, 15, 78]);
const pts = [headRow(['N°', 'Nature', 'Point'], pw)];
for (const kind of ['Manque', 'À confirmer', 'Arbitrage', 'Hypothèse']) {
  for (const pt of byKind(kind)) {
    pts.push(row([
      cell(txt(String(pt.n), { size: 9, bold: true, align: AlignmentType.CENTER }), pw[0]),
      cell(txt(pt.kind, { size: 8.5, color: kind === 'Manque' ? C.gov.badge : C.muted, bold: kind === 'Manque' }), pw[1],
        kind === 'Manque' ? { fill: C.gov.fill } : {}),
      cell(txt(pt.titre, { size: 9 }), pw[2]),
    ]));
  }
}
B.push(new Table({ columnWidths: pw, width: { size: W, type: WidthType.DXA }, rows: pts }));

// ---------------------------------------------------------------- 6. ce que le ministère construit
B.push(h1('6', 'Ce que le ministère seul peut construire'));
for (const s of N.CONSTRUIRE) B.push(body(rich(s)));
B.push(...bullets([
  "L'organisation réelle : quelles unités portent quelles sous-capacités, qui contribue à quels processus.",
  "Le patrimoine de données : quelles données sont produites et consommées à chaque étape.",
  "L'architecture logique et technique : quels services applicatifs réalisent les services habilitants, sur quelles technologies.",
  "La trajectoire : quelles sous-capacités sont livrées, dans quel ordre et à quelle échéance.",
], { size: 9.5 }));
B.push(p(t("Ces quatre couches se construisent sur le gabarit du modèle de données remis, à partir des textes officiels publiés — et non à partir de documents transmis à titre privé.", { size: 8.5, italic: true, color: C.muted }), { before: 80, after: 0, line: 240 }));

// ---------------------------------------------------------------- 7. traçabilité
B.push(h1('7', 'Traçabilité et vérifiabilité'));
for (const s of N.TRACABILITE) B.push(body(rich(s)));
B.push(spacer(80));
B.push(band('Ce qui peut être vérifié par quiconque reprend le dossier', C.habil, W, { size: 9 }));
B.push(...bullets([
  "Que chaque référence de service citée dans un texte existe bien dans le processus correspondant.",
  "Que chaque sous-capacité est réalisée par au moins un processus, et chaque service rattaché à au moins une étape.",
  "Que les documents régénérés sont identiques à ceux remis, à l'octet près.",
  "Qu'aucune fiche de décision n'instruit un point déjà tranché.",
], { size: 9.5 }));

const doc = new Document({
  creator: CFG.proposedBy, title: CFG.title, styles: K.docStyles(),
  sections: [
    { properties: K.secProps(K.A4), ...K.hf(W, CFG), children: A },
    { properties: K.secProps(K.A4), ...K.hf(W, CFG), children: B },
  ],
});
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('✔', path.basename(OUT), Math.round(buf.length / 1024) + ' Ko'); });
