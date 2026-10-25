#!/usr/bin/env node
'use strict';
/**
 * SENTINEL DEFENSE — Architecture analytique : chaîne de mesure et tableaux de bord.
 *   node compute_analytique.js && python3 build_analytique_svg.py && node ../agentique/render_png.js analytique_chaine.svg analytique_chaine.png && node build_analytique_docx.js
 * A4 paysage (charte du corpus) ; la vue de synthèse sur une page A3 paysage.
 */
const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, PageBreak, Table, WidthType, AlignmentType, VerticalAlign } = require('docx');
const K = require('../charte.js');
const CT = require('../content.js');
const AN = require('./analytique_content.js');
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'analytique_data.json'), 'utf8'));
const { DOCS, build } = require('../map_services.js');
// dénombrements lus dans les données, jamais recopiés : ce document a imprimé « 111 indicateurs » et
// « 22 logigrammes » après le passage à 129 et à 25
const N_IND = DATA.indicators.length;
const N_WF = Object.keys(DOCS).length;
const N_TB = AN.DASHBOARDS.length, N_BILAN = AN.DASHBOARDS.filter(d => d.origine === 'bilan').length;
const N_PROP = N_TB - N_BILAN;   // tableaux de la proposition analysée
// fourchette d'indicateurs par logigramme et part du maillon transverse, comptées dans les données
const indParWfN = Object.values(DATA.indicators.reduce((a, i) => { a[i.k] = (a[i.k] || 0) + 1; return a; }, {}));
const IND_MIN = Math.min(...indParWfN), IND_MAX = Math.max(...indParWfN);
const N_IND_MT = DATA.indicators.filter(i => i.maillon === 'MT').length;
// étapes de contrôle humain, lues dans le graphe (tableau 18)
const G = require('../../graph/graph.json');
const WF_ORDRE = G.nodes.filter(n => n.type === 'Workflow').sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map(w => w.key);
const humParWf = WF_ORDRE.map(k => [k, G.nodes.filter(n => n.type === 'Step' && n.workflow === k && n.human).sort((a, b) => a.order - b.order).map(s => s.num)]).filter(([, ns]) => ns.length);
const ETAPES_HUMAINES = `Étapes de contrôle humain de ${CT.lettres(humParWf.length)} logigrammes sur ${CT.lettres(WF_ORDRE.length)} : ${humParWf.map(([k, ns]) => `${k} ét. ${ns.join(', ')}`).join(' · ')}`;
const corpusDe = (d) => (d.humains ? d.corpus.replace('Étapes de contrôle humain des logigrammes', ETAPES_HUMAINES) : d.corpus);
const Maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const N_SVC = Object.values(build().dumps).reduce((a, d) => a + d.services.length, 0);
const { C, t, p, cell, row, h1, h2, body, badge, headRow, widths, txt, bullets, band, spacer, bd, NOB, TABLE_NOB, unsplittable } = K;

const OUT = path.join(__dirname, 'SENTINEL_DEFENSE_Capability_Architecture_Architecture_Analytique.docx');
const CFG = {
  title: "Capability Architecture SENTINEL DEFENSE : Architecture analytique",
  version: 'v1.0', classification: 'DIFFUSION RESTREINTE',
  org: 'SENTINEL DEFENSE  ·  DIRECTION DE LA TRANSFORMATION DATA', orgShort: 'SENTINEL DEFENSE',
  proposedBy: 'HIDIYA', proposedByDesc: 'Cabinet de conseil stratégique en innovation logicielle et intelligence artificielle',
  date: require('../../graph/graph.json').meta.corpus,
};
const W = K.A4L_W, W3 = K.A3L_W;
const PAL = { core: C.core, habil: C.habil, gov: C.gov, learn: C.learn, effect: { fill: 'DCE6F2', stroke: '1F4E79', badge: '1F4E79' } };
const KIND_PAL = { 'Arbitrage': C.learn, 'Hypothèse': C.core, 'Manque': C.gov, 'À confirmer': C.core, 'Décision prise': C.habil };
const STATUT = { produit: ['Produit existant', C.habil], indicateurs: ['Indicateurs existants', C.habil], partiel: ['Partiel', C.learn], 'à créer': ['À créer', C.gov], plateforme: ['Plateforme', C.core] };
const famById = Object.fromEntries(AN.FAMILLES.map(f => [f.id, f]));
const mailById = Object.fromEntries(AN.MAILLONS.map(m => [m.id, m]));
const FIRST_NEW = CT.POINTS.findIndex(pt => pt.origine === 'analytique');

