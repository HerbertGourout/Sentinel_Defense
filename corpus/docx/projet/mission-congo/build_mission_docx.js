#!/usr/bin/env node
/**
 * SENTINEL-DEFENSE — dossier de mission : les documents Word du séjour de présentation (5 jours).
 *
 *   node corpus/docx/projet/mission-congo/build_mission_docx.js
 *
 * Même charte que les documents du corpus (archi/charte.js), en A4 portrait. Les textes viennent du
 * dossier de projet v3 et de archi/projet_content.js (Phase 0) ; les capacités sont lues dans le graphe.
 * Règles du dossier de projet, reprises ici : il précède tous les autres documents — aucun renvoi aux
 * documents détaillés (numéros d'étapes, décomptes du cadre) ; « logigramme », jamais « workflow » ; le
 * cadre d'architecture est l'étape préalable, annoncée. Les montants ne figurent que dans les documents
 * marqués « restreint ». Ce qui n'est pas connu est laissé entre crochets, jamais inventé.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { Document, Packer, Table, WidthType, AlignmentType, PageOrientation, PageBreak, Paragraph } = require('docx');
const ROOT = path.resolve(__dirname, '../../..');
const K = require(path.join(ROOT, 'archi/charte.js'));
const PJ = require(path.join(ROOT, 'archi/projet_content.js'));
const G = JSON.parse(fs.readFileSync(path.join(ROOT, 'graph/graph.json'), 'utf8'));
const { C, t, p, cell, row, h1, h2, body, headRow, widths, txt, bullets, band, spacer } = K;

const W = K.A4.w - K.MARG.left - K.MARG.right;
const portrait = { page: { size: { width: K.A4.w, height: K.A4.h, orientation: PageOrientation.PORTRAIT },
  margin: { ...K.MARG, header: 567, footer: 567 } } };
const CAPS = G.nodes.filter(n => n.type === 'Capability');
const DATE = '[date]';

const cfg = (title, classification = 'DIFFUSION RESTREINTE') => ({
  title, version: 'v1.0', classification,
  org: 'SENTINEL-DEFENSE  ·  PLATEFORME NATIONALE D\'INTELLIGENCE DE DÉFENSE', orgShort: 'SENTINEL-DEFENSE',
  proposedBy: 'HIDIYA', proposedByDesc: 'Conseil stratégique en innovation logicielle et intelligence artificielle',
});

/** Bloc de titre en tête de document. */
const cover = (titre, sous, mention) => [
  p(t('SENTINEL-DEFENSE', { size: 10, bold: true, color: C.accent, spacing: 20 }), { after: 60 }),
  p(t(titre, { size: 20, bold: true, color: C.ink }), { after: 80, line: 300 }),
  p(t(sous, { size: 11, color: C.muted }), { after: 120, line: 280 }),
  ...(mention ? [band(mention, C.gov, W, { size: 9 })] : []),
  spacer(160),
];
const table = (heads, pct, rows, o = {}) => {
  const w = widths(W, pct);
  return new Table({ columnWidths: w, width: { size: W, type: WidthType.DXA }, rows: [
    headRow(heads, w),
    ...rows.map((r, ri) => row(r.map((c, i) => cell(
      Array.isArray(c) ? c : txt(String(c), { size: o.size || 9, bold: i === 0 && o.boldFirst !== false, color: i === 0 ? C.ink : C.ink2, align: o.align?.[i] }),
      w[i], i === 0 && o.fillFirst !== false ? { fill: C.core.fill } : (o.fillRow?.(ri) ? { fill: o.fillRow(ri) } : {}))))),
  ] });
};
const lignes = (n) => Array.from({ length: n }, () => p(t('…………………………………………………………………………………………………………………………………………………………', { size: 9, color: C.muted2 }), { after: 80 }));
const para = (s) => body([t(s, { size: 10 })]);
const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

function write(name, title, children, classification) {
  const doc = new Document({ creator: 'HIDIYA', title, styles: K.docStyles(),
    sections: [{ properties: portrait, ...K.hf(W, cfg(title, classification)), children }] });
  return Packer.toBuffer(doc).then(buf => { fs.writeFileSync(path.join(__dirname, name), buf); console.log('✔', name, Math.round(buf.length / 1024) + ' Ko'); });
}

const D = [];

