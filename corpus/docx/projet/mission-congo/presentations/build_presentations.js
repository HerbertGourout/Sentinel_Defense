/**
 * SENTINEL-DEFENSE — les six présentations du séjour, conçues pour la projection.
 *
 *   node corpus/docx/projet/mission-congo/presentations/build_presentations.js
 *
 * Le dossier de projet v3 est le document remis ; ces présentations sont faites pour être regardées :
 * une idée par diapositive, peu de texte, en grand. Elles remplacent les découpages du dossier. Chaque
 * diapositive cite la page du dossier qui la détaille ; les données structurées sont lues dans le graphe.
 * Les montants n'apparaissent qu'en séance restreinte (06) et à la restitution devant le cabinet (10).
 */
'use strict';
const path = require('path');
const { nouveauDeck } = require('./charte');
const B = require('./briques');

const ICI = path.resolve(__dirname, '..');
const DECKS = [];
const deck = (fichier, etiquette, options, construire) => DECKS.push({ fichier, etiquette, options, construire });

// ---------------------------------------------------------------------------------- 02 : audience du cabinet
deck('02_Deck_J1_Audience_cabinet.pptx', 'Audience du cabinet', {}, (d) => {
  B.couverture(d, { ligne: 'Audience de cadrage  ·  Proposé par HIDIYA' });
  B.textesNationaux(d);
  B.constat(d);
  B.reponse(d);
  B.benefices(d);
  B.mesures(d);
  B.principe(d);
  B.souverainete(d);
  B.competences(d);
  B.dejaConstruit(d);
  B.demarche(d);
  B.garde(d);
  B.programme(d);
});

// ---------------------------------------------------------------------------------- 03 : présentation plénière
deck('03_Deck_J2_Presentation_pleniere.pptx', 'Présentation plénière', {}, (d) => {
  B.couverture(d, { ligne: 'Présentation plénière  ·  Proposé par HIDIYA' });
  B.decisionAttendue(d);
  B.textesNationaux(d);
  B.constat(d); B.obstacles(d); B.reponse(d); B.benefices(d); B.mesures(d); B.capacites(d); B.dejaConstruit(d);
  B.scenarioIntro(d); B.scenario(d); B.voieReflexe(d); B.parcours(d, 'CS05', '12');
  B.principe(d); B.echecs(d); B.demarche(d); B.jalons(d); B.diagnostic(d); B.souverainete(d); B.competences(d); B.gouvernance(d);
  B.objections(d);
  B.suite(d, {
    kicker: 'La suite, cette semaine', titre: 'Construire ensemble la décision',
    items: [['JOUR 3', 'Ateliers métier et technique', "Éprouver l'approche avec ceux qui la porteront : vos pratiques, vos contraintes."],
      ['JOUR 4', 'Séance restreinte', 'La Phase 0 en détail et la proposition.'], ['JOUR 5', 'Restitution', 'Conclusions, point focal et calendrier.']],
    notes: "Conclure sur l'agenda de la semaine. Ouvrir les échanges : l'essentiel du temps leur est consacré.",
  });
  B.pourAllerPlusLoin(d, [
    ["Comment l'information passe-t-elle d'une capacité à l'autre ?", '#/carte', 'Architecture de capacités (étape 1)'],
    ["Que se passe-t-il exactement lors d'une intrusion ?", '#/flux/alertes'],
    ["Comment l'aide à la décision se déroule-t-elle de bout en bout ?", '#/parcours/CS07'],
    ['Qui valide, et à quel moment ?', '#/garanties', 'Fiches de capacité (étape 2)'],
    ["Qu'est-ce qui reste à trancher par le ministère ?", '#/registre', 'Fiches de décision'],
    ['Comment la Phase 0 est-elle découpée ?', '#/phase0', 'Dossier de projet, p. 23'],
    ['Comment le renseignement est-il protégé ?', '#/capacite/CS09'],
  ]);
});