// ============================================================ SECTION A — A4
const A = [];
A.push(p(t('CAPABILITY ARCHITECTURE  ·  ARCHITECTURE ANALYTIQUE', { size: 11, bold: true, color: C.accent, spacing: 40 }), { after: 200, before: 200, line: 360 }));
A.push(p(t("Chaîne de mesure et tableaux de bord", { size: 28, bold: true, color: C.ink }), { after: 60, before: 120, line: 360 }));
A.push(p(t("Comment la plateforme mesure et montre : tableaux de situation, tableaux de pilotage, sept familles par rôle, six indicateurs de bout en bout", { size: 13, italic: true, color: C.muted }), { after: 200 }));
A.push(p([t('Version ', { size: 9, color: C.muted }), t(CFG.version, { size: 9, bold: true, color: C.ink }), t('    ·    ', { size: 9, color: C.muted2 }),
  t(CFG.date, { size: 9, color: C.ink }), t('    ·    ', { size: 9, color: C.muted2 }), t(CFG.classification, { size: 9, bold: true, color: C.ink }),
  t("    ·    Se lit avec la Capability Map (étape 1), les fiches (étape 2), les flux de capacité et le modèle d'exploitation agentique", { size: 9, color: C.muted })], { after: 240 }));

A.push(h1('1', "Synthèse : ce que mesure la plateforme, et ce qu'elle montre"));
for (const para of AN.SYNTHESE) A.push(body(para.map((s, i) => t(s, { size: 10.5, color: C.ink2, bold: i % 2 === 1 }))));
A.push(h2("Source analysée et méthode"));
A.push(body(t(`Une proposition indépendante de ${N_PROP} tableaux de bord organisés en sept familles, sur une chaîne qui va de la source au retour d'expérience (qualité, structuration, situation, détection, intelligence, décision, exécution). Chaque tableau a été confronté aux ${N_WF} logigrammes : les produits de situation qu'ils décrivent (services habilitants), les ${N_IND} indicateurs de pilotage qu'ils portent (répartis mécaniquement par famille et par maillon à partir des exports du générateur), et ce qu'ils ne mesurent pas. Les logigrammes continuite, homologation et habilitations sont rattachés au maillon transverse et portent six indicateurs chacun.`, { size: 10, color: C.ink2 })));
A.push(h2("Position dans l'architecture"));
const posW = widths(W, [22, 78]);
A.push(new Table({ columnWidths: posW, width: { size: W, type: WidthType.DXA }, rows: [
  ["Ce qu'elle spécifie", "CS10.5 - mesurer la performance, les faux positifs et les récurrences ; et la mise en forme des produits de situation de CS04, CS05, CS06 (cartes, chronologies, alertes, exécution).", C.core],
  ["Ce qu'elle réutilise", `${N_IND} indicateurs de pilotage (${IND_MIN} à ${IND_MAX} par logigramme, chacun mesuré à une étape) ; les services de situation, de cartographie, de supervision et d'audit des ${N_WF} logigrammes ; les effets de niveau 1 et les échelles de maturité des fiches.`, C.habil],
  ["Ce qu'elle ajoute", "Six indicateurs de bout en bout (décision d'architecture) ; sept familles de tableaux par rôle ; un ensemble de démarrage ; quatre garde-fous, dont la règle « ligne de base avant tout chiffre de valeur » (point 22).", C.sentinel],
  ["Ce qu'elle ne fait pas", "Elle ne choisit ni outil de visualisation ni méthode statistique : niveau technique. Pour les agents et les modèles (famille 6), la qualité et le cycle de vie viennent des logigrammes ia et homologation ; le coût et la consommation de calcul relèvent de la couche d'observabilité de la plateforme (modèle agentique, couche 10 ; point 20).", C.core],
].map(([a, b, pal]) => row([cell(txt(a, { bold: true, size: 9, color: C.ink }), posW[0], { fill: pal.fill }), cell(txt(b, { size: 9 }), posW[1])])) }));

