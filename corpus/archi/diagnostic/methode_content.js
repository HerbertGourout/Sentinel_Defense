'use strict';
/**
 * SENTINEL DEFENSE — Diagnostic terrain de la Phase 0 : note méthodologique et plan d'échantillonnage.
 *
 * Source du document du même nom (build_methode_docx.js). La démarche par niveau, la typologie des sites, les
 * méthodes et les fourchettes du corpus documentaire sont lues dans le dossier de projet (projet_content.js,
 * composante c2) ; les hypothèses servies par chaque méthode sont comptées dans le registre (hypotheses_content.js).
 * Les effectifs sont des paramètres à fixer avec l'institution : aucune valeur n'est posée sans origine.
 */

const OBJECTIFS = [
  'Décrire les pratiques réelles de production, de circulation, de validation, d\'archivage et d\'usage des documents opérationnels, du poste au ministère.',
  'Mesurer les lignes de base sans lesquelles aucun gain ne sera présenté : champs incomplets, temps de recherche en archives, documents introuvables ou dégradés, délais, ressaisies, sources silencieuses.',
  'Confronter les logigrammes de référence à la pratique et relever les écarts, étape par étape.',
  'Établir les contraintes du terrain : équipements, réseaux, énergie, sécurité, charge de travail.',
  'Constituer le corpus documentaire qui servira à éprouver la lecture automatique et la recherche augmentée.',
  'Comprendre les conditions d\'adoption et les craintes, pour préparer la conduite du changement.',
];

// méthodes : ce qu'elles produisent, auprès de qui, comment ; le code renvoie au registre
const METHODES = [
  { code: 'Q', nom: 'Questionnaire', role: 'Mesurer à l\'échelle : volumes, délais déclarés, équipements, coupures, charge, usages, aisance numérique.',
    aupres: 'Agents et encadrants de chaque site, par niveau.', comment: 'Questionnaire standardisé, administré par un enquêteur ou rempli sur formulaire numérique hors ligne ; une version par niveau.',
    produit: 'Base de données anonymisée ; tableaux par niveau et par type de site.' },
  { code: 'E', nom: 'Entretien semi-directif', role: 'Comprendre les pratiques réelles, les contournements, les règles écrites ou non, les craintes et les attentes.',
    aupres: 'Responsables et acteurs clés de chaque circuit, par population.', comment: 'Guide d\'entretien par population ; entretien individuel ; notes anonymisées.',
    produit: 'Synthèses d\'entretien codées par hypothèse.' },
  { code: 'G', nom: 'Groupe de discussion', role: 'Faire émerger les irritants, les contournements et les attentes prioritaires partagés.',
    aupres: 'Agents des niveaux 1 et 2 ; analystes des structures de niveau 3.', comment: 'Guide d\'animation ; groupe homogène par niveau ; aucun supérieur hiérarchique présent.',
    produit: 'Synthèse des irritants et des attentes, sans attribution nominative.' },
  { code: 'O', nom: 'Observation directe', role: 'Mesurer les délais réels et les écarts avec les logigrammes en suivant un document de bout en bout.',
    aupres: 'Un flux réel par site (compte rendu, incident, bulletin, recherche en archives).', comment: 'Grille d\'observation horodatée ; l\'observateur n\'intervient pas.',
    produit: 'Chronologies horodatées ; matrice des écarts entre logigramme et pratique.' },
  { code: 'D', nom: 'Collecte documentaire', role: 'Constituer le corpus, mesurer la qualité des documents, relever formats, abréviations et marquages.',
    aupres: 'Documents authentiques des sites, avec l\'accord de l\'autorité compétente.', comment: 'Numérisation sur place (scan ou photo haute résolution), métadonnées, registre de l\'échantillon, chaîne de garde.',
    produit: 'Corpus numérisé et décrit ; mesures de complétude.' },
  { code: 'I', nom: 'Inventaire du site', role: 'Établir l\'état des équipements, des réseaux et de l\'énergie.',
    aupres: 'Chaque site visité.', comment: 'Fiche d\'inventaire ; mesures de connectivité et relevé des coupures.',
    produit: 'Fiche de site ; données d\'entrée de l\'évaluation d\'infrastructure (composante c3).' },
];

// populations interrogées ou observées (par fonction, jamais par nom)
const POPULATIONS = [
  ['Rédacteurs et agents en unité', 'N1', 'Q, G, O'],
  ['Chefs de poste et chefs d\'unité', 'N1', 'Q, E'],
  ['Opérateurs de transmission et secrétariats', 'N1, N2', 'Q, O'],
  ['Cadres d\'échelon intermédiaire et responsables de cellule', 'N2', 'Q, E, G'],
  ['Rédacteurs du bulletin et des produits', 'N2, N3', 'E, O'],
  ['Analystes', 'N3', 'Q, E, G'],
  ['Cellule d\'orientation et demandeurs de renseignement', 'N3, N4', 'E'],
  ['Archivistes', 'N2, N3', 'E, O, I'],
  ['Officiers de sécurité et responsables de la diffusion', 'N3, N4', 'E'],
  ['Responsables des systèmes d\'information et techniques', 'Tous', 'E, I'],
  ['Autorités de l\'état-major et du ministère', 'N4', 'E'],
];