// =====================================================================================================
// 00 — Programme du séjour (à transmettre à l'hôte)
// =====================================================================================================
D.push(write('00_Programme_du_sejour.docx', 'Programme du séjour de présentation', [
  ...cover('Programme du séjour de présentation', `Présentation du projet SENTINEL-DEFENSE au Ministère de la Défense nationale : cinq jours, du ${DATE} au ${DATE}`),
  h1('1', 'Objet'),
  para("Ce séjour a pour objet de présenter au Ministère de la Défense nationale le projet de plateforme nationale d'intelligence de défense SENTINEL-DEFENSE, d'en discuter avec les autorités et les services concernés, et de convenir des suites à lui donner. Le programme est organisé en séquences : si l'agenda des autorités l'exige, une séquence peut glisser d'un jour à l'autre sans remettre en cause les suivantes."),
  h1('2', 'Déroulé proposé'),
  table(['Jour', 'Séquence', 'Participants souhaités', 'Durée'], [10, 42, 34, 14], [
    ['Jour 1', "Audience de courtoisie et de cadrage : présentation courte du projet (constat, vision, démarche), remise de la note de synthèse ; validation du programme et des participants.", "Cabinet du Ministre ; point focal désigné", '1 h'],
    ['Jour 2', "Présentation plénière : le constat, la vision, les dix capacités souveraines, les principes (autorité humaine, souveraineté), la démarche en deux temps ; échanges.", "Cabinet ; état-major général ; renseignement militaire ; commandements ; direction des systèmes d'information", '1 h 30 à 2 h'],
    ['Jour 3 matin', "Atelier métier : une capacité et son logigramme parcourus en détail (production du BRQ), un scénario d'incident sur le terrain suivi de bout en bout, besoins des utilisateurs, diagnostic terrain envisagé.", "Responsables opérations et renseignement ; analystes ; rédacteurs de bulletins", '2 h 30'],
    ['Jour 3 après-midi', "Atelier technique : fonctionnement hors ligne, énergie et réseaux, architecture à trois niveaux, sécurité et hébergement souverain.", "Direction des systèmes d'information ; responsables SIC ; sécurité des systèmes d'information", '2 h 30'],
    ['Jour 4', "Séance restreinte : la Phase 0 en détail (composantes, jalons, livrables, gouvernance), proposition financière. Si possible, visite d'une unité.", "Cabinet ; état-major ; direction administrative et financière", '2 h (+ visite)'],
    ['Jour 5', "Restitution : synthèse des échanges, relevé de conclusions, suites à donner et calendrier.", "Cabinet ; point focal", '1 h'],
  ], { size: 8.5 }),
  h1('3', 'Ce qui est demandé à l\'institution avant le séjour'),
  ...bullets([
    "La désignation d'un point focal pour l'organisation du séjour.",
    "La confirmation des audiences et des séances, et la liste des participants par séance.",
    "Pour les séances : une salle, un vidéoprojecteur (entrée HDMI ou VGA) et un écran ; une prise électrique. Aucun accès à internet n'est nécessaire : les présentations sont projetées depuis un ordinateur portable.",
    "Si elle est possible, l'organisation d'une visite d'unité au jour 4, pour observer la production et la transmission des comptes rendus.",
  ], { size: 10 }),
  h1('4', 'Documents remis au cours du séjour'),
  table(['Document', 'Remis à', 'Moment'], [50, 30, 20], [
    ['Note de synthèse (4 pages)', 'Cabinet du Ministre', 'Jour 1'],
    ['Dossier de présentation du projet', 'Participants des séances', 'Jours 2 et 3'],
    ['Proposition financière', 'Séance restreinte', 'Jour 4'],
    ['Projet de lettre d\'intention et termes de référence de la Phase 0', 'Cabinet', 'Jour 4 ou 5'],
    ['Relevé de conclusions', 'Cabinet, point focal', 'Jour 5'],
  ], { size: 9 }),
  spacer(120),
  txt('Contact : Herbert N\'DZONDZI GOUROUT, HIDIYA, [téléphone], [adresse électronique]', { size: 9.5, italic: true, color: C.muted }),
]));

// =====================================================================================================
// 01 — Note de synthèse pour le Ministre
// =====================================================================================================
const DIFF = PJ.CONSTAT.difficultes;
D.push(write('01_Note_de_synthese.docx', 'Note de synthèse : projet SENTINEL-DEFENSE', [
  ...cover('Plateforme nationale d\'intelligence de défense SENTINEL-DEFENSE', `Note de synthèse à l'attention de Monsieur le Ministre de la Défense nationale : ${DATE}`),
  h1('1', 'Objet'),
  para("Cette note présente le projet SENTINEL-DEFENSE et la démarche proposée pour le conduire. Elle appelle une décision de principe : engager l'étape préalable et préparer la Phase 0 de préfiguration et d'expérimentation, dans les conditions décrites au point 6."),
  h1('2', 'Le constat : une richesse opérationnelle inexploitée'),
  para("Les forces armées produisent chaque mois un volume important de bulletins de renseignement quotidiens, comptes rendus, rapports et fiches. Ces documents, majoritairement sur papier, contiennent des informations cruciales pour la défense et la protection du territoire (incidents de frontière, activités de groupes armés, tensions localisées, situation logistique) et demeurent pourtant peu exploités."),
  table(['Difficulté', 'Ce qu\'elle produit'], [26, 74], DIFF.map(d => [d.titre, d.texte]), { size: 8.5 }),
  para(PJ.CONSTAT.conclusion),
  h1('3', 'La réponse : une plateforme nationale, introduite sans rupture'),
  para("SENTINEL-DEFENSE vise à transformer chaque rapport, compte rendu, BRQ ou tout autre document en donnée vivante, analysable et exploitable en quasi temps réel au profit du commandement. La transformation ne suppose pas une rupture brutale avec les pratiques existantes :"),
  ...bullets([
    "les formats papier actuels restent compatibles avec le numérique dans une phase transitoire, pour une adoption sans rupture ;",
    "la plateforme outille progressivement les unités, de la rédaction papier à la saisie, la transmission, la consultation et la validation numériques sécurisées ;",
    "à mesure que les acteurs s'approprient les outils, la production, le partage, l'archivage et l'exploitation de l'information deviennent entièrement numériques, traçables et souverains.",
  ], { size: 10 }),
  h2('Les bénéfices attendus'),
  ...bullets([
    "Connaissance consolidée de la situation : réduire fortement le délai de consolidation de la situation opérationnelle nationale, objectif chiffré après mesure de la situation actuelle en Phase 0.",
    "Prévision et anticipation : signaux faibles, détection précoce d'anomalies, alertes opérationnelles en quasi temps réel.",
    "Détection des menaces et vulnérabilités : récurrences, zones sensibles, schémas adverses, incidents logistiques critiques.",
    "Souveraineté informationnelle : infrastructure nationale, sécurisée, auditée, sans dépendance vis-à-vis d'API ou de plateformes étrangères.",
  ], { size: 10 }),
  h1('4', 'Dix capacités souveraines'),
  para("Le projet se décrit par dix capacités, chacune formulée comme un effet opérationnel et non comme une technologie. Chaque capacité se décompose en sous-capacités, et chaque processus est décrit par un logigramme."),
  table(['Capacité', 'Intitulé', 'Nature'], [11, 69, 20], CAPS.map(c => [c.id, c.label, c.kind]), { size: 8.5 }),
  h1('5', 'Deux principes non négociables'),
  ...bullets([
    "L'IA prépare, un humain valide. Aucune information ne fait foi, aucune alerte n'est confirmée, aucun rapport n'est diffusé sans validation par un responsable identifié. La plateforme éclaire la décision du commandement ; elle ne la prend jamais.",
    "Souveraineté. Hébergement national ; données propriété exclusive et inaliénable de l'État ; code source propriété de l'État, sous séquestre ; aucune dépendance à des services étrangers.",
  ], { size: 10 }),
  h2('La leçon de deux échecs récents'),
  para("En Belgique (i-Police) comme en France (Scribe), des systèmes imposés sans pilote terrain ni maîtrise d'ouvrage forte ont été abandonnés : 75,8 millions d'euros payés sans résultat tangible pour le premier, 257,4 millions d'euros pour un logiciel jamais déployé pour le second. D'où la démarche proposée : comprendre et prouver avant d'engager."),
  h1('6', 'La démarche et la décision demandée'),
  table(['Temps', 'Contenu', 'Durée'], [22, 62, 16], [
    ['Étape préalable', "Le cadre d'architecture de capacités : carte des capacités, fiches, logigrammes de référence, architecture analytique, registre des points à trancher, explorateur interactif. Point de départ de la Phase 0.", '[à préciser]'],
    ['Phase 0 : préfiguration et expérimentation', "Comprendre (diagnostic institutionnel, données, SI, terrain) ; prouver (laboratoire souverain, prototypes sur données réelles, pilote avec les utilisateurs) ; sécuriser et transférer (sécurité éprouvée par des tiers, compétences reprises par le ministère) ; préparer l'industrialisation (architecture, trajectoire de la Phase 1).", `${PJ.PROGRAMME.duree} mois`],
  ], { size: 8.5 }),
  para("La Phase 0 n'est pas une étude : elle achète, avant tout engagement national, la connaissance du terrain, les preuves techniques, les compétences et la réduction de risque nécessaires pour décider de la Phase 1. Son budget est libéré par jalons, chacun conditionné à des livrables vérifiables ; la proposition financière détaillée est remise en séance restreinte."),
  h2('Décision demandée'),
  ...bullets([
    "Approuver le principe du projet et l'engagement de l'étape préalable.",
    "Désigner un point focal du ministère et préfigurer le comité de pilotage et le comité technique.",
    "Autoriser la préparation de la Phase 0 : sites pilotes pressentis, accès aux documents et aux interlocuteurs, calendrier.",
  ], { size: 10 }),
], 'DIFFUSION RESTREINTE'));

