#!/usr/bin/env node
'use strict';
/**
 * SENTINEL DEFENSE — Modèle d'exploitation agentique : rebasage sur la Capability Architecture.
 *   node build_agentique_docx.js
 * A4 paysage (charte du corpus) ; la vue de synthèse ministérielle sur une page A3 paysage.
 */
const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, PageBreak, Table, WidthType, AlignmentType, VerticalAlign } = require('docx');
const K = require('../charte.js');
const CT = require('../content.js');
const AG = require('./agentique_content.js');
// dénombrements lus dans les exports, jamais recopiés : ce document a imprimé « 22 logigrammes » et
// « 320 services » après le passage à 25 et à 388
const { DOCS, build } = require('../map_services.js');
const N_WF = Object.keys(DOCS).length;
const N_SVC = Object.values(build().dumps).reduce((a, d) => a + d.services.length, 0);
const { C, t, p, cell, row, h1, h2, body, badge, headRow, widths, txt, bullets, band, spacer, bd, NOB, TABLE_NOB, unsplittable } = K;

const OUT = path.join(__dirname, 'SENTINEL_DEFENSE_Capability_Architecture_Modele_Agentique.docx');
const CFG = {
  title: "Capability Architecture SENTINEL DEFENSE — Modèle d'exploitation agentique",
  version: 'v1.1', classification: 'DIFFUSION RESTREINTE',
  org: 'SENTINEL DEFENSE  ·  DIRECTION DE LA TRANSFORMATION DATA', orgShort: 'SENTINEL DEFENSE',
  proposedBy: 'HIDIYA', proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle',
  date: '26 septembre 2026',
};
const W = K.A4L_W, W3 = K.A3L_W;
const PAL = { cmd: { fill: 'DCE6F2', stroke: '1F4E79', badge: '1F4E79' }, team: C.sentinel, gov: C.gov, lrn: C.learn };
const KIND_PAL = { 'Arbitrage': C.learn, 'Hypothèse': C.core, 'Manque': C.gov, 'À confirmer': C.core, 'Décision prise': C.habil };
const FIRST_NEW = CT.POINTS.findIndex(pt => pt.origine === 'agentique');   // index du premier point ajouté

// ============================================================ SECTION A — A4
const A = [];
A.push(p(t('CAPABILITY ARCHITECTURE  ·  MODÈLE D\'EXPLOITATION AGENTIQUE', { size: 11, bold: true, color: C.accent, spacing: 40 }), { after: 200, before: 200, line: 240 }));
A.push(p(t("Rebasage du modèle agentique sur les dix capacités souveraines", { size: 28, bold: true, color: C.ink }), { after: 60, before: 120, line: 340 }));
A.push(p(t("Comment la plateforme s'organise pour réaliser CS01 à CS10 — équipes d'agents, mission gouvernée, plateforme commune, autorité humaine", { size: 13, italic: true, color: C.muted }), { after: 200 }));
A.push(p([t('Version ', { size: 9, color: C.muted }), t(CFG.version, { size: 9, bold: true, color: C.ink }), t('    ·    ', { size: 9, color: C.muted2 }),
  t(CFG.date, { size: 9, color: C.ink }), t('    ·    ', { size: 9, color: C.muted2 }), t(CFG.classification, { size: 9, bold: true, color: C.ink }),
  t("    ·    Fait suite à la Capability Map (étape 1, v1.5), aux fiches (étape 2, v1.4) et aux dix flux de capacité", { size: 9, color: C.muted })], { after: 240 }));