// ---------------------------------------------------------------------------------- 04 : atelier métier
deck('04_Deck_J3_Atelier_metier.pptx', 'Atelier métier', {}, (d) => {
  B.couverture(d, { sousTitre: 'Atelier métier : opérations et renseignement', ligne: 'Jour 3, matin  ·  Proposé par HIDIYA' });
  d.section('Atelier métier', 'Une hypothèse de travail, à corriger avec vous', 'Les logigrammes que nous allons parcourir sont déjà écrits. Vous produisez et exploitez ces documents : votre expérience dira ce qui est juste et ce qui doit changer.', '',
    "Tour de table d'abord : la fonction de chacun, ce qu'il produit ou reçoit.");
  B.capacites(d);
  B.effets(d, ['CS01', 'CS02', 'CS03', 'CS04', 'CS05'], "De l'information à la vigilance", '8 à 12');
  B.effets(d, ['CS06', 'CS07', 'CS08', 'CS09', 'CS10'], 'Du renseignement à l\'amélioration continue', '13 à 17');
  B.parcours(d, 'CS01', '8');
  B.brq(d);
  B.scenarioIntro(d); B.scenario(d); B.voieReflexe(d);
  B.sites(d); B.documents(d); B.methodes(d); B.parcoursCR(d); B.protocole(d);
  B.suite(d, {
    kicker: 'À vous', titre: "Comment cela se passe-t-il aujourd'hui ?",
    items: [['LE BULLETIN', 'Qui déclenche, qui valide ?', 'Les étapes réelles, les délais, les relectures.'],
      ["L'INCIDENT GRAVE", 'Comment remonte-t-il ?', 'Par quel moyen, en combien de temps, qui est prévenu en premier.'],
      ['LES SITES', 'Où observer ?', 'Les unités et postes les plus représentatifs.']],
    merci: 'Merci. Vos remarques nourrissent le diagnostic.',
    notes: 'Noter mot pour mot les formulations métier : elles alimenteront la standardisation des fiches opérationnelles et le choix des sites.',
  });
  B.pourAllerPlusLoin(d, [
    ['Comment un bulletin est-il produit, étape par étape ?', '#/flux/brq'],
    ['Comment un compte rendu entre-t-il dans le circuit ?', '#/flux/collecte'],
    ['Comment une information est-elle qualifiée ?', '#/flux/qualification'],
    ['Que devient une alerte, de la détection à la clôture ?', '#/flux/alertes'],
    ['Comment le besoin de renseignement est-il exprimé ?', '#/flux/orientation'],
    ['Que produit le renseignement, et pour qui ?', '#/capacite/CS06'],
    ['Comment une capacité se déroule-t-elle de bout en bout ?', '#/parcours/CS01'],
  ]);
});

// ---------------------------------------------------------------------------------- 05 : atelier technique
deck('05_Deck_J3_Atelier_technique.pptx', 'Atelier technique', {}, (d) => {
  B.couverture(d, { sousTitre: 'Atelier technique : systèmes, réseaux, sécurité', ligne: 'Jour 3, après-midi  ·  Proposé par HIDIYA' });
  d.section('Atelier technique', 'Cela peut-il fonctionner ici ?', 'L\'architecture que nous allons parcourir est déjà décrite. Avec vos réseaux, votre énergie et vos exigences de sécurité, la Phase 0 existe pour la prouver.', '',
    "Aucun produit n'est verrouillé : les briques citées sont des hypothèses open source, à valider avec vous. Les exigences cryptographiques nationales relèvent de votre autorité.");
  B.garanties9(d); B.validation4(d); B.reseau(d); B.offline(d); B.ocr(d); B.rag(d); B.tiers(d); B.pra(d); B.securite(d); B.support(d); B.goNoGo(d);
  B.suite(d, {
    kicker: 'À vous', titre: 'Vos règles, et ce qui existe déjà',
    items: [['SÉCURITÉ', 'Votre doctrine', 'Exigences cryptographiques, classification, homologation.'],
      ['INFRASTRUCTURE', "L'existant", 'Réseaux, énergie, salles, systèmes en service.'],
      ['EXPLOITATION', 'Vos équipes', 'Qui exploite, qui supporte, qui reprend la technologie.']],
    merci: 'Merci. Vos réponses orientent les évaluations de la Phase 0.',
  });
  B.pourAllerPlusLoin(d, [
    ['Que se passe-t-il quand le réseau tombe ?', '#/flux/offline'],
    ["Comment l'IA est-elle encadrée ?", '#/flux/ia'],
    ['Qui accède à quoi, et comment le contrôle-t-on ?', '#/flux/acces'],
    ['Que trace-t-on, et qui peut le consulter ?', '#/flux/audit'],
    ['Comment traite-t-on un incident de sécurité ?', '#/flux/incident'],
    ['Comment la plateforme reprend-elle après un sinistre ?', '#/flux/continuite'],
    ['Comment les agents IA sont-ils homologués ?', '#/flux/homologation'],
  ]);
});

// ---------------------------------------------------------------------------------- 06 : séance restreinte
deck('06_Deck_J4_Phase0_budget_RESTREINT.pptx', 'Séance restreinte', { restreint: true }, (d) => {
  B.couverture(d, { sousTitre: 'La Phase 0 et la proposition', ligne: 'Jour 4  ·  Proposé par HIDIYA' });
  B.demarche(d); B.pourquoiP0(d); B.etapePrealable(d); B.chiffresP0(d); B.dejaPretsPhase0(d); B.resultats(d); B.postes(d); B.rh(d); B.reserve(d);
  B.gantt(d); B.jalons(d); B.garde(d); B.comites(d); B.decisionsFin(d); B.chiffrage(d);
  B.objections(d, { restreint: true }); B.chemin(d);
  B.suite(d, {
    kicker: 'Ce que nous vous proposons de décider', titre: 'Engager la Phase 0',
    items: [["LETTRE D'INTENTION", 'Un engagement de principe', 'Et les termes de référence de la Phase 0.'],
      ['POINT FOCAL', 'Un interlocuteur désigné', 'Pour préparer le lancement avec nous.'],
      ['JALON 0', 'Le lancement', 'Pilotage installé, périmètre posé, sites choisis.']],
    merci: 'Merci.',
  });
});