// =====================================================================================================
// 07 — Proposition financière (restreinte)
// =====================================================================================================
const POSTES = [
  ['Ressources humaines & expertises', '1 500', '42,9 %', "Direction et architecture (240), IA/RAG/agentique (300), data et connaissance (210), plateforme logicielle (220), cyber/infra/réseau (200), métier/UX/PMO/conduite du changement (180), expertise ponctuelle (150)."],
  ['Infrastructure expérimentale souveraine', '350', '10,0 %', "Sentinel Sovereign Lab : calcul IA (150), calcul général (50), stockage (70), sauvegarde et réseau de lab (50), intégration (30)."],
  ['Sovereign Software & AI Factory', '250', '7,1 %', "Git, CI/CD, registres, registre de modèles et de jeux de données, évaluation, DevSecOps, SBOM, secrets, infrastructure as code, sandboxing, audit : livrable L-SAF-01."],
  ['Équipements & terminaux', '220', '6,3 %', "Stations analystes et IA, portables sécurisés, tablettes terrain, prototypes edge, numérisation, matériel réseau terrain."],
  ['Terrain & logistique', '200', '5,7 %', "Missions nationales, sites et régions, experts de la diaspora et internationaux, hébergement et transport, ateliers, logistique du pilote."],
  ['Réseau & énergie', '100', '2,9 %', "Réseau de lab et du pilote, segmentation, onduleurs et conditionnement électrique, connectivité des sites pilotes, tests hors ligne et edge."],
  ['Cybersécurité & audits', '130', '3,7 %', "Diagnostic, modélisation des menaces, revue d'architecture, tests d'intrusion, red teaming IA, chaîne d'approvisionnement, IAM, vérification, audit final."],
  ['UAT, formation & transfert', '100', '2,9 %', "Campagnes de tests utilisateurs, supports pédagogiques, formations utilisateur, technique et IA/data/sécurité, runbooks, évaluation des compétences."],
  ['Logiciels & services spécialisés', '50', '1,4 %', "Licences temporaires, support éditeur ponctuel, certificats, services de test : open source et souveraineté privilégiés."],
  ['Réserve contrôlée', '600', '17,1 %', "Mobilisée risque par risque, sur autorisation (détail ci-dessous)."],
];
const RESERVE = [
  ['Risque infrastructure / énergie', '120'], ['Importation, transport, douane, délais', '100'], ['Expertise rare supplémentaire', '90'],
  ['Exigences cyber découvertes', '70'], ['Données et numérisation imprévues', '50'], ['Terrain et sites', '40'],
  ['Matériel, GPU, pièces de rechange', '40'], ['Planning, prolongation ciblée', '40'], ['Autres risques autorisés', '50'],
];
D.push(write('07_Proposition_financiere.docx', 'Proposition financière : restreint', [
  ...cover('Proposition financière', `Étape préalable et Phase 0 de préfiguration et d'expérimentation : ${DATE}`, 'Document restreint : à remettre uniquement en séance restreinte. Montants en millions de francs CFA (M FCFA), hors taxes.'),
  h1('1', 'Vue d\'ensemble'),
  table(['Poste', 'Montant', 'Nature'], [40, 22, 38], [
    ['Étape préalable : cadre d\'architecture de capacités', '65 M FCFA HT (≈ 99 000 €)', 'Prestation HIDIYA, licence distincte, facturée séparément'],
    ['Phase 0 : budget de base', '2 900 M FCFA', `${PJ.PROGRAMME.duree} mois, libéré par jalons`],
    ['Phase 0 : réserve contrôlée', '600 M FCFA', 'Mobilisée risque par risque, sur autorisation'],
    ['Phase 0 : enveloppe maximale', '3 500 M FCFA (environ 5,3 M€)', 'Base + réserve'],
  ], { size: 9 }),
  h1('2', 'Étape préalable : le cadre d\'architecture de capacités'),
  para("Avant la Phase 0, un cadre d'architecture de capacités est établi : il décrit ce que l'État doit acquérir. Il est générique et non classifié ; il se peuple au ministère, avec les données réelles, pendant la Phase 0, dont il est le point de départ : il ne la remplace pas et n'en réduit pas le périmètre."),
  table(['Livrable', 'Contenu'], [30, 70], require('./etape_prealable').LIVRABLES.map(([l, c]) => [l, c]), { size: 8.5 }),
  para("Montant : 65 M FCFA HT (≈ 99 000 €), hors enveloppe de la Phase 0. Payable en totalité à la signature de l'acte qui l'engage, indépendamment de la décision sur la Phase 0."),
  h2('Travaux de la Phase 0 déjà engagés'),
  para("Distincts de l'étape préalable, qui est facturée à part, une partie des travaux de la Phase 0 est déjà réalisée. Ils sont compris dans le budget de la Phase 0, sans supplément, dans la composante qu'ils font progresser ; ils permettent de démarrer dès le lancement. Ils sont présentés en séance et remis après engagement."),
  table(['Travail', 'Contenu', 'Composante', 'Ce qu\'il permet'], [18, 40, 14, 28], require('./etape_prealable').DEJA_PRETS.map(([l, c, k, e]) => [l, c, `${k} ${PJ.COMPOSANTES.find(x => x.id === k).titre}`, e]), { size: 8 }),
  h1('3', 'Phase 0 : ventilation du budget'),
  table(['Poste', 'M FCFA', '%', 'Ce qu\'il finance'], [26, 10, 9, 55], [...POSTES, ['TOTAL', '3 500', '100 %', 'Budget de base 2 900 M + réserve contrôlée 600 M.']], { size: 8, align: [undefined, AlignmentType.RIGHT, AlignmentType.RIGHT] }),
  para("Les 3,5 Md FCFA ne financent pas une étude : ils financent quatre résultats, comprendre, prouver, sécuriser et transférer, préparer l'industrialisation. Lecture d'ensemble : 1,5 Md pour les compétences, 0,6 Md pour le Lab et l'AI Factory, 0,8 Md pour les travaux opérationnels, la cybersécurité, le terrain, l'équipement, la formation et les services, et 0,6 Md de réserve contrôlée."),
  h2('La réserve contrôlée'),
  table(['Risque couvert', 'M FCFA'], [75, 25], [...RESERVE, ['TOTAL réserve', '600']], { size: 9, align: [undefined, AlignmentType.RIGHT] }),
  para("La réserve n'est pas une caisse libre : chaque mobilisation suit la même chaîne : risque matérialisé, justification, estimation, autorisation, puis décaissement. Si 250 M de risques se matérialisent, le coût réel est de 3,15 Md."),
  h1('4', 'Libération par jalons'),
  table(['Jalon', 'Condition', 'Livrables exigés'], [24, 44, 32], PJ.JALONS.map(g => [
    g.titre, g.condition,
    g.exige.map(x => (PJ.LIVRABLES.find(d => d.id === x) || PJ.COMPOSANTES.find(c => c.id === x) || { titre: x }).titre).join(' ; '),
  ]), { size: 8.5 }),
  h2('Échéancier de paiement'),
  para("Le prestataire ne préfinance aucun matériel. Les taux marqués [à préciser] sont arrêtés au contrat."),
  table(['Échéance', 'Déclencheur', 'Montant', 'Observations'], [20, 24, 22, 34], [
    ['Étape préalable', "Signature de l'acte qui l'engage", 'Totalité : 65 M FCFA HT', 'Facturée à part, hors enveloppe de la Phase 0.'],
    ['Acompte de démarrage de la Phase 0', 'Notification du contrat de la Phase 0', '[à préciser] % du budget de base', 'Finance le lancement : équipes, déplacements, diagnostic terrain. Déduit des paiements par jalon.'],
    ['Matériel du laboratoire et équipements', 'Commande, dès la signature', "Postes « Infrastructure expérimentale souveraine », « Équipements & terminaux », « Réseau & énergie »", "Acquis directement par le Ministère sur les spécifications d'HIDIYA, ou réglés à la commande."],
    ['Paiements par jalon', `Franchissement de chaque jalon (${PJ.JALONS.filter(g => g.id !== 'g0').map(g => g.titre.split(' - ')[0]).join(', ')}), prononcé par le comité de pilotage`, '[à préciser] par jalon ; solde au dernier jalon', 'Contre les livrables exigés du jalon ; acompte déduit.'],
    ['Réserve contrôlée', 'Autorisation de mobilisation, risque par risque', 'Montant autorisé', "Hors échéancier de base."],
  ], { size: 8 }),
  h1('5', 'Ce que la Phase 0 ne finance pas'),
  para("Le déploiement national, les centres de données définitifs, l'équipement de toutes les unités, l'infrastructure GPU nationale, la numérisation de toutes les archives, le centre opérationnel de sécurité national, le fonctionnement 24/7 : cela appartient aux phases suivantes."),
  h1('6', 'Conditions'),
  ...bullets([
    'Montants hors taxes ; taxes applicables : [à préciser].',
    'Durée de validité de la proposition : [à préciser].',
    'Modalités de facturation et de règlement : selon l\'échéancier de la section 4 ; délai de paiement : [à préciser].',
    'Aucun matériel n\'est préfinancé par le prestataire.',
  ], { size: 10 }),
], 'RESTREINT'));

