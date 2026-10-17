#!/usr/bin/env node
/**
 * SENTINEL DEFENSE — Diagnostic terrain de la Phase 0 : cadre administratif et éthique, et analyse et restitution.
 *
 *   node build_cadre_analyse_docx.js
 *
 * Deux documents. La matrice des écarts reprend les étapes des logigrammes confrontés par la composante c2
 * (et ceux des flux observés) depuis le graphe ; le tableau des verdicts reprend les hypothèses du registre ;
 * les définitions des indicateurs de bout en bout sont lues dans le graphe.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { Document, Packer, Table, WidthType } = require('docx');
const K = require('../charte.js');
const CA = require('./cadre_content.js');
const AN = require('./analyse_content.js');
const R = require('./hypotheses_content.js');
const I = require('./instruments_content.js');
const P = require('../projet_content.js');
const G = require('../../graph/graph.json');
const { C, t, p, cell, row, h1, h2, body, headRow, widths, txt, band, bullets, spacer } = K;

// contrôles
const err = [];
const ids = new Set(R.H.map(h => h.id));
for (const l of AN.LIGNES_BASE) if (!ids.has(l.hyp)) err.push(`ligne de base : hypothèse ${l.hyp} inconnue`);
const e2e = new Map(G.nodes.filter(n => n.type === 'E2EIndicator').map(n => [+n.id.split(':')[1], n]));
for (const l of AN.LIGNES_BASE) if (l.e2e && !e2e.has(l.e2e)) err.push(`indicateur ${l.e2e} inconnu`);
const textes = [...CA.LETTRE.texte, ...CA.NOTE_INFO.texte, ...CA.ENGAGEMENT.texte, ...CA.PROTOCOLE.flat(), ...CA.MANUEL.flatMap(m => m.points), ...AN.TRAITEMENTS.flat()];
for (const s of textes) { if (s.includes('—')) err.push('tiret long : ' + s.slice(0, 40)); if (/,\s+(pas|jamais)\s/.test(s)) err.push('antithèse : ' + s.slice(0, 40)); }
if (err.length) { err.forEach(e => console.error('ERREUR ' + e)); process.exit(1); }

const W = K.A4L_W, S = 8.5;
const lignes = (arr, o = {}) => (arr.length ? arr : ['']).map(x => txt(String(x), { size: o.size || S }));
const tableau = (cols, pct, rows, o = {}) => {
  const w = widths(W, pct);
  return new Table({ columnWidths: w, width: { size: W, type: WidthType.DXA }, rows: [headRow(cols, w),
    ...rows.map(r => row(r.map((v, j) => cell(Array.isArray(v) ? v : txt(String(v ?? ''), { size: o.size || S, bold: j === 0 && !o.normal, color: j === 0 ? C.ink : undefined }), w[j]))))] });
};
const cfg = (titre) => ({ title: titre, version: 'v1.0', classification: 'DIFFUSION RESTREINTE', org: 'SENTINEL DEFENSE  ·  PHASE 0  ·  DIAGNOSTIC',
  orgShort: 'SENTINEL DEFENSE', proposedBy: 'HIDIYA', proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle' });
const ecrire = (nom, titre, A) => {
  const doc = new Document({ creator: 'HIDIYA', title: titre, styles: K.docStyles(), sections: [{ properties: K.secProps(K.A4), ...K.hf(W, cfg(titre)), children: A }] });
  return Packer.toBuffer(doc).then(buf => { fs.writeFileSync(path.join(__dirname, nom), buf); console.log('✔', nom, Math.round(buf.length / 1024) + ' Ko'); });
};
const modele = (m) => [h2(m.titre), p(t(`Usage : ${m.usage}`, { size: 9, italic: true, color: C.muted }), { after: 80 }),
  band('Modèle à compléter (champs entre crochets)', C.core, W, { size: 8.5 }), ...m.texte.map(x => body([t(x, { size: 10 })]))];

// ---------------------------------------------------------------- 1. cadre administratif et éthique
const A = [];
A.push(h1('', 'Lire ce document'));
A.push(...bullets([
  'Cinq pièces encadrent le diagnostic terrain : la lettre d\'introduction, la note d\'information des participants avec leur consentement, l\'engagement de confidentialité des enquêteurs, le protocole de traitement des données et le manuel de l\'enquêteur.',
  'Les modèles sont à compléter (champs entre crochets) ; ils ne contiennent aucun nom ni aucun lieu réel.',
  'Le protocole de traitement des données est validé par l\'autorité de sécurité avant la première visite.',
], { size: 9.5 }));
A.push(h1('1', 'Lettre d\'introduction'));
A.push(...modele(CA.LETTRE).slice(1));
A.push(h1('2', 'Information et consentement des participants'));
A.push(...modele(CA.NOTE_INFO).slice(1));
A.push(h2('Consentement à recueillir'));
A.push(...bullets(CA.NOTE_INFO.consentement.map(x => `☐ ${x}`), { size: 9.5 }));
A.push(h1('3', 'Engagement de confidentialité de l\'enquêteur'));
A.push(...modele(CA.ENGAGEMENT).slice(1));
A.push(h1('4', 'Protocole de traitement des données'));
A.push(tableau(['Rubrique', 'Règle'], [22, 78], CA.PROTOCOLE));
A.push(h1('5', 'Manuel de l\'enquêteur'));
for (const m of CA.MANUEL) { A.push(h2(m.titre)); A.push(...bullets(m.points, { size: 9.5 })); }
A.push(h2('Codes'));
A.push(tableau(['Code', 'Signification'], [20, 80], [
  ...Object.entries(R.NIVEAUX).map(([k, v]) => [k, `Niveau : ${v}`]), ...Object.entries(R.SITES).map(([k, v]) => [k, `Type de site : ${v}`]),
  ['Code du site', 'Attribué par l\'équipe : lettre du type de site suivie d\'un numéro d\'ordre'], ['Code enquêteur', 'Attribué par le responsable du diagnostic'],
]));

// ---------------------------------------------------------------- 2. analyse et restitution
const B = [];
B.push(h1('', 'Lire ce document'));
B.push(...bullets([
  'Comment les données du diagnostic sont traitées, comment chaque ligne de base se calcule, comment chaque hypothèse reçoit son verdict, et sous quelle forme on restitue.',
  'Les formules des indicateurs de bout en bout s\'appuient sur leur définition dans le cadre ; aucune valeur n\'est posée à l\'avance.',
  'La matrice des écarts et le tableau des verdicts sont préremplis à partir du corpus : il reste à les compléter sur le terrain.',
], { size: 9.5 }));
B.push(h1('1', 'Plan d\'analyse'));
B.push(tableau(['Source', 'Traitement', 'Produit'], [18, 52, 30], AN.TRAITEMENTS));
B.push(h2('Lignes de base et indicateurs'));
B.push(tableau(['Mesure', 'Définition dans le cadre', 'Formule de calcul', 'Source', 'Hypothèse'], [20, 26, 30, 14, 10],
  AN.LIGNES_BASE.map(l => [l.nom || e2e.get(l.e2e).label, l.e2e ? e2e.get(l.e2e).def : 'Dossier de projet, composante c2', l.formule, l.source, l.hyp])));
B.push(h2('Verdict d\'une hypothèse'));
B.push(tableau(['Verdict', 'Règle'], [18, 82], AN.VERDICTS));
B.push(body([t('Niveau de preuve, du plus fort au plus faible : ', { size: 9.5, bold: true }), t(AN.PREUVE.join(' ; ') + '. Un verdict s\'appuie sur le niveau le plus fort disponible.', { size: 9.5 })], { before: 80 }));

B.push(h1('2', 'Gabarit du rapport de site'));
B.push(tableau(['Rubrique', 'Contenu'], [26, 74], AN.RAPPORT_SITE));

B.push(h1('3', 'Matrice des écarts entre logigramme et pratique'));
B.push(body([t('Une matrice par logigramme confronté à la pratique. « Prévu » reprend l\'étape du logigramme de référence ; on note ce qui est observé, l\'écart (conforme, différent, absent, inversé, ajouté), sa cause et l\'ajustement proposé.', { size: 9.5 })]));
const c2 = P.COMPOSANTES.find(c => c.id === 'c2');
const confrontes = [...new Set([...c2.workflows, ...I.FLUX.flatMap(f => f.logigrammes)])];
const wf = new Map(G.nodes.filter(n => n.type === 'Workflow').map(n => [n.key, n]));
for (const k of confrontes) {
  B.push(h2(`Logigramme « ${wf.get(k).label} »`));
  const etapes = G.nodes.filter(n => n.type === 'Step' && n.workflow === k).sort((a, b) => a.order - b.order);
  B.push(tableau(['Étape prévue', 'Observé', 'Écart', 'Cause', 'Ajustement proposé'], [32, 22, 10, 18, 18], etapes.map(s => [`${s.num}  ${s.label}`, '', '', '', '']), { size: 7.5, normal: true }));
}

B.push(h1('4', 'Gabarit du rapport « pratiques et contraintes » (livrable d1)'));
B.push(tableau(['Partie', 'Contenu'], [26, 74], AN.RAPPORT_D1));
B.push(h2('Tableau des verdicts'));
B.push(tableau(['Hypothèse', 'Verdict', 'Niveau de preuve', 'Preuves', 'Effet sur le cadre'], [40, 10, 14, 18, 18],
  R.H.map(h => [`${h.id}  ${h.hyp}`, '', '', '', '']), { size: 7.5, normal: true }));

Promise.all([
  ecrire('SENTINEL_DEFENSE_Diagnostic_Cadre_ethique.docx', 'Diagnostic terrain : cadre administratif et éthique', A),
  ecrire('SENTINEL_DEFENSE_Diagnostic_Analyse_et_restitution.docx', 'Diagnostic terrain : analyse et restitution', B),
]).then(() => console.log('logigrammes de la matrice :', confrontes.join(', ')));
