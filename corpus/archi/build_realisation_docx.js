#!/usr/bin/env node
/**
 * SENTINEL DEFENSE — Profils et outils de réalisation des logigrammes.
 *
 *   node build_realisation_docx.js
 *
 * Word A4 paysage dans la charte du corpus. Le contenu vient de realisation_content.js (catalogues) et de
 * realisation/*.js (un chapitre par logigramme) ; l'intitulé des logigrammes, leur capacité et leurs services
 * habilitants sont relus dans le graphe. La génération refuse une source incomplète (realisation_check.js).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { Document, Packer, Table, WidthType, AlignmentType } = require('docx');
const K = require('./charte.js');
const { FAMILLES, PROFILS, COUCHES, OUTILS, LOGIGRAMMES, COMPOSANTS } = require('./realisation_content.js');
const CT_lettres = require('./content.js').lettres;
const { controler, CLES } = require('./realisation_check.js');
const G = require('../graph/graph.json');
const { C, CS_PAL, t, p, cell, row, h1, h2, body, badge, headRow, widths, txt, band, spacer, bullets } = K;

const erreurs = controler();
if (erreurs.length) { erreurs.forEach(m => console.error('ERREUR ' + m)); process.exit(1); }

const OUT = path.join(__dirname, 'SENTINEL_DEFENSE_Capability_Architecture_Profils_Outils.docx');
const CFG = {
  title: 'Capability Architecture SENTINEL DEFENSE : Profils et outils de réalisation',
  version: 'v1.0', classification: 'DIFFUSION RESTREINTE',
  org: 'SENTINEL DEFENSE  ·  DIRECTION DE LA TRANSFORMATION DATA', orgShort: 'SENTINEL DEFENSE',
  proposedBy: 'HIDIYA', proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle',
  date: require('../graph/graph.json').meta.corpus,
};
const W = K.A4L_W;
const S = 8.5; // taille du texte des tableaux

const caps = G.nodes.filter(n => n.type === 'Capability').sort((a, b) => a.id.localeCompare(b.id));
const wf = (k) => G.nodes.find(n => n.id === `wf:${k}`);
const servicesDe = (k) => G.nodes.filter(n => n.type === 'Service' && n.workflow === k)
  .sort((a, b) => Number(a.ref.slice(1)) - Number(b.ref.slice(1)));
// ordre de lecture : capacité par capacité, et dans chaque capacité l'ordre du cycle (celui de build.sh)
const ordre = caps.flatMap(c => CLES.filter(k => wf(k).capability === c.id));
if (ordre.length !== 25) throw new Error(`${ordre.length} logigrammes rangés par capacité, 25 attendus`);
const nomCourt = (k) => wf(k).label;
const candidats = (o) => `${o.candidats.join(', ')}, ou équivalent`;
const ou = (l) => (l.services || []).join(' · ');

// ----------------------------------------------------------------- lecture et catalogues
const A = [];
A.push(h1('', 'Lire ce document'));
A.push(body([
  t('Ce document répond à une question simple : ', { size: 9.5 }),
  t('pour réaliser chaque logigramme de référence, qui doit intervenir, pour faire quoi, et avec quels outils ?', { size: 9.5, bold: true, color: C.ink }),
  t(' Il comprend un chapitre par logigramme, dans l\'ordre des capacités. Chaque chapitre dit ce que la réalisation demande, les profils qui interviennent et leur rôle sur ce logigramme, les outils candidats et leur usage, et ce que la Phase 0 doit éprouver avant d\'engager la réalisation. Chaque profil et chaque outil est rattaché aux services habilitants du logigramme qu\'il réalise : aucun service n\'est laissé sans profil ni sans outil.', { size: 9.5 }),
], { after: 140 }));
A.push(band('Une option de réalisation, à valider en Phase 0', C.sentinel, W, { size: 9 }));
A.push(...bullets([
  'Comme le modèle agentique, ce document propose une façon de réaliser les logigrammes ; la carte des capacités et les logigrammes de référence ne dépendent d\'aucun de ses choix.',
  'Les outils cités sont des candidats open source, chacun suivi de la mention « ou équivalent ». Aucun produit n\'est verrouillé : le choix se fait en Phase 0, par la mesure sur les données et le terrain de l\'institution.',
  'Une licence peut changer d\'une version à l\'autre : un outil autrefois libre peut ne plus l\'être. La licence de chaque candidat se vérifie au moment du choix, pour la version retenue.',
  'Le document ne fixe aucun effectif, aucune durée et aucun montant : ils relèvent du dimensionnement de la Phase 0 et de la proposition commerciale. Un même profil intervient sur plusieurs logigrammes.',
  'Les couches réelles (architecture logique et technique, organisation, trajectoire) se construisent au ministère, dans un environnement qu\'il contrôle. Ce document leur sert de point de départ.',
], { size: 9.5 }));

A.push(h1('', 'Les profils'));
A.push(body([t('Les profils sont rangés dans les sept familles de ressources du dossier de projet, auxquelles s\'ajoutent les interlocuteurs de l\'institution sans lesquels aucun logigramme ne se réalise. La dernière colonne donne les logigrammes où chaque profil intervient. Trois profils sont transverses : ils servent l\'ensemble du programme, et un chapitre ne les cite que lorsqu\'ils y tiennent un rôle propre.', { size: 9.5 })]));
const usages = (champ, id) => ordre.filter(k => (LOGIGRAMMES[k][champ] || []).some(l => l.id === id));
const pw = widths(W, [16, 18, 40, 26]);
const pRows = [headRow(['Famille', 'Profil', 'Rôle', 'Logigrammes'], pw)];
for (const f of FAMILLES) {
  const ids = Object.keys(PROFILS).filter(id => PROFILS[id].famille === f);
  ids.forEach((id, i) => {
    const pr = PROFILS[id], u = usages('profils', id);
    pRows.push(row([
      cell(txt(i ? '' : f, { size: S, bold: true, color: C.ink }), pw[0], { fill: f === 'Côté institution' ? C.gov.fill : C.core.fill }),
      cell(txt(pr.intitule, { size: S, bold: true, color: C.ink }), pw[1]),
      cell(txt(pr.role, { size: S }), pw[2]),
      cell(txt(pr.transverse ? `Transverse : l'ensemble des logigrammes${u.length ? `, avec un rôle propre sur ${u.map(nomCourt).join(' · ')}` : ''}` : u.length === 25 ? 'Tous' : u.map(nomCourt).join(' · '), { size: 7.5, color: C.muted }), pw[3]),
    ]));
  });
}
A.push(new Table({ columnWidths: pw, width: { size: W, type: WidthType.DXA }, rows: pRows }));

A.push(h1('', 'Les outils'));
A.push(body([t('Les besoins techniques sont rangés dans les onze couches de la plateforme décrites par le modèle agentique. Pour chacun, des outils open source candidats, « ou équivalent ». Les outils du socle (passerelle, base centrale, identités, secrets, supervision, conteneurs, chaîne de déploiement, sauvegarde) servent tous les logigrammes : un chapitre ne les cite que lorsque le logigramme en fait un usage propre.', { size: 9.5 })]));
const ow = widths(W, [16, 26, 30, 28]);
const oRows = [headRow(['Couche', 'Besoin', 'Outils candidats', 'Logigrammes'], ow)];
for (const n of Object.keys(COUCHES).map(Number)) {
  const ids = Object.keys(OUTILS).filter(id => OUTILS[id].couche === n);
  ids.forEach((id, i) => {
    const o = OUTILS[id], u = usages('outils', id);
    oRows.push(row([
      cell(txt(i ? '' : `${n}. ${COUCHES[n]}`, { size: S, bold: true, color: C.ink }), ow[0], { fill: C.sentinel.fill }),
      cell(txt(o.besoin, { size: S }), ow[1]),
      cell(txt(candidats(o), { size: S, color: C.ink }), ow[2]),
      cell(txt(o.transverse ? `Socle commun à l'ensemble des logigrammes${u.length ? `, avec un usage propre sur ${u.map(nomCourt).join(' · ')}` : ''}` : u.length === 25 ? 'Tous' : u.map(nomCourt).join(' · '), { size: 7.5, color: C.muted }), ow[3]),
    ]));
  });
}
A.push(new Table({ columnWidths: ow, width: { size: W, type: WidthType.DXA }, rows: oRows }));

// composants communs : une fonction présente dans plusieurs logigrammes se réalise une fois
const stepLabel = new Map(G.nodes.filter(n => n.type === 'Step').map(s => [`${s.workflow} ${s.num}`, s.label]));
for (const c of COMPOSANTS) {
  for (const e of c.etapes) if (!stepLabel.has(e)) throw new Error(`composant « ${c.nom} » : étape ${e} absente du graphe`);
  for (const o of c.outils) if (!OUTILS[o]) throw new Error(`composant « ${c.nom} » : outil ${o} inconnu`);
}
A.push(h1('', 'Les composants communs'));
A.push(body([t(`Une même fonction revient dans plusieurs logigrammes : accuser réception, relancer, escalader, clore, décider d'un accès, retirer un droit, chercher dans le fonds. L'analyse des chevauchements entre logigrammes (registre, points 26 à 36) conduit à réaliser chacune une seule fois, comme composant commun, et à l'appeler partout où elle sert. Les ${CT_lettres(COMPOSANTS.length)} composants ci-dessous s'ajoutent au socle ; les chapitres par logigramme les supposent.`, { size: 9.5 })]));
const cw = widths(W, [18, 30, 32, 20]);
A.push(new Table({ columnWidths: cw, width: { size: W, type: WidthType.DXA }, rows: [headRow(['Composant', 'Ce qu\'il fait', 'Où il sert', 'Outils candidats'], cw),
  ...COMPOSANTS.map(c => row([
    cell(txt(c.nom, { size: S, bold: true, color: C.ink }), cw[0], { fill: C.sentinel.fill }),
    cell(txt(c.fonction, { size: S }), cw[1]),
    cell(c.etapes.map(e => txt(`${e} : ${stepLabel.get(e)}`, { size: 7.5 })), cw[2]),
    cell(txt(c.outils.map(o => OUTILS[o].candidats.join(', ')).join(' ; '), { size: 7.5, color: C.ink }), cw[3]),
  ]))] }));

// ----------------------------------------------------------------- un chapitre par logigramme
function chapitre(k, num) {
  const w = wf(k), L = LOGIGRAMMES[k], pal = CS_PAL(w.capability);
  const out = [];
  out.push(h2(`${num}. ${w.title}`));
  out.push(p([badge(w.capability, pal, 8.5), t(`   Logigramme « ${w.label} »  ·  ${servicesDe(k).length} services habilitants`, { size: 8.5, color: C.muted, italic: true })], { after: 100 }));
  out.push(body([t(L.enjeu, { size: 9.5, color: C.ink })]));

  const lw = widths(W, [22, 54, 24]);
  const lr = [headRow(['Profil', 'Rôle sur ce logigramme', 'Services'], lw)];
  for (const l of L.profils) {
    const pr = PROFILS[l.id];
    lr.push(row([
      cell([txt(pr.intitule, { size: S, bold: true, color: C.ink }), txt(pr.famille, { size: 7, color: C.muted })], lw[0], { fill: pr.famille === 'Côté institution' ? C.gov.fill : C.core.fill }),
      cell(txt(l.role, { size: S }), lw[1]),
      cell(txt(ou(l) || 'Ensemble du logigramme', { size: 7.5, color: C.muted }), lw[2]),
    ]));
  }
  out.push(new Table({ columnWidths: lw, width: { size: W, type: WidthType.DXA }, rows: lr }));
  out.push(spacer(120));

  const tw = widths(W, [20, 24, 36, 20]);
  const tr = [headRow(['Besoin', 'Outils candidats', 'Usage sur ce logigramme', 'Services'], tw)];
  for (const l of L.outils) {
    const o = OUTILS[l.id];
    tr.push(row([
      cell(txt(o.besoin, { size: S, bold: true, color: C.ink }), tw[0], { fill: C.sentinel.fill }),
      cell(txt(candidats(o), { size: S, color: C.ink }), tw[1]),
      cell(txt(l.usage, { size: S }), tw[2]),
      cell(txt(ou(l), { size: 7.5, color: C.muted }), tw[3]),
    ]));
  }
  out.push(new Table({ columnWidths: tw, width: { size: W, type: WidthType.DXA }, rows: tr }));
  out.push(spacer(120));

  // les services cités, pour lire les références sans ouvrir le document du logigramme
  const sv = servicesDe(k);
  const moitie = Math.ceil(sv.length / 2);
  const sw = widths(W, [6, 44, 6, 44]);
  const sr = [];
  for (let i = 0; i < moitie; i++) {
    const a = sv[i], b = sv[i + moitie];
    sr.push(row([
      cell(txt(a.ref, { size: 7.5, bold: true, color: C.accent }), sw[0]), cell(txt(a.label, { size: 7.5 }), sw[1]),
      cell(txt(b ? b.ref : '', { size: 7.5, bold: true, color: C.accent }), sw[2]), cell(txt(b ? b.label : '', { size: 7.5 }), sw[3]),
    ]));
  }
  out.push(p(t('Services habilitants du logigramme', { size: 8, bold: true, color: C.muted }), { after: 40, keepNext: true }));
  out.push(new Table({ columnWidths: sw, width: { size: W, type: WidthType.DXA }, rows: sr }));
  out.push(spacer(120));
  out.push(band('Ce que la Phase 0 doit éprouver', C.learn, W, { size: 9 }));
  out.push(p(t(L.vigilance, { size: 9.5, color: C.ink }), { after: 120, line: 360, align: AlignmentType.JUSTIFIED }));
  return out;
}

const sections = [{ properties: K.secProps(K.A4), ...K.hf(W, CFG), children: A }];
let num = 0;
for (const c of caps) {
  const ks = ordre.filter(k => wf(k).capability === c.id);
  const B = [h1(c.id, c.label)];
  B.push(p(t(ks.length > 1 ? `${ks.length} logigrammes réalisent cette capacité.` : 'Un logigramme réalise cette capacité.', { size: 9, italic: true, color: C.muted }), { after: 80 }));
  ks.forEach((k, i) => { if (i) B.push(spacer(200)); B.push(...chapitre(k, ++num)); });
  sections.push({ properties: K.secProps(K.A4), ...K.hf(W, CFG), children: B });
}

const doc = new Document({ creator: CFG.proposedBy, title: CFG.title, styles: K.docStyles(), sections });
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('✔', path.basename(OUT), Math.round(buf.length / 1024) + ' Ko'); });