// =====================================================================================================
// 08 — Projet de lettre d'intention et termes de référence de la Phase 0
// =====================================================================================================
const TDR = PJ.COMPOSANTES.map((c, i) => [`${i + 1}. ${c.titre}`, c.objectif, c.debut === c.fin ? `M${c.debut}` : `M${c.debut}–M${c.fin}`, c.livrables]);
D.push(write('08_Projet_lettre_intention_et_TdR.docx', 'Projet de lettre d\'intention : SENTINEL-DEFENSE', [
  ...cover('Projet de lettre d\'intention', 'Proposition de rédaction soumise au Ministère de la Défense nationale : à amender librement', 'Projet : ce document n\'engage aucune des parties tant qu\'il n\'est pas signé par l\'autorité compétente.'),
  txt('RÉPUBLIQUE DU CONGO : MINISTÈRE DE LA DÉFENSE NATIONALE', { size: 10, bold: true }),
  txt('[Cabinet / Direction]', { size: 9.5, color: C.muted }),
  spacer(120),
  txt(`Brazzaville, le ${DATE}`, { size: 10, align: AlignmentType.RIGHT }),
  spacer(120),
  txt('À l\'attention de HIDIYA : M. Herbert N\'DZONDZI GOUROUT', { size: 10 }),
  spacer(80),
  txt('Objet : lettre d\'intention relative au projet de plateforme nationale d\'intelligence de défense SENTINEL-DEFENSE', { size: 10, bold: true }),
  spacer(160),
  para("Monsieur,"),
  para(`À la suite de la présentation du projet SENTINEL-DEFENSE conduite du ${DATE} au ${DATE}, le Ministère de la Défense nationale fait part de son intérêt pour la démarche proposée et de son intention de la poursuivre dans les conditions suivantes.`),
  ...bullets([
    "Le Ministère approuve le principe d'une plateforme nationale d'intelligence de défense souveraine, fondée sur l'autorité humaine : l'intelligence artificielle prépare, un responsable identifié valide.",
    "Il désigne [nom, fonction] comme point focal du projet, chargé de coordonner les échanges avec HIDIYA et d'organiser l'accès aux interlocuteurs et aux sites.",
    "Il entend engager l'étape préalable, l'établissement du cadre d'architecture de capacités, et préparer la Phase 0 de préfiguration et d'expérimentation, dont les termes de référence figurent en annexe.",
    "Les principes de souveraineté suivants s'appliquent à toutes les phases : hébergement national ; propriété exclusive et inaliénable de l'État sur les données ; propriété de l'État sur le code source, sous séquestre ; confidentialité des informations échangées.",
    "Les modalités contractuelles et financières feront l'objet d'un acte distinct, après examen de la proposition financière.",
  ], { size: 10 }),
  para("Veuillez agréer, Monsieur, l'expression de ma considération distinguée."),
  spacer(200),
  txt('[Nom, fonction, signature et cachet]', { size: 10, align: AlignmentType.RIGHT }),
  pageBreak(),
  h1('Annexe', 'Termes de référence de la Phase 0 : préfiguration et expérimentation'),
  h2('Objectif'),
  para(PJ.PROGRAMME.raison),
  h2('Résultats attendus'),
  table(['Résultat', 'Ce qu\'il couvre'], [24, 76], PJ.PROGRAMME.resultats.map(r => [r.titre, r.couvre]), { size: 8.5 }),
  h2('Composantes'),
  table(['Composante', 'Objectif', 'Calendrier', 'Livrables'], [27, 33, 12, 28], TDR, { size: 8 }),
  h2('Jalons de validation'),
  table(['Jalon', 'Condition de franchissement'], [34, 66], PJ.JALONS.map(g => [g.titre, g.condition]), { size: 8.5 }),
  h2('Démarrage et approvisionnement'),
  ...bullets([
    `Les premières composantes (lancement, diagnostic, évaluations, jusqu'au mois ${PJ.COMPOSANTES.find(c => c.id === 'c3').fin}) ne demandent qu'un équipement léger : ordinateurs portables, tablettes de saisie hors ligne, scanners portables, stockage chiffré.`,
    `Le laboratoire souverain (composante 4, à partir du mois ${PJ.COMPOSANTES.find(c => c.id === 'c4').debut}) demande des serveurs de calcul avec cartes graphiques, du stockage, un réseau de laboratoire et une alimentation secourue. Il est commandé dès la signature, pour être installé avant les prototypes (mois ${PJ.COMPOSANTES.find(c => c.id === 'c5').debut}).`,
    "Le Ministère est l'acquéreur et l'importateur du matériel : il bénéficie des procédures et des exonérations applicables à la défense. HIDIYA rédige les spécifications, assiste la commande et réceptionne l'installation.",
    "Les conditions d'exportation des cartes graphiques destinées à l'intelligence artificielle, les délais de livraison et de dédouanement sont vérifiés avec les fournisseurs avant la commande.",
    "Le Ministère désigne dès le lancement la salle d'accueil du laboratoire : alimentation stable et secourue, climatisation, accès contrôlé.",
    "Si l'approvisionnement prend du retard, un laboratoire de démarrage (stations de travail avec cartes graphiques professionnelles) permet les premiers prototypes ; aucune donnée réelle ne quitte le territoire national.",
  ], { size: 9.5 }),
  h2('Gouvernance'),
  ...bullets([
    "Comité de pilotage : valide vision, périmètre et calendrier ; débloque les obstacles institutionnels ; approuve les décisions structurantes et prononce le franchissement des jalons.",
    "Comité technique : valide la faisabilité des formats, flux et interfaces ; définit les standards de sécurité et de confidentialité ; planifie la formation et le déploiement progressif.",
    "La composition des deux comités est arrêtée par le Ministère.",
  ], { size: 9.5 }),
  h2('À la sortie de la Phase 0'),
  para(PJ.PROGRAMME.sortie),
]));

