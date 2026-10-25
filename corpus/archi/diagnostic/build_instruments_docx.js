#!/usr/bin/env node
/**
 * SENTINEL DEFENSE — Diagnostic terrain de la Phase 0 : instruments d'enquête (Word) et export du questionnaire.
 *
 *   node build_instruments_docx.js            # contrôle, document Word, et questionnaire.json pour le XLSForm
 *   node build_instruments_docx.js --check
 *
 * Contrôles : chaque question renvoie à des hypothèses existantes ; chaque hypothèse prévue pour une méthode a au
 * moins une question dans l'instrument correspondant (Q questionnaire, E guides, G groupe, O grille), et une
 * hypothèse servie par un instrument porte la méthode de cet instrument ; chaque
 * liste de choix existe ; les logigrammes de la grille existent ; règles d'écriture.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { Document, Packer, Table, WidthType } = require('docx');
const K = require('../charte.js');
const I = require('./instruments_content.js');
const R = require('./hypotheses_content.js');
const G = require('../../graph/graph.json');
const { C, t, cell, row, h1, h2, body, headRow, widths, txt, bullets } = K;

// ---------------------------------------------------------------- contrôles
const err = [];
const ids = new Set(R.H.map(h => h.id));
const regles = (s, ou) => {
  if (s.includes('—')) err.push(`${ou} : tiret long`);
  if (/’/.test(s)) err.push(`${ou} : apostrophe typographique`);
  if (/,\s+(pas|jamais)\s/i.test(s)) err.push(`${ou} : antithèse`);
};
const couvre = { Q: new Set(), E: new Set(), G: new Set(), O: new Set() };
const noms = new Set();
for (const x of I.QUESTIONS) {
  if (noms.has(x.id)) err.push(`question ${x.id} en double`); noms.add(x.id);
  if (x.choix && !I.CHOIX[x.choix]) err.push(`question ${x.id} : liste ${x.choix} inconnue`);
  if (['select_one', 'select_multiple'].includes(x.type) && !x.choix) err.push(`question ${x.id} : liste manquante`);
  for (const h of x.hyp) { if (!ids.has(h)) err.push(`question ${x.id} : hypothèse ${h} inconnue`); couvre.Q.add(h); }
  regles(x.texte, `question ${x.id}`);
}
for (const g of I.GUIDES) for (const th of g.themes) for (const qq of th.questions) {
  for (const h of qq.hyp) { if (!ids.has(h)) err.push(`guide ${g.id} : hypothèse ${h} inconnue`); couvre.E.add(h); }
  regles(qq.texte, `guide ${g.id}`);
}
for (const s of I.GROUPE.sequences) for (const h of s.hyp) { if (!ids.has(h)) err.push(`groupe : hypothèse ${h} inconnue`); couvre.G.add(h); }
const wf = new Map(G.nodes.filter(n => n.type === 'Workflow').map(n => [n.key, n]));
for (const f of I.FLUX) {
  for (const k of f.logigrammes) if (!wf.has(k)) err.push(`flux ${f.id} : logigramme ${k} inconnu`);
  for (const h of f.hyp) { if (!ids.has(h)) err.push(`flux ${f.id} : hypothèse ${h} inconnue`); couvre.O.add(h); }
}
for (const r of I.RELEVES_SITE) for (const h of r.hyp) couvre.O.add(h);
for (const s of [...I.INTRO_ENTRETIEN, ...I.GROUPE.regles, ...I.GROUPE.sequences.map(x => x.contenu), ...I.FLUX.map(f => f.consigne), ...I.RELEVES_SITE.map(r => r.texte)]) regles(s, 'texte');
for (const h of R.H) for (const m of ['Q', 'E', 'G', 'O']) {
  if (h.methodes.includes(m) && !couvre[m].has(h.id)) err.push(`${h.id} prévoit « ${R.METHODES[m]} » sans question dans l'instrument`);
  if (!h.methodes.includes(m) && couvre[m].has(h.id)) err.push(`${h.id} est servie par l'instrument « ${R.METHODES[m]} », absent de ses méthodes`);
}
if (err.length) { err.forEach(e => console.error('ERREUR ' + e)); process.exit(1); }

// export du questionnaire pour le formulaire numérique
fs.writeFileSync(path.join(__dirname, 'questionnaire.json'), JSON.stringify({ CHOIX: I.CHOIX, SECTIONS: I.SECTIONS, QUESTIONS: I.QUESTIONS }, null, 1));
if (process.argv.includes('--check')) { console.log(`OK : ${I.QUESTIONS.length} questions, ${I.GUIDES.length} guides, ${I.FLUX.length} flux`); process.exit(0); }

// ---------------------------------------------------------------- document
const OUT = path.join(__dirname, 'SENTINEL_DEFENSE_Diagnostic_Instruments.docx');
const CFG = { title: 'Diagnostic terrain : instruments d\'enquête', version: 'v1.0', classification: 'DIFFUSION RESTREINTE',
  org: 'SENTINEL DEFENSE  ·  PHASE 0  ·  DIAGNOSTIC', orgShort: 'SENTINEL DEFENSE', proposedBy: 'HIDIYA',
  proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle' };
const W = K.A4L_W, S = 8.5;
const lignes = (arr, o = {}) => (arr.length ? arr : ['']).map(x => txt(String(x), { size: o.size || S, italic: o.italic, color: o.color }));
const tableau = (cols, pct, rows, o = {}) => {
  const w = widths(W, pct);
  return new Table({ columnWidths: w, width: { size: W, type: WidthType.DXA }, rows: [headRow(cols, w),
    ...rows.map(r => row(r.map((v, j) => cell(Array.isArray(v) ? v : txt(String(v ?? ''), { size: o.size || S, bold: j === 0 && !o.normal, color: j === 0 ? C.ink : undefined }), w[j]))))] });
};
const A = [];

A.push(h1('', 'Lire ce document'));
A.push(...bullets([
  `Quatre instruments, construits à partir du registre des hypothèses : le questionnaire (${I.QUESTIONS.length} questions), ${I.GUIDES.length} guides d'entretien, le guide du groupe de discussion et la grille d'observation directe (${I.FLUX.length} types de flux).`,
  'Chaque question indique les hypothèses qu\'elle sert. Le tableau de couverture en fin de document montre, pour chaque hypothèse, les instruments qui y répondent.',
  'Aucune donnée nominative n\'est recueillie : niveau, type de site, catégorie de fonction et code de site seulement.',
  'Le questionnaire existe aussi en formulaire numérique (XLSForm) pour KoboToolbox ou ODK, utilisable hors ligne ; les questions ne s\'affichent qu\'aux niveaux concernés.',
  'Ces instruments s\'essaient d\'abord sur un site pilote, puis s\'ajustent.',
], { size: 9.5 }));

// questionnaire
A.push(h1('1', 'Questionnaire'));
A.push(body([t('Une version par niveau : la colonne « Niveaux » indique à qui la question est posée. Les choix proposés sont des catégories de réponse ; aucune valeur n\'est attendue.', { size: 9.5 })]));
for (const [sec, lib] of I.SECTIONS) {
  const qs = I.QUESTIONS.filter(x => x.section === sec);
  A.push(h2(`${sec}  ${lib}`));
  A.push(tableau(['N°', 'Question', 'Réponse', 'Niveaux', 'Hypothèses'], [5, 40, 33, 10, 12],
    qs.map(x => [x.id, [txt((x.groupe ? `${x.groupe} ` : '') + x.texte, { size: S, color: C.ink }), ...(x.si ? [txt(`Condition : ${x.si.replace(/\$\{(\w+)\}/g, '$1')}`, { size: 7, italic: true, color: C.muted })] : [])],
      x.choix ? lignes(I.CHOIX[x.choix].map(([, l]) => `☐ ${l}`)) : (x.type === 'integer' ? 'Nombre : ______' : 'Réponse libre : ____________________'),
      x.niveaux.join(' · '), x.hyp.join(' · ') || '']), { normal: true }));
}

// guides
A.push(h1('2', 'Guides d\'entretien'));
A.push(h2('Ouverture commune'));
A.push(...bullets(I.INTRO_ENTRETIEN, { size: 9.5 }));
A.push(body([t('Conduite : questions ouvertes, dans l\'ordre que suit la conversation ; les relances servent quand la réponse reste générale. Demander toujours un exemple récent et précis.', { size: 9.5, italic: true })]));
for (const g of I.GUIDES) {
  A.push(h2(`${g.id}  ${g.population}  ·  ${g.niveaux.join(', ')}`));
  A.push(tableau(['Thème', 'Questions', 'Relances', 'Hypothèses'], [16, 42, 30, 12],
    g.themes.flatMap(th => th.questions.map((qq, i) => [i ? '' : th.titre, qq.texte, lignes(qq.relances, { italic: true }), qq.hyp.join(' · ')]))));
}

// groupe
A.push(h1('3', 'Guide du groupe de discussion'));
A.push(...bullets(I.GROUPE.regles, { size: 9.5 }));
A.push(tableau(['Séquence', 'Déroulé', 'Hypothèses'], [22, 62, 16], I.GROUPE.sequences.map(s => [s.titre, s.contenu, s.hyp.join(' · ')])));

// observation
A.push(h1('4', 'Grille d\'observation directe'));
A.push(body([t('L\'observateur n\'intervient pas. Il note l\'heure de chaque étape, qui agit, sur quel support, les attentes et leur motif, les recopies, ce qui se perd ou s\'ajoute, et l\'écart avec l\'étape prévue par le logigramme de référence. Aucun nom : les acteurs sont désignés par leur fonction.', { size: 9.5 })]));
A.push(h2('Relevés communs à chaque site'));
A.push(...bullets(I.RELEVES_SITE.map(r => `${r.texte} (${r.hyp.join(', ')})`), { size: 9.5 }));
for (const f of I.FLUX) {
  A.push(h2(`${f.id}  ${f.titre}  ·  ${f.niveaux.join(', ')}  ·  hypothèses ${f.hyp.join(', ')}`));
  A.push(body([t(f.consigne, { size: 9.5 })]));
  const etapes = f.logigrammes.flatMap(k => G.nodes.filter(n => n.type === 'Step' && n.workflow === k).sort((a, b) => a.order - b.order)
    .map(s => `${wf.get(k).label} ${s.num} : ${s.label}`));
  A.push(tableau(['Étapes de référence (logigrammes)'], [100], [[lignes(etapes, { size: 7.5 })]], { normal: true }));
  A.push(tableau(I.COLONNES_OBS, [4, 7, 7, 13, 10, 10, 8, 11, 7, 11, 12], Array.from({ length: 6 }, (_, i) => [String(i + 1), '', '', '', '', '', '', '', '', '', '']), { normal: true }));
}

// couverture
A.push(h1('5', 'Couverture des hypothèses'));
A.push(tableau(['Hypothèse', 'Méthodes prévues', 'Questions', 'Guides', 'Groupe', 'Flux observés'], [36, 12, 14, 14, 8, 16],
  R.H.map(h => [`${h.id}  ${h.hyp.length > 90 ? h.hyp.slice(0, 88) + '…' : h.hyp}`, h.methodes.join(' · '),
    I.QUESTIONS.filter(x => x.hyp.includes(h.id)).map(x => x.id).join(' · '),
    I.GUIDES.filter(g => g.themes.some(th => th.questions.some(qq => qq.hyp.includes(h.id)))).map(g => g.id).join(' · '),
    I.GROUPE.sequences.some(s => s.hyp.includes(h.id)) ? 'oui' : '',
    [...I.FLUX.filter(f => f.hyp.includes(h.id)).map(f => f.id), ...(I.RELEVES_SITE.some(r => r.hyp.includes(h.id)) ? ['relevé du site'] : [])].join(' · ')]), { size: 7.5, normal: true }));

const doc = new Document({ creator: 'HIDIYA', title: CFG.title, styles: K.docStyles(),
  sections: [{ properties: K.secProps(K.A4), ...K.hf(W, CFG), children: A }] });
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('✔', path.basename(OUT), Math.round(buf.length / 1024) + ' Ko', `· ${I.QUESTIONS.length} questions, ${I.GUIDES.length} guides, ${I.FLUX.length} flux`); });