// ============================================================ SECTION B — A3 : vue de synthèse
const B = [];
B.push(h1('2', "Vue de synthèse : la chaîne de mesure, les indicateurs de bout en bout, les familles, le démarrage, les garde-fous"));
B.push(body(t("Lecture de haut en bas. Les maillons sont les capacités lues comme une suite de mesures, avec le nombre d'indicateurs de pilotage que le corpus porte déjà sur chacun ; les accolades au-dessus sont les six indicateurs de bout en bout, tendus entre les maillons qu'ils traversent. Les produits de situation sont cités par leurs services ; les familles portent leurs rôles, leurs maillons et ce qui leur manque.", { size: 9.5, color: C.ink2 })));
{
  const px = Math.min(Math.round((W3 / 1440) * 96), 1400);
  B.push(K.image(path.join(__dirname, 'analytique_chaine.png'), px, Math.round(px * 1150 / 2000)));
}

// ============================================================ SECTION C — A4
const Cc = [];
// ---- 3. maillons
Cc.push(h1('3', `La chaîne de mesure : dix maillons, ${N_IND} indicateurs répartis`));
Cc.push(body(t(`Chaque maillon est une capacité (ou une paire de sous-capacités) lue comme une mesure ; les indicateurs de pilotage des logigrammes s'y répartissent mécaniquement. Le maillon transverse, gouvernance et sécurité, porte à lui seul ${N_IND_MT} des ${N_IND} indicateurs : c'est la traduction chiffrée de « CS09 couvre tout ».`, { size: 10, color: C.ink2 })));
const mW = widths(W, [5, 18, 16, 12, 6, 43]);
const mRows = [headRow(['N°', 'Question de la chaîne', 'Maillon', 'Capacités', 'Indic.', 'Indicateurs de pilotage du corpus (exemples) : logigrammes'], mW)];
for (const m of AN.MAILLONS) {
  const inds = DATA.indicators.filter(i => i.maillon === m.id);
  const byWf = {}; for (const i of inds) (byWf[i.k] ||= []).push(i.label);
  const ex = Object.keys(byWf).map(k => `${DOCS[k]} : ${byWf[k].slice(0, 2).join(' ; ')}${byWf[k].length > 2 ? ` ; +${byWf[k].length - 2}` : ''}`).join('  ·  ');
  const gov = m.id === 'MT';
  mRows.push(row([
    cell(txt(m.id, { bold: true, size: 9, color: C.ink, align: AlignmentType.CENTER }), mW[0], { fill: gov ? C.gov.fill : undefined }),
    cell(txt(m.q, { size: 9, italic: true, color: C.ink2 }), mW[1]),
    cell(txt(m.nom, { bold: true, size: 9, color: C.ink }), mW[2], { fill: gov ? C.gov.fill : C.bg }),
    cell(txt(m.cs, { size: 8.5, bold: true, color: gov ? C.gov.badge : C.core.badge }), mW[3]),
    cell(txt(String(inds.length), { size: 9, bold: true, align: AlignmentType.CENTER }), mW[4]),
    cell(txt(ex || '-', { size: 8 }), mW[5]),
  ]));
}
Cc.push(new Table({ columnWidths: mW, width: { size: W, type: WidthType.DXA }, rows: mRows }));