// =====================================================================================================
// 09 — Informations demandées au ministère
// =====================================================================================================
D.push(write('09_Informations_demandees.docx', 'Informations demandées pour préparer la Phase 0', [
  ...cover('Informations demandées pour préparer la Phase 0', 'Ce dont le projet a besoin pour démarrer sur le réel : à remettre au point focal'),
  para("La Phase 0 part du terrain et des données réels, pas d'hypothèses. Les informations ci-dessous permettent de préparer le diagnostic et le choix des sites. Aucune n'est à transmettre hors des circuits autorisés par le Ministère : certaines peuvent être consultées sur place, sans copie."),
  table(['Information', 'Pourquoi', 'Forme souhaitée', 'Échéance'], [30, 36, 20, 14], [
    ['Point focal et suppléant', "Coordonner le projet et l'accès aux interlocuteurs.", 'Nom, fonction, contact', '[date]'],
    ['Site d\'accueil du laboratoire souverain', "Préparer l'installation du laboratoire dès la commande du matériel.", 'Salle, énergie secourue, climatisation, accès', '[date]'],
    ['Composition pressentie des comités', 'Installer la gouvernance dès le lancement.', 'Liste de fonctions', '[date]'],
    ['Sites pilotes pressentis', "Couvrir la diversité des contextes : urbain, périurbain, rural, zone militaire, état-major.", 'Liste avec typologie', '[date]'],
    ['Documents types', 'Mesurer la diversité des formats : BRQ, comptes rendus, rapports, registres.', 'Consultation sur place ou exemplaires anonymisés', '[date]'],
    ['Ordres de grandeur des volumes', "Dimensionner la numérisation et l'infrastructure.", 'Estimation par type et par échelon', '[date]'],
    ['Circuits de transmission actuels', "Comprendre qui rédige, qui reçoit, qui valide, qui archive.", 'Schéma ou description', '[date]'],
    ["État des systèmes d'information", 'Connaître réseaux, énergie, salles serveurs et équipements existants.', 'Inventaire sommaire', '[date]'],
    ['Règles de classification et de sécurité applicables', "Aligner la plateforme sur la doctrine de l'institution.", 'Textes applicables', '[date]'],
    ["Textes d'organisation publiés", "Rattacher les capacités à l'organisation réelle.", 'Références des textes officiels', '[date]'],
    ["Contraintes d'accès aux sites", 'Planifier les missions terrain.', 'Conditions, autorisations', '[date]'],
    ['Calendrier budgétaire et institutionnel', "Aligner les jalons sur les décisions de l'institution.", 'Dates clés', '[date]'],
  ], { size: 8.5 }),
]));