// ---- 1. synthèse
A.push(h1('1', "Synthèse — ce qu'est le modèle agentique, où il se situe, ce que le rebasage change"));
for (const para of AG.SYNTHESE) {
  A.push(body(para.map((s, i) => t(s, { size: 10.5, color: C.ink2, bold: i % 2 === 1 }))));
}
A.push(h2("Source analysée et méthode"));
A.push(body(t(`Quatre diagrammes d'un modèle d'exploitation agentique produit indépendamment — organisation des équipes d'agents (diagramme 2), correspondance capacités-équipes (3), plateforme cognitive partagée (5) et vue de synthèse ministérielle (9) — construits sur les dix-sept logigrammes initiaux, donc sans orientation, alertes, analyse géospatiale, logistique ni incident, et avec une numérotation propre (C1–C10, W01–W17). Chaque équipe, chaque agent et chaque service de plateforme a été confronté aux services habilitants des vingt-deux logigrammes d'alors (exports du générateur) : 203 références citées dans ce document, toutes vérifiées. Le corpus en compte aujourd'hui ${N_WF}, pour ${N_SVC} services : les trois logigrammes ajoutés — continuite, homologation, habilitations — sont pris en compte dans les tableaux 3, 4 et 5. Ce qui existe est cité ; ce qui n'existe pas est inscrit au registre des points d'architecture.`, { size: 10, color: C.ink2 })));
const posW = widths(W, [18, 82]);
A.push(new Table({ columnWidths: posW, width: { size: W, type: WidthType.DXA }, rows: [
  ['Niveau 1 · 2', "Capacités et sous-capacités souveraines — ce que l'État acquiert. Invariant.", C.core],
  ['Niveau 3', `${N_WF} logigrammes — comment les processus se déroulent. Stable.`, C.habil],
  ['Niveau 4', `${N_SVC} services habilitants — ce que la plateforme apporte à chaque étape. Stable ; c'est ici que les technologies apparaissent.`, C.habil],
  ["Modèle d'exploitation agentique", "Comment la plateforme s'organise pour réaliser les niveaux 1 à 4 : équipes, missions, plateforme commune, cycle de vie. Option de réalisation — ce document.", C.sentinel],
  ['Architecture logique', `Domaines, services logiques, interfaces, responsabilités techniques — sans choix de produits. Étape suivante ; les ${N_SVC} services en sont la matière.`, C.core],
  ['Architecture technique', "Produits, infrastructure, déploiement. Hors périmètre.", C.core],
].map(([a, b, pal]) => row([cell(txt(a, { bold: true, size: 9, color: C.ink }), posW[0], { fill: pal.fill }), cell(txt(b, { size: 9 }), posW[1])])) }));

// ============================================================ SECTION B — A3 : vue de synthèse
const B = [];
B.push(h1('2', "Vue de synthèse ministérielle — sept étapes, dix équipes, une plateforme, l'autorité humaine"));
B.push(body(t("Lecture de haut en bas. Chaque élément porte l'identifiant de capacité (CSxx.n) ou la référence de service habilitant (logigramme Cnn) qui le fonde dans le corpus ; les cadres en pointillé signalent ce que le corpus ne porte pas encore et renvoient au point d'architecture correspondant. Le astérisque marque les équipes dont la frontière a été corrigée par le rebasage (tableau 3).", { size: 9.5, color: C.ink2 })));
{
  // largeur bornée pour que titre, guide et schéma tiennent sur la page A3 (hauteur utile ≈ 930 px à 96 dpi)
  const px = Math.min(Math.round((W3 / 1440) * 96), 1290);
  B.push(K.image(path.join(__dirname, 'agentique_synthese.png'), px, Math.round(px * 1250 / 2000)));
}

// ============================================================ SECTION C — A4 : équipes, plateforme, points, trame
const Cc = [];
Cc.push(h1('3', "Les dix équipes d'agents rebasées sur CS01–CS10"));
Cc.push(body(t("Le principe « une équipe responsable par capacité » est retenu : il donne à chaque capacité un responsable identifiable, et le partage entre équipes se fait dans la plateforme commune, pas par des agents en double. Mais les frontières des équipes doivent suivre celles des capacités validées — quatre corrections — et trois capacités ou sous-capacités n'avaient aucun agent parce que leur logigramme n'existait pas dans les dix-sept initiaux. Les agents sont cités avec les services habilitants qui les fondent ; « à ajouter » signale un agent que le rebasage impose.", { size: 10, color: C.ink2 })));
const tW = widths(W, [13, 11, 24, 26, 26]);
const tRows = [headRow(['Équipe', 'Réalise', 'Périmètre rebasé (sous-capacités et logigrammes)', 'Agents → services habilitants qui les fondent', 'Écarts avec le modèle initial et corrections'], tW)];
for (const tm of AG.TEAMS) {
  const pal = PAL[tm.pal];
  tRows.push(row([
    cell([p([badge(tm.id, pal, 8.5), t('  ' + tm.nom, { size: 9, bold: true, color: C.ink })], { after: 30, line: 240 }),
      p(t(tm.orig, { size: 7.5, italic: true, color: C.muted }), { after: 0, line: 220 })], tW[0], { fill: pal.fill }),
    cell(p(tm.cs === '—' ? t('mécanisme transverse', { size: 8, italic: true, color: C.muted }) : badge(tm.cs, K.CS_PAL(tm.cs), 8.5), { after: 0 }), tW[1], { valign: VerticalAlign.TOP }),
    cell(txt(tm.perimetre, { size: 8.5 }), tW[2]),
    cell(txt(tm.agents, { size: 8 }), tW[3]),
    cell(txt(tm.ecart, { size: 8.5, color: C.ink2 }), tW[4]),
  ], { split: true }));
}
Cc.push(new Table({ columnWidths: tW, width: { size: W, type: WidthType.DXA }, rows: tRows }));
Cc.push(p([t('Bilan du rebasage  ', { size: 9, bold: true, color: C.ink }),
  t("Quatre frontières corrigées : l'orientation entre commandement de mission et T1 ; les alertes entièrement en T5 ; la logistique en T8 ; la diffusion contrôlée en T9. Trois porteurs à ajouter : disponibilité des moyens (T8), réponse à incident (T9), assistance à la validation (T2). Deux sous-capacités portées par la plateforme et non par une équipe : CS09.6 et CS09.7. Un mécanisme sans porteur : le commandement de mission (point 17). Aucune équipe ne décide, ne valide ni ne clôture : ces étapes restent humaines dans les dix capacités.", { size: 9, color: C.ink2 })], { before: 100, after: 0, line: 240 }));