// ---- 4. familles
Cc.push(h1('4', "Sept familles de tableaux de bord, par rôle : les mêmes données, des vues adaptées"));
Cc.push(body(t("Sept familles plutôt qu'un écran par tableau : chaque famille répond à un rôle, couvre des maillons, et se nourrit des mêmes indicateurs et des mêmes produits que les autres : chaque direction lit les mêmes chiffres. Les comptes sont ceux des indicateurs de pilotage existants ; la colonne « ce qui manque » renvoie aux indicateurs de bout en bout (section 6) et au registre des points.", { size: 10, color: C.ink2 })));
const fW = widths(W, [15, 15, 8, 6, 34, 22]);
const fRows = [headRow(['Famille', 'Rôles', 'Maillons', 'Indic.', 'Produits de situation et services du corpus', 'Ce qui manque'], fW)];
for (const f of AN.FAMILLES) {
  const pal = PAL[f.pal];
  const nat = DATA.parFamilleNature[f.id] || {};
  const natTxt = Object.keys(nat).map(k => `${k} ${nat[k]}`).join(' · ');
  fRows.push(row([
    cell([p([badge(f.id, pal, 8.5), t('  ' + f.nom, { size: 9, bold: true, color: C.ink })], { after: 30, line: 240 }), p(t(f.orig, { size: 7.5, italic: true, color: C.muted }), { after: 0, line: 220 })], fW[0], { fill: pal.fill }),
    cell(txt(f.roles, { size: 8.5 }), fW[1]),
    cell(txt(f.maillons, { size: 8.5, color: C.ink2 }), fW[2]),
    cell([p(t(String(DATA.parFamille[f.id] || 0), { size: 10, bold: true, color: C.ink }), { after: 10, align: AlignmentType.CENTER }), p(t(natTxt, { size: 7, color: C.muted }), { after: 0, align: AlignmentType.CENTER, line: 200 })], fW[3]),
    cell(txt(f.produits, { size: 8 }), fW[4]),
    cell(txt(f.manques, { size: 8.5, color: C.gov.badge, italic: true }), fW[5]),
  ]));
}
Cc.push(new Table({ columnWidths: fW, width: { size: W, type: WidthType.DXA }, rows: fRows }));

// ---- 5. les tableaux rebasés : ceux de la proposition, puis ceux du bilan
Cc.push(h1('5', `${Maj(CT.lettres(N_TB))} tableaux de bord, confrontés au corpus`));
Cc.push(body(t(`Les tableaux 1 à ${N_TB - N_BILAN} viennent de la proposition analysée ; les ${CT.lettres(N_BILAN)} suivants ont été ajoutés au bilan des tableaux indispensables, pour couvrir la permanence, les besoins de renseignement, le terrain, la lecture automatique et l'exploitation de la plateforme.`, { size: 10, color: C.ink2 })));
Cc.push(body(t("Pour chaque tableau : la famille et le maillon, ce que le corpus fournit déjà, produit d'un logigramme ou indicateurs, et le statut. « Produit existant » : le logigramme le décrit comme sortie ; « indicateurs existants » : les mesures sont définies et rattachées à une étape ; « partiel » : une part relève de données ou de règles non décrites ; « à créer » : il n'existe qu'avec les indicateurs de bout en bout ; « plateforme » : hors chaîne métier, couche d'observabilité.", { size: 10, color: C.ink2 })));
const dW = widths(W, [4, 16, 7, 8, 38, 9, 18]);
const dRows = [headRow(['N°', 'Tableau', 'Famille', 'Maillon', 'Ce que le corpus fournit', 'Statut', 'Note'], dW)];
for (const d of AN.DASHBOARDS) {
  const [sl, sp] = STATUT[d.statut];
  dRows.push(row([
    cell(txt(String(d.n), { bold: true, size: 9, color: C.ink, align: AlignmentType.CENTER }), dW[0]),
    cell(txt(d.nom, { bold: true, size: 9, color: C.ink }), dW[1], { fill: C.bg }),
    cell(txt(d.fam === 'transverse' ? 'transverse' : `${d.fam} ${famById[d.fam].nom}`, { size: 8, color: C.ink2 }), dW[2]),
    cell(txt(d.m, { size: 8, color: C.ink2 }), dW[3]),
    cell(txt(corpusDe(d), { size: 8 }), dW[4]),
    cell(p(badge(sl, sp, 7.5), { after: 0 }), dW[5], { valign: VerticalAlign.TOP }),
    cell(txt(d.note, { size: 8, color: C.ink2, italic: true }), dW[6]),
  ]));
}
Cc.push(new Table({ columnWidths: dW, width: { size: W, type: WidthType.DXA }, rows: dRows }));
const cnt = AN.DASHBOARDS.reduce((a, d) => { a[d.statut] = (a[d.statut] || 0) + 1; return a; }, {});
// Le bilan n'énumère que les statuts présents : un statut absent vaut zéro et ne s'écrit pas — le
// document a imprimé « undefined relève de la plateforme » quand le tableau 16 est passé à « partiel ».
const BILAN_LIB = { produit: 'sont des produits déjà décrits par un logigramme', indicateurs: 'disposent de leurs indicateurs', partiel: 'sont partiels', 'à créer': "n'existent qu'avec les indicateurs de bout en bout", plateforme: 'relèvent de la plateforme' };
const bilanParts = Object.keys(BILAN_LIB).filter(k => cnt[k]).map(k => `${cnt[k]} ${cnt[k] === 1 ? BILAN_LIB[k].replace(/^sont /, 'est ').replace(/^disposent /, 'dispose ').replace(/^relèvent /, 'relève ').replace(/^n'existent /, "n'existe ") : BILAN_LIB[k]}`);
Cc.push(p([t('Bilan  ', { size: 9, bold: true, color: C.ink }),
  t(`Sur ${AN.DASHBOARDS.length} tableaux : ${bilanParts.join(', ')}. Le corpus fournit donc l'essentiel de la matière ; ce qui manque est concentré sur la mesure de bout en bout et sur ce qui est propre aux agents.`, { size: 9, color: C.ink2 })], { before: 100, after: 0, line: 360 }));