// =====================================================================================================
// 11 — Relevé de conclusions (modèle à compléter sur place)
// =====================================================================================================
D.push(write('11_Releve_de_conclusions_modele.docx', 'Relevé de conclusions : séjour de présentation', [
  ...cover('Relevé de conclusions', 'Séjour de présentation du projet SENTINEL-DEFENSE : modèle à compléter en séance de restitution'),
  table(['Rubrique', 'À compléter'], [28, 72], [
    ['Date et lieu', DATE], ['Présidence de la séance', '[nom, fonction]'], ['Participants', '[liste]'], ['Rédacteur', '[nom]'],
  ], { size: 9.5 }),
  h1('1', 'Séquences tenues'),
  table(['Jour', 'Séquence', 'Participants'], [14, 46, 40], [
    ['Jour 1', 'Audience de cadrage', ''], ['Jour 2', 'Présentation plénière', ''], ['Jour 3', 'Ateliers métier et technique', ''],
    ['Jour 4', 'Séance restreinte : Phase 0 et proposition financière', ''], ['Jour 5', 'Restitution', ''],
  ], { size: 9.5 }),
  h1('2', 'Observations et demandes de l\'institution'),
  ...lignes(8),
  h1('3', 'Orientations et décisions retenues'),
  table(['N°', 'Orientation ou décision', 'Responsable', 'Échéance'], [7, 55, 22, 16], [['1', '', '', ''], ['2', '', '', ''], ['3', '', '', ''], ['4', '', '', ''], ['5', '', '', '']], { size: 10 }),
  h1('4', 'Prochaines étapes'),
  ...bullets(['Désignation du point focal : [nom], [date]', 'Transmission des informations demandées : [date]', 'Retour sur la proposition financière : [date]', 'Prochaine réunion : [date, format]'], { size: 10 }),
  spacer(200),
  table(['Pour le Ministère de la Défense nationale', 'Pour HIDIYA'], [50, 50], [['\n\n\n[nom, fonction, signature]', '\n\n\nHerbert N\'DZONDZI GOUROUT']], { size: 9.5, fillFirst: false, boldFirst: false }),
]));

