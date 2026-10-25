#!/usr/bin/env node
/**
 * SENTINEL DEFENSE — Diagnostic terrain de la Phase 0 : note méthodologique et plan d'échantillonnage.
 *
 *   node build_methode_docx.js
 *
 * La démarche par niveau, la typologie des sites, les types de documents et la fenêtre de la composante c2 sont
 * lus dans le dossier de projet ; les hypothèses servies par chaque méthode sont comptées dans le registre.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { Document, Packer, Table, WidthType } = require('docx');
const K = require('../charte.js');
const M = require('./methode_content.js');
const R = require('./hypotheses_content.js');
const P = require('../projet_content.js');
const { C, t, cell, row, h1, h2, body, headRow, widths, txt, band, bullets } = K;

// contrôles : chaque méthode du registre est décrite ; chaque population citée ici existe dans la note
const err = [];
for (const k of Object.keys(R.METHODES)) if (!M.METHODES.find(m => m.code === k)) err.push(`méthode ${k} du registre non décrite`);
const sec = (titre) => P.DOSSIER.c2.find(s => s.titre === titre) || err.push(`rubrique du dossier introuvable : ${titre}`);
const DEMARCHE = sec('Démarche par niveau'), TYPO = sec('Typologie des sites'), DOCS = sec('Documents étudiés'), FAIRE = sec('Ce que l\'étude terrain doit faire');
const c2 = P.COMPOSANTES.find(c => c.id === 'c2');
for (const s of [...M.OBJECTIFS, ...M.CRITERES_SITES, ...M.ETHIQUE, ...M.CONTROLE_QUALITE]) {
  if (s.includes('—')) err.push('tiret long : ' + s.slice(0, 40));
  if (/,\s+(pas|jamais)\s/.test(s)) err.push('antithèse : ' + s.slice(0, 40));
}
if (err.length) { err.forEach(e => console.error('ERREUR ' + e)); process.exit(1); }

const OUT = path.join(__dirname, 'SENTINEL_DEFENSE_Diagnostic_Note_methodologique.docx');
const CFG = { title: 'Diagnostic terrain : note méthodologique et plan d\'échantillonnage', version: 'v1.0', classification: 'DIFFUSION RESTREINTE',
  org: 'SENTINEL DEFENSE  ·  PHASE 0  ·  DIAGNOSTIC', orgShort: 'SENTINEL DEFENSE', proposedBy: 'HIDIYA',
  proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle' };
const W = K.A4L_W, S = 8.5;
const lignes = (arr, o = {}) => arr.map(x => txt(String(x), { size: o.size || S }));
const tableau = (cols, pct, rows, o = {}) => {
  const w = widths(W, pct);
  return new Table({ columnWidths: w, width: { size: W, type: WidthType.DXA }, rows: [headRow(cols, w),
    ...rows.map(r => row(r.map((v, j) => cell(Array.isArray(v) ? v : txt(String(v ?? ''), { size: S, bold: j === 0, color: j === 0 ? C.ink : undefined }), w[j],
      j === 0 && o.fill ? { fill: o.fill } : {}))))] });
};
const parMethode = (code) => R.H.filter(h => h.methodes.includes(code));
const A = [];

A.push(h1('', 'Lire cette note'));
A.push(body([t('Cette note décrit comment le diagnostic terrain de la Phase 0 (composante c2) sera conduit, et auprès de qui. ', { size: 9.5 }),
  t('Elle se présente aux responsables de l\'institution pour validation avant la campagne.', { size: 9.5, bold: true, color: C.ink }),
  t(` Elle accompagne le registre des hypothèses (${R.H.length} hypothèses) : chaque méthode y renvoie, et chaque instrument d'enquête sera construit à partir de lui.`, { size: 9.5 })]));
A.push(...bullets([
  'La démarche par niveau, la typologie des sites et les types de documents sont repris du dossier de projet, sans reformulation.',
  'Les effectifs (sites, questionnaires, entretiens, documents) sont des propositions ou des paramètres à fixer avec l\'institution ; leur origine est indiquée.',
  `La composante c2 se déroule du mois ${c2.debut} au mois ${c2.fin} de la Phase 0 ; les trois ateliers de validation ouverts au lancement se concluent avec ses résultats.`,
], { size: 9.5 }));

A.push(h1('1', 'Objectifs'));
A.push(...bullets(M.OBJECTIFS, { size: 9.5 }));
A.push(h2('Ce que le dossier de projet demande à l\'étude terrain'));
A.push(tableau(['Objet', 'Contenu'], [22, 78], FAIRE.items.map(i => [i.titre, i.texte || ''])));

A.push(h1('2', 'Questions de recherche'));
A.push(body([t('Les questions sont celles du registre, regroupées par thème. Chaque thème appelle plusieurs méthodes.', { size: 9.5 })]));
A.push(tableau(['Thème', 'Hypothèses', 'Priorité haute', 'Méthodes mobilisées'], [44, 18, 14, 24],
  R.THEMES.map(([k, lib]) => { const hs = R.H.filter(h => h.theme === k);
    return [`${k}  ${lib}`, hs.map(h => h.id).join(' · '), hs.filter(h => h.priorite === 'Haute').length, [...new Set(hs.flatMap(h => h.methodes))].join(' · ')]; })));

A.push(h1('3', 'Les méthodes'));
A.push(tableau(['Méthode', 'Ce qu\'elle établit', 'Auprès de qui', 'Comment', 'Ce qu\'elle produit', 'Hypothèses servies'], [12, 20, 15, 20, 15, 18],
  M.METHODES.map(m => [`${m.code}  ${m.nom}`, m.role, m.aupres, m.comment, m.produit, `${parMethode(m.code).length} : ${parMethode(m.code).map(h => h.id).join(' · ')}`])));
const seules = R.H.filter(h => h.priorite === 'Haute' && h.methodes.length < 2);
A.push(h2('Triangulation'));
A.push(body([t(seules.length
  ? `Les hypothèses de priorité haute sont vérifiées, lorsque c'est possible, par au moins deux méthodes. Exceptions : ${seules.map(h => `${h.id} (${h.methodes.map(c => R.METHODES[c].toLowerCase()).join(', ')})`).join(' ; ')}. Pour elles, la méthode prévue fait foi.`
  : 'Chaque hypothèse de priorité haute est vérifiée par au moins deux méthodes, comptées dans le registre et dans les instruments.', { size: 9.5 })]));

A.push(h1('4', 'Démarche par niveau'));
A.push(body([t('Reprise du dossier de projet.', { size: 9.5, italic: true, color: C.muted })]));
A.push(tableau(['Niveau', 'Rôle dans la chaîne', 'Étapes sur site'], [20, 34, 46], DEMARCHE.items.map(i => [i.titre, i.texte || '', lignes(i.liste || [])])));

A.push(h1('5', 'Plan d\'échantillonnage'));
A.push(h2('Typologie des sites (dossier de projet)'));
A.push(body([t(TYPO.intro || '', { size: 9.5 })]));
A.push(tableau(['Type de site', 'Caractéristiques'], [22, 78], TYPO.items.map(i => [i.titre, i.texte || ''])));
A.push(h2('Effectifs proposés'));
A.push(tableau(['Élément', 'Proposition', 'Origine', 'Remarque'], [20, 32, 24, 24], M.ECHANTILLON));
A.push(h2('Critères de choix des sites'));
A.push(...bullets(M.CRITERES_SITES, { size: 9.5 }));
A.push(h2('Populations'));
A.push(tableau(['Population (par fonction)', 'Niveaux', 'Méthodes'], [56, 18, 26], M.POPULATIONS));
A.push(h2('Documents à collecter (dossier de projet)'));
A.push(tableau(['Type de document', 'Description'], [30, 70], DOCS.items.map(i => [i.titre, i.texte || ''])));

A.push(h1('6', 'Déroulé'));
A.push(tableau(['Ordre', 'Étape', 'Contenu'], [8, 22, 70], [
  ['1', 'Préparation', 'Validation de cette note et du registre avec les responsables ; désignation des sites et des points focaux ; mandat écrit ; autorisations d\'accès aux documents.'],
  ['2', 'Instruments', 'Questionnaires, guides d\'entretien et de groupe, grille d\'observation, fiches de collecte et d\'inventaire, construits à partir du registre.'],
  ['3', 'Site pilote', 'Essai des instruments sur un site, puis ajustement.'],
  ['4', 'Campagne', 'Niveau 1 puis niveau 2, en suivant les flux de l\'unité à l\'échelon ; niveau 3 ; entretiens de niveau 4 ; numérisation au fil des visites.'],
  ['5', 'Traitement', 'Saisie et contrôle des questionnaires ; codage des entretiens par hypothèse ; chronologies des observations ; mesures des lignes de base.'],
  ['6', 'Restitution', 'Rapports de site ; rapport « pratiques et contraintes » (livrable d1) avec le verdict de chaque hypothèse et la matrice des écarts.'],
]));

A.push(h1('7', 'Organisation et rôles'));
A.push(tableau(['Rôle', 'Responsabilités'], [28, 72], M.ROLES));

A.push(h1('8', 'Éthique, confidentialité et sécurité'));
A.push(...bullets(M.ETHIQUE, { size: 9.5 }));

A.push(h1('9', 'Contrôle de la qualité'));
A.push(...bullets(M.CONTROLE_QUALITE, { size: 9.5 }));

A.push(h1('10', 'Livrables du diagnostic'));
A.push(tableau(['Livrable', 'Contenu'], [30, 70], [
  ['Rapports de site', 'Un par site : pratiques, contraintes, mesures, écarts relevés.'],
  ['Lignes de base', 'Valeurs mesurées des trois lignes de base du dossier et des indicateurs de bout en bout du diagnostic.'],
  ['Matrice des écarts', 'Pour chaque logigramme confronté à la pratique : prévu, observé, écart, cause.'],
  ['Corpus numérisé et annoté', 'Documents décrits, sous chaîne de garde ; référence annotée pour la lecture automatique.'],
  ['Rapport « pratiques et contraintes » (d1)', 'Verdict de chaque hypothèse avec sa preuve et son effet sur le cadre.'],
]));

const doc = new Document({ creator: 'HIDIYA', title: CFG.title, styles: K.docStyles(),
  sections: [{ properties: K.secProps(K.A4), ...K.hf(W, CFG), children: A }] });
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('✔', path.basename(OUT), Math.round(buf.length / 1024) + ' Ko', '· exceptions de triangulation :', seules.map(h => h.id).join(' ')); });