// ---- 6. indicateurs de bout en bout
Cc.push(h1('6', "Six indicateurs de bout en bout : décision d'architecture"));
Cc.push(body(t(`Les ${N_IND} indicateurs de pilotage mesurent chacun un maillon à une étape précise. Aucun ne traverse la chaîne. Les six indicateurs ci-dessous sont définis hors des logigrammes et portés par CS10.5 ; ils sont assemblés à partir des horodatages, des journaux et des dossiers que les services habilitants produisent déjà : aucune donnée nouvelle à saisir. Leur cible n'est fixée qu'après une ligne de base mesurée (règle 1).`, { size: 10, color: C.ink2 })));
const eW = widths(W, [3, 15, 24, 8, 24, 8, 18]);
const eRows = [headRow(['N°', 'Indicateur', 'Définition', 'Du maillon au maillon', 'Données : services qui les produisent', 'Famille · sens', 'Pourquoi hors logigramme'], eW)];
for (const e of AN.BOUT_EN_BOUT) {
  const sens = e.sens === 'down' ? '▼  à réduire' : e.sens === 'up' ? '▲  à augmenter' : '◆  à interpréter';
  eRows.push(row([
    cell(txt(String(e.n), { bold: true, size: 10, color: C.ink, align: AlignmentType.CENTER }), eW[0], { fill: PAL.effect.fill }),
    cell(txt(e.nom, { bold: true, size: 9, color: C.ink }), eW[1], { fill: PAL.effect.fill }),
    cell(txt(e.def, { size: 8.5 }), eW[2]),
    cell(txt(`${e.de} à ${e.a}`, { size: 8.5, bold: true, color: PAL.effect.badge, align: AlignmentType.CENTER }), eW[3]),
    cell(txt(e.donnees, { size: 8 }), eW[4]),
    cell([p(t(e.famille, { size: 8.5, bold: true, color: C.ink }), { after: 10 }), p(t(sens, { size: 8.5, color: e.sens === 'down' ? C.sentinel.badge : e.sens === 'up' ? C.habil.badge : C.learn.badge }), { after: 0 })], eW[5]),
    cell(txt(e.pourquoi, { size: 8, color: C.ink2, italic: true }), eW[6]),
  ]));
}
Cc.push(new Table({ columnWidths: eW, width: { size: W, type: WidthType.DXA }, rows: eRows }));
Cc.push(p([t('Décision  ', { size: 9, bold: true, color: C.ink }),
  t("Ces six indicateurs sont retenus comme indicateurs d'effet de l'architecture, distincts des indicateurs de pilotage des logigrammes ; ils ne sont pas ajoutés aux documents de logigramme. Leur propriétaire est CS10.5 ; leur calcul suppose le contrat de mission et l'état de mission du point 17, qui donnent l'identifiant commun reliant les maillons.", { size: 9, color: C.ink2 })], { before: 100, after: 0, line: 360 }));