// =====================================================================================================
// 12 — HIDIYA et le consultant
// =====================================================================================================
D.push(write('12_HIDIYA_et_CV.docx', 'HIDIYA : présentation et références', [
  ...cover('HIDIYA', 'Conseil stratégique en innovation logicielle et intelligence artificielle : porteur du projet SENTINEL-DEFENSE'),
  h1('1', 'Ce que HIDIYA apporte au projet'),
  ...bullets([
    "Le cadre d'architecture de capacités de SENTINEL-DEFENSE : ce que l'État doit acquérir, décrit en capacités, en logigrammes et en indicateurs, avant toute technologie.",
    "La direction de la Phase 0 : diagnostic terrain, laboratoire souverain, prototypes sur données réelles, sécurité éprouvée, transfert de compétences.",
    "Une démarche de souveraineté : développement local, hébergement au Congo, aucune dépendance vis-à-vis de fournisseurs étrangers ; propriété de l'État sur les données et le code.",
  ], { size: 10 }),
  h1('2', 'Herbert N\'DZONDZI GOUROUT : consultant senior en science des données et IA'),
  para("Expert franco-congolais spécialisé en science des données et en intelligence artificielle, Herbert N'DZONDZI GOUROUT possède huit années d'expérience dans la conception, le développement et le déploiement de solutions d'intelligence artificielle robustes, sécurisées et industrialisables. Son expertise couvre les modèles de langage et de vision, l'exploitation de données non structurées et l'industrialisation de systèmes d'IA en production."),
  table(['Référence', 'Réalisation', 'Pertinence pour la défense'], [16, 48, 36], [
    ['Publicis Sapient', "Conception d'un cadre modulaire de recherche augmentée pour l'IA documentaire d'entreprise : ingestion de documents, recherche hybride, génération ancrée dans les sources, défenses contre l'injection de requêtes, traitement des données personnelles, cloisonnement, journal d'audit structuré, contrôles qui bloquent par défaut l'envoi de données sensibles vers des fournisseurs extérieurs, modèle d'assurance fondé sur des preuves.", "Le socle de l'assistance IA de SENTINEL-DEFENSE : réponses sourcées, données sensibles gardées sous contrôle, preuves pour l'homologation."],
    ['Fnac-Darty', "Pilotage du développement d'un assistant IA pour les techniciens du service après-vente : réponses structurées à partir de descriptions brutes, en s'appuyant sur des bases de connaissances internes (architecture RAG, recherche sémantique, retour d'expérience continu).", "Directement transposable à l'exploitation des comptes rendus et à l'assistance des analystes."],
    ['Orange Innovation', "Modèles de classification et de détection d'anomalies sur des données textuelles bruitées, incomplètes ou hétérogènes, déployés dans des chaînes de surveillance en temps réel.", "Les données opérationnelles prennent souvent la forme de notes libres, journaux de poste ou comptes rendus."],
    ['Stellantis', "Industrialisation de chaînes MLOps traçables : versionnement des données, suivi des expériences, déploiement automatisé, surveillance en production, alertes de dérive.", "Auditabilité, reproductibilité et sécurité : chaque donnée, modèle et décision contrôlés dans la durée."],
  ], { size: 8.5 }),
  spacer(120),
  txt('Contact : [téléphone], [adresse électronique]', { size: 10, italic: true, color: C.muted }),
], 'DIFFUSION LIBRE'));