Cc.push(new Paragraph({ children: [new PageBreak()] }));
Cc.push(h1('4', "La plateforme cognitive partagée lue depuis les services habilitants"));
Cc.push(body(t(`Les onze couches du diagramme 5 sont confrontées au corpus : pour chacune, ce que les ${N_SVC} services portent déjà — souvent l'essentiel —, ce qui n'existe pas, et le niveau d'architecture auquel la couche appartient. Le vocabulaire technique est conservé ici parce que ce tableau s'adresse aux architectes : il est la première matière de l'architecture logique. Les ${N_SVC} services, regroupés par famille, en fourniront le contenu ; le modèle agentique en fournit le principe d'organisation.`, { size: 10, color: C.ink2 })));
const pW = widths(W, [4, 15, 25, 30, 18, 8]);
const pRows = [headRow(['N°', 'Couche', 'Ce qu\'elle contient (modèle agentique)', 'Ce que le corpus porte déjà — services habilitants', 'Ce qui n\'existe pas dans le corpus', 'Niveau'], pW)];
for (const L of AG.PLATFORM) {
  const gap = L.manque !== '—' && !/^—/.test(L.manque);
  pRows.push(row([
    cell(txt(String(L.n), { bold: true, size: 9, color: C.ink, align: AlignmentType.CENTER }), pW[0]),
    cell(txt(L.couche, { bold: true, size: 9, color: C.ink }), pW[1], { fill: C.bg }),
    cell(txt(L.contenu, { size: 8.5, color: C.ink2 }), pW[2]),
    cell(txt(L.corpus, { size: 8.5 }), pW[3]),
    cell(txt(L.manque, { size: 8.5, color: gap ? C.gov.badge : C.muted, italic: !gap }), pW[4], { fill: gap ? C.gov.fill : undefined }),
    cell(txt(L.niveau, { size: 8.5, color: C.muted, align: AlignmentType.CENTER }), pW[5]),
  ], { split: true }));
}
Cc.push(new Table({ columnWidths: pW, width: { size: W, type: WidthType.DXA }, rows: pRows }));
Cc.push(p([t('Lecture  ', { size: 9, bold: true, color: C.ink }),
  t("Huit couches sur onze sont déjà largement portées par les services habilitants ; les manques se concentrent sur ce qui est propre aux agents (identité, autonomie, cycle de vie, communication entre agents, ressources) et sur deux sujets de sécurité que les logigrammes n'abordent pas (prévention des fuites, ressources bornées). Les couches 5, 9, 10 et 11 mêlent niveau logique et niveau technique : la frontière sera tracée dans l'architecture logique, qui ne choisit pas de produits.", { size: 9, color: C.ink2 })], { before: 100, after: 0, line: 240 }));