// ---- 7. démarrage
Cc.push(new Paragraph({ children: [new PageBreak()] }));
Cc.push(h1('7', "Ensemble de démarrage : six tableaux, chacun rattaché à une décision et à un rôle"));
Cc.push(body(t("Un tableau n'existe que s'il éclaire une décision que quelqu'un prend. Les six tableaux ci-dessous couvrent les cinq familles métier et le maillon transverse ; ils se construisent sur des produits et des indicateurs existants. Le tableau de valeur ministérielle (famille 7) vient après les lignes de base. Pour les agents et les modèles (famille 6), ce que portent les logigrammes ia et homologation se mesure dès le pilote (bilan des tableaux indispensables) ; la consommation de calcul vient avec la couche d'observabilité.", { size: 10, color: C.ink2 })));
const gW = widths(W, [18, 6, 8, 26, 20, 22]);
const gRows = [headRow(['Tableau', 'N°', 'Famille', 'Décision qu\'il éclaire', 'Qui agit', 'Matière du corpus'], gW)];
for (const g of AN.DEMARRAGE) {
  gRows.push(row([
    cell(txt(g.nom, { bold: true, size: 9, color: C.ink }), gW[0], { fill: C.habil.fill }),
    cell(txt(String(g.tb), { size: 9, align: AlignmentType.CENTER }), gW[1]),
    cell(txt(g.fam, { size: 8.5, color: C.ink2 }), gW[2]),
    cell(txt(g.decision, { size: 9 }), gW[3]),
    cell(txt(g.role, { size: 8.5, color: C.ink2 }), gW[4]),
    cell(txt(g.corpus, { size: 8, color: C.muted }), gW[5]),
  ]));
}
Cc.push(unsplittable(new Table({ columnWidths: gW, width: { size: W, type: WidthType.DXA }, rows: gRows }), W));

// ---- 8. garde-fous + points
Cc.push(h1('8', "Garde-fous, et points 21 et 22 inscrits au registre de l'étape 1"));
const rW = widths(W, [4, 28, 68]);
const rRows = [headRow(['N°', 'Règle', 'Pourquoi, et où elle s\'appuie dans le corpus'], rW)];
for (const g of AN.GARDE_FOUS) {
  const pal = PAL[g.pal];
  rRows.push(row([
    cell(txt(String(g.n), { bold: true, size: 9, color: C.ink, align: AlignmentType.CENTER }), rW[0], { fill: pal.fill }),
    cell(txt(g.regle, { bold: true, size: 9, color: C.ink }), rW[1], { fill: pal.fill }),
    cell(txt(g.detail, { size: 8.5 }), rW[2]),
  ]));
}
Cc.push(unsplittable(new Table({ columnWidths: rW, width: { size: W, type: WidthType.DXA }, rows: rRows }), W));
Cc.push(spacer(60));
const kW = widths(W, [4, 11, 28, 57]);
const kRows = [headRow(['N°', 'Nature', 'Point', 'Détail et proposition'], kW)];
AN.POINTS_NEW.forEach((pt, i) => {
  const pal = KIND_PAL[pt.kind];
  kRows.push(row([
    cell(txt(String(FIRST_NEW + i + 1), { bold: true, size: 9, color: C.ink }), kW[0]),
    cell(p(badge(pt.kind, pal, 8), { after: 0 }), kW[1], { fill: pal.fill }),
    cell(txt(pt.titre, { bold: true, size: 9, color: C.ink }), kW[2]),
    cell(txt(pt.detail, { size: 8.5 }), kW[3]),
  ]));
});
Cc.push(new Table({ columnWidths: kW, width: { size: W, type: WidthType.DXA }, rows: kRows }));
Cc.push(p([t('Suite  ', { size: 9, bold: true, color: C.ink }),
  t(`Établir les lignes de base avec l'institution sur les indicateurs de démarrage ; décrire l'orchestration (point 17) pour donner aux indicateurs de bout en bout leur identifiant de mission ; puis dériver l'architecture logique des ${N_SVC} services regroupés par famille, dont les services de mesure et de situation forment un domaine à part entière.`, { size: 9, color: C.ink2 })], { before: 100, after: 0, line: 360 }));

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