// =====================================================================================================
// 13 — Guide de mission (INTERNE — ne pas remettre)
// =====================================================================================================
D.push(write('13_Guide_de_mission_INTERNE.docx', 'Guide de mission : usage interne', [
  ...cover('Guide de mission', 'Séjour de présentation de cinq jours : déroulé, messages, illustrations, questions attendues', 'USAGE INTERNE : ne pas remettre, ne pas projeter.'),
  h1('1', 'Les trois règles du séjour'),
  ...bullets([
    "Monter en engagement : écouter et respecter l'ordre institutionnel d'abord (J1), présenter et illustrer ensuite (J2–J3), obtenir un engagement écrit enfin (J4–J5). Sans signature, nom de point focal ou date au J5, le projet s'enlise.",
    "Le budget ne se projette jamais en plénière : il se présente en séance restreinte (J4), sur la proposition financière.",
    "Le dossier précède tout : on parle de capacités et de logigrammes, et non de « workflows », de numéros d'étapes ni de décomptes du cadre. Le cadre d'architecture est l'étape préalable, à engager.",
  ], { size: 10 }),
  h1('2', 'Jour par jour'),
  table(['Jour', 'Objectif', 'Support', 'Messages clés', 'Sortie attendue'], [9, 18, 22, 31, 20], [
    ['J1', 'Être reçu, cadrer le séjour', 'Présentation 02 (13 diapositives) ; note 01 remise en main propre', "Une richesse inexploitée ; une transition sans rupture ; comprendre et prouver avant d'engager.", 'Programme et participants validés ; point focal connu'],
    ['J2', "Faire adhérer à la vision", 'Présentation 03 (27 diapositives, dont une en réserve)', "Dix capacités souveraines ; l'IA prépare, l'humain décide ; souveraineté ; les deux échecs étrangers ; la Phase 0 en quatre résultats.", 'Questions et attentes notées ; ateliers J3 confirmés'],
    ['J3', 'Convaincre ceux qui porteront le projet', 'Matin : présentation 04 (19 diapositives) et écrans du PDF 14 ; après-midi : présentation 05 (15)', "Matin : le logigramme du BRQ, du bulletin reçu au bulletin diffusé ; un incident sur le terrain, du compte rendu de l'unité au commandement prévenu en quelques minutes ; le diagnostic terrain. Après-midi : hors ligne d'abord, énergie, trois niveaux, sécurité.", 'Besoins et contraintes relevés ; sites pilotes évoqués'],
    ['J4', 'Rendre la décision possible', 'Présentation 06 (19 diapositives, restreinte) ; proposition 07 ; lettre 08', "Libération par jalons ; réserve contrôlée, mobilisée sur autorisation ; ce que la Phase 0 ne finance pas ; étape préalable à 65 M HT ; travaux de la Phase 0 déjà prêts, compris dans son budget : démarrage dès la signature.", 'Réactions sur le budget ; projet de lettre discuté'],
    ['J5', 'Repartir avec un engagement', 'Présentation 10 (7 diapositives) ; relevé 11 ; informations 09', "Ce que nous avons entendu ; ce que nous proposons ; les prochaines étapes datées.", 'Relevé signé ou validé ; point focal ; calendrier'],
  ], { size: 8 }),
  h1('3', 'Les illustrations'),
  para("Pas de démonstration logicielle pendant ce premier séjour : le projet se présente sur les diapositives et le dossier. Le cadre d'architecture déjà construit se montre par les diapositives « Déjà construit » et par les écrans du PDF 14, projetés en pleine page. Il se présente comme l'étape préalable, à engager : ne remettre ni fichier ni document détaillé, ils en relèvent."),
  para("Séquence « incident sur le terrain » (atelier métier du J3, ou en plénière si la question est posée ; cinq minutes) : les écrans A à E du PDF 14, dans l'ordre."),
  table(['Écran', 'Ce que l\'on montre'], [10, 90], [
    ['A', "Une patrouille constate une intrusion, sans réseau : compte rendu identifié et horodaté, conservé chiffré ; au contrôle local, un danger immédiat déclenche l'alerte."],
    ['B', "« Danger immédiat ? » : le commandement est notifié aussitôt, sans attendre la qualification, qui se poursuit en parallèle."],
    ['C', "L'alerte immédiate entre chez le commandement ; sa décision part vers l'exécution, la diffusion et, si besoin, une nouvelle orientation."],
    ['D', "Les questions ouvertes deviennent un besoin urgent, lancé sans attendre l'arbitrage des priorités."],
    ['E', "Ce qui reste au commandement : seuil du danger immédiat, délai du compte rendu, autorité de permanence (fiche de décision 5)."],
  ], { size: 9 }),
  para("Le PDF 14 est aussi imprimé : une coupure de courant n'empêche pas de raconter le scénario. Elle illustre même le propos : la plateforme est conçue pour fonctionner hors ligne."),
  h1('4', 'Questions attendues'),
  table(['Question', 'Réponse'], [34, 66], [
    ["Pourquoi ne pas acheter un produit existant ?", "Ce type d'approche a échoué en Belgique et en France : des solutions imposées, non adaptées au terrain ni aux procédures. La Phase 0 adapte la technologie au terrain au lieu de l'importer."],
    ['Et si le réseau ou l\'électricité manquent ?', "La plateforme est pensée « toujours active, parfois connectée » : saisie et contrôle en local, file d'attente, synchronisation dès que le réseau revient. La Phase 0 le prouve sur des sites ruraux."],
    ["Et si l'IA se trompe ?", "Elle ne décide rien : elle propose. Aucune information ne fait foi, aucune alerte n'est confirmée, aucun rapport n'est diffusé sans validation par un responsable identifié. En cas de sources insuffisantes, elle refuse de répondre."],
    ['À qui appartiennent les données ?', "À l'État, de façon exclusive et inaliénable. Hébergement national ; code source propriété de l'État, sous séquestre."],
    ['Pourquoi douze mois et 3,5 Md ?', "Parce que la Phase 0 n'est pas une étude : elle achète la connaissance du terrain, les preuves techniques, les compétences et la réduction de risque. Le budget est libéré par jalons, contre des livrables vérifiables ; la réserve n'est mobilisée que sur autorisation. (Séance restreinte uniquement.)"],
    ['Quel gain chiffré ?', "Aucun chiffre sans ligne de base mesurée : la Phase 0 mesure d'abord la situation actuelle (délais, champs incomplets, documents perdus) et fixe ensuite des objectifs chiffrés."],
    ["Si une intrusion se produit, faut-il attendre un besoin de renseignement ?", "Non. L'incident entre par la collecte ; un danger immédiat déclenche l'alerte, qui prévient le commandement sans attendre la qualification. L'orientation n'intervient qu'ensuite, s'il faut comprendre, par une voie d'urgence. Le seuil du danger immédiat et l'autorité de permanence appartiennent au commandement."],
    ['Qui décide de la classification et des accès ?', "L'institution. La plateforme applique sa doctrine ; les questions de sécurité qui en relèvent sont instruites avec l'autorité compétente, et non tranchées à sa place."],
  ], { size: 8.5 }),
  h1('5', 'Matériel et confidentialité'),
  ...bullets([
    "Deux ordinateurs portant les présentations et le PDF 14, sans réseau ; adaptateurs HDMI et VGA ; télécommande de présentation ; batterie externe ; rallonge.",
    "Tous les documents imprimés avant le départ ; exemplaires numérotés ; ceux des ateliers récupérés en fin de séance.",
    "Aucune clé USB laissée sur place ; aucun document détaillé du cadre remis.",
    "Fiche de relevé en séance : noter les noms, fonctions, demandes et objections, elles nourrissent le relevé de conclusions du J5.",
  ], { size: 10 }),
], 'USAGE INTERNE'));

Promise.all(D).then(() => console.log('documents de mission :', D.length));