// plan d'échantillonnage : paramètres, valeur proposée, origine
const ECHANTILLON = [
  ['Sites de niveau 1 (unités)', 'Un site par type : urbain, périurbain, rural, zone frontalière ou sensible', 'Décision du dimensionnement de la Phase 0, dans la typologie du dossier', 'Choisis pour contraster connectivité, volume et éloignement'],
  ['Échelons de niveau 2', 'Les échelons dont relèvent les sites de niveau 1 (deux proposés)', 'Décision du dimensionnement de la Phase 0', 'Permet de suivre un même flux de l\'unité à l\'échelon'],
  ['Structures de niveau 3', 'Deux structures d\'analyse et de renseignement', 'Décision du dimensionnement de la Phase 0', 'À désigner par l\'institution'],
  ['Entretiens de niveau 4', 'Huit entretiens au ministère et à l\'état-major', 'Décision du dimensionnement de la Phase 0', 'Fonctions à désigner par l\'institution'],
  ['Questionnaires par site', 'À fixer selon l\'effectif présent ; tous les agents concernés si l\'effectif est réduit', 'Paramètre à fixer avec l\'institution', 'Vise la représentativité par niveau et par type de site'],
  ['Entretiens par site', 'Au moins un par population présente sur le site', 'Paramètre à fixer avec l\'institution', 'Couvre chaque population du tableau des populations'],
  ['Groupes de discussion', 'Un par site de niveau 1, un par échelon et un par structure de niveau 3', 'Démarche par niveau du dossier', 'Sans supérieur hiérarchique'],
  ['Observations directes', 'Un flux réel suivi par site, sur une demi-journée au niveau 1', 'Démarche par niveau du dossier', 'Complétée par des reconstitutions sur dossiers passés'],
  ['Documents numérisés', '3 000 (fourchette du dossier : 2 000 à 5 000)', 'Dossier de projet et décision du dimensionnement', 'Répartis selon les types de documents et de sites'],
  ['Documents annotés (référence)', '800 (fourchette du dossier : 200 à 2 000)', 'Dossier de projet et décision du dimensionnement', 'Échantillon de la numérisation, pour mesurer la lecture automatique'],
  ['Demandes test en archives', 'À fixer avec les archivistes', 'Paramètre à fixer avec l\'institution', 'Mesure des lignes de base 2 et 3'],
];

const CRITERES_SITES = [
  'Contraste des conditions : connectivité, énergie, volume d\'activité, éloignement du centre.',
  'Chaîne complète : chaque site de niveau 1 relève d\'un échelon de niveau 2 visité, pour suivre un même flux de bout en bout.',
  'Faisabilité : accord de la hiérarchie locale, point focal désigné, conditions de sécurité de la mission.',
  'Remplacement : un site de substitution par type est désigné à l\'avance, avec les mêmes critères.',
];

const ETHIQUE = [
  'Mandat écrit de l\'institution présenté à chaque chef de site ; point focal désigné.',
  'Participation volontaire, information préalable des participants, droit de refuser ou d\'interrompre.',
  'Anonymat : aucun nom dans les questionnaires, les synthèses ni les rapports ; les personnes sont désignées par leur fonction.',
  'Documents authentiques : numérisation avec l\'accord de l\'autorité compétente, chaîne de garde, stockage chiffré, accès limité aux personnes autorisées.',
  'Données personnelles : traitement conforme à [référence du texte national sur la protection des données à caractère personnel] ; conservation limitée à la durée de la Phase 0, sauf décision contraire de l\'institution.',
  'Engagement de confidentialité signé par chaque enquêteur.',
];

const ROLES = [
  ['Responsable du diagnostic', 'Pilote l\'enquête, valide les instruments, tient le lien avec l\'institution.'],
  ['Statisticien d\'enquête', 'Échantillon, questionnaire, saisie, traitement et lignes de base.'],
  ['Analystes métier', 'Entretiens, observations, matrice des écarts avec les logigrammes, rapports de site.'],
  ['Enquêteurs', 'Administration des questionnaires, appui aux observations et aux inventaires.'],
  ['Expert des méthodes d\'analyse du renseignement', 'Entretiens et requêtes du niveau 3.'],
  ['Opérateurs de numérisation et archiviste', 'Numérisation, métadonnées, chaîne de garde.'],
  ['Ingénieur réseau', 'Mesures de connectivité et d\'énergie (en commun avec la composante c3).'],
  ['Points focaux de l\'institution', 'Accès aux sites, aux personnes et aux documents.'],
];

const CONTROLE_QUALITE = [
  'Essai des instruments sur un site pilote avant la campagne, puis ajustement.',
  'Formation commune des enquêteurs et manuel de l\'enquêteur.',
  'Relecture quotidienne des questionnaires saisis ; contrôle de cohérence automatique du formulaire numérique.',
  'Double codage d\'une partie des entretiens pour vérifier la cohérence de l\'analyse.',
  "Triangulation : chaque hypothèse de priorité haute est vérifiée, lorsque c'est possible, par au moins deux méthodes ; la section 3 le vérifie et liste les exceptions éventuelles.",
];

module.exports = { OBJECTIFS, METHODES, POPULATIONS, ECHANTILLON, CRITERES_SITES, ETHIQUE, ROLES, CONTROLE_QUALITE };