// ---------------------------------------------------------------------------------- 10 : restitution
deck('10_Deck_J5_Restitution.pptx', 'Restitution', {}, (d) => {
  B.couverture(d, { sousTitre: 'Restitution au cabinet', ligne: 'Jour 5  ·  Proposé par HIDIYA' });
  B.entendu(d);
  B.resultats(d);
  B.jalons(d);
  B.garde(d);
  B.prochaines(d);
  B.suite(d, {
    kicker: 'Pour conclure', titre: 'Comprendre et prouver, avant d\'engager',
    items: [['DOUZE MOIS', 'Une Phase 0 par jalons', 'À chaque jalon, le ministère décide de la suite.'],
      ['SOUVERAINETÉ', "Ce qui appartient à l'État", 'Données, infrastructure, code source.'],
      ['AUTORITÉ HUMAINE', "L'IA prépare", "L'humain décide."]],
    merci: 'Merci de votre accueil.',
  });
});

// ---------------------------------------------------------------------------------- 15 : atlas des capacités
// Document de référence, pas une séance : la carte, les flux entre capacités dans les deux sens, puis pour
// chaque capacité sa fiche et son parcours complet (logigrammes, chapitres, passages, entrées, sorties).
deck('15_Deck_Atlas_capacites_logigrammes.pptx', 'Atlas des capacités', {}, (d) => {
  B.couverture(d, { sousTitre: 'Atlas des capacités et de leurs logigrammes', ligne: 'Document de référence  ·  Proposé par HIDIYA' });
  B.capacites(d);
  B.atlasLecture(d);
  B.fluxCapacites(d, { natures: ['produit'], kicker: 'Entre capacités  ·  1 / 3', titre: 'La chaîne de production : ce que chaque capacité fournit à la suivante',
    notes: "Chaque ligne est un flux de la carte ; la dernière colonne donne les étapes qui le portent, dans le logigramme de départ et dans celui d'arrivée (numéro d'étape entre parenthèses)." });
  B.fluxCapacites(d, { natures: ['orientation', 'socle'], kicker: 'Entre capacités  ·  2 / 3', titre: 'En sens inverse : ce qui oriente la recherche et ce qui sert de socle',
    notes: "L'orientation remonte la chaîne : l'aide à la décision et la détection expriment des besoins de renseignement, le commandement demande une compréhension de situation. La mémoire nationale sert de socle : son fonds est interrogé avant toute collecte, toute détection et toute production." });
  B.fluxCapacites(d, { natures: ['retour'], kicker: 'Entre capacités  ·  3 / 3', titre: "Les retours : validation, exécution et retour d'expérience",
    notes: "Les retours ferment les boucles : la validation renvoie le statut des réponses à l'orientation, l'exécution met à jour la mémoire, le retour d'expérience met à jour les référentiels, les règles de détection et la gouvernance. Deux flux s'appliquent à toutes les capacités et ne figurent pas ici ligne à ligne : la gouvernance et la sécurité (CS09), appliquées à chaque étape, et les résultats, écarts et corrections que chaque capacité verse à l'apprentissage (CS10)." });
  for (let n = 1; n <= 10; n++) {
    const id = `CS${String(n).padStart(2, '0')}`;
    B.ficheCapacite(d, id, String(7 + n));
    B.parcours(d, id, String(7 + n), { complet: true });
  }
});

// ---------------------------------------------------------------------------------- production
/** Plan de chaque présentation, sans rien écrire : numéro, fichier, diapositives (titre, pages du dossier). */
function plans() {
  return DECKS.map(({ fichier, etiquette, options, construire }) => {
    const d = nouveauDeck(etiquette, options);
    construire(d);
    return { num: fichier.slice(0, 2), fichier, etiquette, diapositives: d.plan };
  });
}
module.exports = { plans };

if (require.main === module) {
  const seul = process.argv.slice(2);
  (async () => {
    for (const { fichier, etiquette, options, construire } of DECKS) {
      if (seul.length && !seul.some(x => fichier.startsWith(x))) continue;
      const d = nouveauDeck(etiquette, options);
      construire(d);
      await d.pres.writeFile({ fileName: path.join(ICI, fichier) });
      console.log('✔', fichier, `(${d.plan.length} diapositives)`);
    }
  })();
}