Cc.push(h1('5', "Points d'architecture 16 à 20 — inscrits au registre de l'étape 1 (v1.3)"));
Cc.push(body(t("Chaque point a été vérifié dans le corpus avant d'être écrit : les services et les étapes qui s'en approchent sont cités, l'absence est établie par leur lecture. Ils sont repris automatiquement en rubrique .9 des fiches concernées (étape 2, v1.2).", { size: 10, color: C.ink2 })));
const kW = widths(W, [4, 11, 28, 57]);
const kRows = [headRow(['N°', 'Nature', 'Point', 'Détail et proposition'], kW)];
AG.POINTS_NEW.forEach((pt, i) => {
  const pal = KIND_PAL[pt.kind];
  kRows.push(row([
    cell(txt(String(FIRST_NEW + i + 1), { bold: true, size: 9, color: C.ink }), kW[0]),
    cell(p(badge(pt.kind, pal, 8), { after: 0 }), kW[1], { fill: pal.fill }),
    cell(txt(pt.titre, { bold: true, size: 9, color: C.ink }), kW[2]),
    cell(txt(pt.detail, { size: 8.5 }), kW[3]),
  ], { split: true }));
});
Cc.push(new Table({ columnWidths: kW, width: { size: W, type: WidthType.DXA }, rows: kRows }));

Cc.push(h1('6', "Trame de présentation ministérielle — sept diapositives, appuyées sur le corpus"));
Cc.push(body(t("La structure proposée par le modèle agentique est reprise ; chaque diapositive est rattachée au support qui existe déjà dans le corpus, et le vocabulaire technique en est retiré. Une seule diapositive n'a pas encore de support : la mission type, qui suppose l'orchestration décrite.", { size: 10, color: C.ink2 })));
const sW = widths(W, [4, 22, 38, 36]);
const sRows = [headRow(['N°', 'Diapositive', 'Message', 'Support existant dans le corpus'], sW)];
for (const [n, titre, msg, support] of AG.SLIDES) {
  sRows.push(row([
    cell(txt(n, { bold: true, size: 9, color: C.ink, align: AlignmentType.CENTER }), sW[0]),
    cell(txt(titre, { bold: true, size: 9, color: C.ink }), sW[1], { fill: C.bg }),
    cell(txt(msg, { size: 9 }), sW[2]),
    cell(txt(support, { size: 8.5, color: C.ink2 }), sW[3]),
  ]));
}
Cc.push(new Table({ columnWidths: sW, width: { size: W, type: WidthType.DXA }, rows: sRows }));
Cc.push(h1('7', "Conclusion et suite"));
Cc.push(p([t('Message de conclusion, en vocabulaire institutionnel  ', { size: 9, bold: true, color: C.sentinel.badge }),
  t("SENTINEL DEFENSE est une organisation numérique souveraine, pas un assistant conversationnel. Chaque demande devient une mission gouvernée ; des équipes numériques spécialisées, une par capacité souveraine, sont mobilisées selon la mission et son risque, s'appuient sur une plateforme commune, conservent leurs preuves et restent soumises aux politiques de sécurité. Les autorités humaines valident, arbitrent et décident : le ministère conserve la maîtrise des données, des modèles, des agents, des infrastructures et de toutes les décisions sensibles.", { size: 9.5, color: C.ink2, italic: true })],
  { before: 40, after: 0, line: 245, border: { left: { style: 'single', size: 18, color: C.sentinel.stroke, space: 8 } }, indent: { left: 120 } }));
Cc.push(p([t('Suite  ', { size: 9, bold: true, color: C.ink }),
  t(`L'architecture logique — domaines, services logiques, interfaces, responsabilités techniques, sans choix de produits — peut être dérivée des ${N_SVC} services habilitants regroupés par famille, avec la même garantie de cohérence que le reste du corpus, le tableau 4 servant de principe d'organisation. Préalable : décrire l'orchestration (point 17) ; le cycle de vie des agents, autre préalable d'alors, est désormais décrit par le logigramme homologation (point 16 fermé).`, { size: 9, color: C.ink2 })], { before: 80, after: 0, line: 240 }));

// ============================================================ ASSEMBLAGE
const doc = new Document({
  creator: CFG.proposedBy, title: CFG.title, styles: K.docStyles(),
  sections: [
    { properties: K.secProps(K.A4), ...K.hf(W, CFG), children: A },
    { properties: K.secProps(K.A3), ...K.hf(W3, CFG), children: B },
    { properties: K.secProps(K.A4), ...K.hf(W, CFG), children: Cc },
  ],
});
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(OUT, buf); console.log('✔', path.basename(OUT), Math.round(buf.length / 1024) + ' Ko'); });
