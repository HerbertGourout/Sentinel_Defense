'use strict';
/**
 * SENTINEL DEFENSE — Dossier de projet : le constat et la Phase 0 (préfiguration et expérimentation).
 *
 * Source : le dossier de projet du cabinet HIDIYA (diaporama, version du 26 septembre 2026). Les textes
 * en sont repris ; deux choses n'en sont **pas** reprises, délibérément :
 *   - le budget et les prix — ils relèvent de la proposition commerciale, non de l'architecture ;
 *   - toute désignation de pays, de lieu ou d'unité — ce dépôt est générique (voir CLAUDE.md).
 *
 * La Phase 0 n'est pas la trajectoire (`RoadmapItem`, qui reste vide et se construit au ministère) :
 * c'est une proposition, que l'institution valide. Ce que ce module ajoute au dossier de projet, c'est le
 * **rattachement** de chaque composante au cadre d'architecture : les points du registre qu'elle
 * instruit (`points`), les workflows et sous-capacités qu'elle éprouve (`workflows`, `sous`), les
 * indicateurs de bout en bout dont elle établit la ligne de base (`e2e`). `build_graph.js` vérifie que
 * chaque référence existe et que **chaque point encore ouvert** est traité par au moins une composante.
 *
 * Les mois des jalons ne sont pas écrits ici : ils se déduisent des composantes qui produisent ce que le
 * jalon exige.
 */

/** Le constat qui ouvre le dossier. Il n'a pas de nœud : il ne se rattache à rien, il ouvre le propos. */
const CONSTAT = {
  titre: "Constat : une richesse opérationnelle inexploitée",
  intro: "Les forces armées produisent chaque mois un volume important de bulletins de renseignement quotidiens, comptes rendus, rapports et fiches. Ces documents, majoritairement sur papier, contiennent des informations cruciales pour la défense et la protection du territoire — incidents de frontière, activités de groupes armés, tensions localisées, situation logistique — et demeurent pourtant peu exploités.",
  difficultes: [
    { titre: "Support papier non valorisé", texte: "Les rapports sont principalement sur papier. C'est adapté au terrain, mais cela limite l'analyse globale et l'exploitation stratégique de toutes les informations produites." },
    { titre: "Recherche impossible", texte: "Les archives sont complexes à interroger rapidement : il n'existe pas d'outil simple pour chercher par zone, unité, type d'incident ou période dans l'ensemble des documents." },
    { titre: "Silos institutionnels", texte: "Chaque force et chaque état-major travaille avec ses propres documents et circuits. C'est logique opérationnellement, mais cela rend plus difficile une vision consolidée et une circulation fluide de l'information." },
    { titre: "Archives inexploitables", texte: "Les rapports s'accumulent dans des classeurs et des dépôts, sans indexation commune, ce qui complique la détection de tendances, de récurrences ou de schémas adverses." },
    { titre: "Erreurs et lenteurs", texte: "Les ressaisies manuelles, la diversité des formats et les délais de transmission entraînent des erreurs et des lenteurs. Ce n'est pas lié aux équipes, mais aux contraintes de charge et d'outillage." },
    { titre: "Vulnérabilité du papier", texte: "Le support papier reste exposé à des risques connus : perte, destruction, fuite, falsification, dégradation dans le temps. Cela tient aux limites physiques du support, pas à la discipline des militaires." },
  ],
  conclusion: "Pour répondre à ces défis, les documents doivent devenir un actif numérique, structuré, sécurisé et exploitable.",
};

const PROGRAMME = {
  titre: "Phase 0 — préfiguration et expérimentation",
  sousTitre: "Préfiguration et expérimentation de SENTINEL-DEFENSE",
  duree: 12,
  raison: "La Phase 0 n'est pas une étude : c'est une phase de préfiguration et d'expérimentation qui achète, avant tout engagement national, la connaissance du terrain, les preuves techniques, les compétences et la réduction de risque nécessaires pour décider de la Phase 1. Le cadre d'architecture déjà livré en est le point de départ.",
  raisons: [
    { titre: "Éviter les échecs coûteux des solutions imposées", texte: "De nombreux projets ont échoué parce qu'ils ont déployé des solutions généralistes, importées, non adaptées au terrain : OCR qui ne lit pas le manuscrit des registres, interfaces inutilisables hors ligne, systèmes incompatibles avec les pratiques locales. La Phase 0 adapte la technologie au terrain au lieu de l'importer." },
    { titre: "Valider la faisabilité technique sur données réelles", texte: "La question n'est pas de savoir si l'IA fonctionne en laboratoire, mais si elle fonctionne sur des documents réels, dans des contextes opérationnels réels, avec écritures variables, connectivité limitée et hétérogénéité documentaire. Seule une validation peut répondre à ces questions." },
    { titre: "Garantir l'adoption institutionnelle", texte: "La Phase 0 inclut des ateliers de cadrage avec chaque institution pour valider les formats de documents, définir les flux d'information, clarifier les niveaux d'accès (qui voit quoi ?) et s'assurer de l'adhésion des futurs utilisateurs à tous les niveaux hiérarchiques." },
  ],
  resultats: [
    { titre: "Comprendre", couvre: "Ministère, données, SI, terrain : organisation, processus, circuits de l'information, archives, réseaux, infrastructures, cybersécurité, énergie, sites, utilisateurs, contraintes opérationnelles.", livrables: ['d1', 'd2', 'd3', 'd4'] },
    { titre: "Prouver", couvre: "Lab souverain, prototypes IA, RAG, agents, workflows, mode déconnecté, analytique — expérimentés sur les données et contraintes réelles, pas sur quelques PDF.", livrables: ['d6', 'd8', 'd9', 'd10', 'd12'] },
    { titre: "Sécuriser et transférer", couvre: "Cybersécurité éprouvée par des tiers, chaîne de développement souveraine, compétences reprises par les équipes du ministère.", livrables: ['d4', 'd7', 'd11', 'd13'] },
    { titre: "Préparer l'industrialisation", couvre: "Architecture définie, dimensionnement mesuré, trajectoire et organisation de la Phase 1 — pour décider rationnellement.", livrables: ['d5', 'd14'] },
  ],
  sortie: "À la sortie, le ministère sait quoi construire, avec quelle architecture, quelles données, quelles infrastructures, quelles équipes, quels risques et selon quelle trajectoire.",
};

/**
 * Composantes. `debut` et `fin` sont les mois du calendrier indicatif du dossier (M1 = premier mois).
 * `points`, `workflows`, `sous`, `e2e` : rattachement au cadre d'architecture — le seul apport de ce module.
 */
const COMPOSANTES = [
  { id: 'c1', titre: "Lancement, gouvernance et cadrage", debut: 1, fin: 1,
    objectif: "Installer le pilotage, sécuriser l'engagement institutionnel, poser le périmètre.",
    activites: "Comités, points focaux, lettres d'engagement, plan de sélection des sites, charte de gouvernance.",
    livrables: "Note de cadrage, gouvernance, plan de travail.",
    produit: [], points: [18], workflows: [], sous: [], e2e: [] },
  { id: 'c2', titre: "Diagnostic institutionnel, métier et terrain", debut: 2, fin: 4,
    objectif: "Comprendre l'organisation, les circuits d'information, les pratiques et les contraintes réelles.",
    activites: "Sites urbains, périurbains, ruraux, zones et état-major ; entretiens, observation directe ; collecte de 2 000 à 5 000 documents.",
    livrables: "Rapport « pratiques et contraintes » ; corpus numérisé et annoté.",
    produit: ['d1'], points: [10, 11, 15, 21, 22], workflows: ['orientation', 'collecte', 'brq', 'diffusion'], sous: [], e2e: [1, 2, 5, 6] },
  { id: 'c3', titre: "Évaluations données, infrastructure et cybersécurité", debut: 2, fin: 5,
    objectif: "Établir l'état réel des données, du SI, des réseaux, de l'énergie et de la sécurité.",
    activites: "Inventaire et profilage des sources, mesures réseau et énergie, modélisation des menaces, diagnostic cyber.",
    livrables: "Data, Infrastructure et Cybersecurity Assessments.",
    produit: ['d2', 'd3', 'd4'], points: [8, 15, 20], workflows: ['acces', 'continuite', 'audit'], sous: [], e2e: [] },
  { id: 'c4', titre: "Sentinel Sovereign Lab et Software & AI Factory", debut: 3, fin: 6,
    objectif: "Disposer d'un environnement souverain expérimental et d'une chaîne de développement maîtrisée.",
    activites: "Calcul IA, stockage, réseau de lab ; Git, CI/CD, registres, registre de modèles, SBOM, secrets.",
    livrables: "Lab opérationnel ; L-SAF-01 Factory expérimentale.",
    produit: ['d6', 'd7'], points: [16, 20], workflows: ['homologation', 'ia'], sous: ['CS09.5'], e2e: [] },
  { id: 'c5', titre: "Prototypes IA, RAG, agents, offline et analytique", debut: 5, fin: 9,
    objectif: "Mesurer ce qui fonctionne réellement sur les données et les contraintes du ministère.",
    activites: "OCR, extraction, RAG et LLM locaux, agents, mode déconnecté, tableaux de bord ; évaluations F1/WER.",
    livrables: "Prototypes évalués ; rapport d'évaluation (qualité, sécurité, performance, coûts).",
    produit: ['d8', 'd9', 'd10', 'd12'], points: [9, 13, 14, 17], workflows: ['structuration', 'recherche', 'ia', 'offline', 'detection'], sous: ['CS01.3'], e2e: [] },
  { id: 'c6', titre: "Pilote et UAT", debut: 9, fin: 10,
    objectif: "Valider avec les utilisateurs réels, du terrain au commandement.",
    activites: "Campagnes pilotes (≈ 30 agents, 3 semaines), tests de résilience, retours.",
    livrables: "Rapport UAT ; décision Go / No-Go.",
    produit: ['d11'], points: [], workflows: ['validation', 'production'], sous: [], e2e: [2, 6] },
  { id: 'c7', titre: "Sécurité indépendante", debut: 8, fin: 11,
    objectif: "Éprouver la plateforme avant tout engagement.",
    activites: "Tests d'intrusion, red teaming IA/RAG/agents, revue de la chaîne d'approvisionnement, IAM, vérification des remédiations.",
    livrables: "Rapport de validation sécurité.",
    produit: ['d12'], points: [8, 14, 19], workflows: ['incident', 'acces', 'diffusion', 'audit'], sous: [], e2e: [] },
  { id: 'c8', titre: "Formation et transfert", debut: 6, fin: 12,
    objectif: "Permettre aux équipes du ministère de reprendre la technologie.",
    activites: "Parcours utilisateur, analyste, administrateur, data, IA, sécurité ; champions régionaux ; runbooks.",
    livrables: "Compétences nationales ; documentation ; runbooks MCO.",
    produit: ['d13'], points: [], workflows: [], sous: ['CS10.6'], e2e: [] },
  { id: 'c9', titre: "Architecture SENTINEL-DEFENSE et Blueprint Phase 1", debut: 10, fin: 12,
    objectif: "Décider rationnellement de la Phase 1.",
    activites: "Architecture métier, agentique, logique, données, sécurité, infrastructure ; dimensionnement ; chiffrage ; trajectoire.",
    livrables: "Phase 1 Blueprint : architecture, roadmap, staffing.",
    produit: ['d5', 'd14'], points: [1, 2, 3, 4, 5, 10], workflows: [], sous: [], e2e: [] },
];

/** Les quatorze familles de livrables, chacune vérifiable. */
const LIVRABLES = [
  { id: 'd1', titre: "Diagnostic institutionnel et métier", contenu: "Organisation, workflows, circuits d'information, utilisateurs, contraintes." },
  { id: 'd2', titre: "Data Assessment", contenu: "Inventaire, qualité, volumétrie, classification, référentiels." },
  { id: 'd3', titre: "Infrastructure Assessment", contenu: "Calcul, stockage, réseau, énergie, sites." },
  { id: 'd4', titre: "Cybersecurity Assessment", contenu: "IAM, Zero Trust, classification, chaîne d'approvisionnement, risques." },
  { id: 'd5', titre: "Architecture SENTINEL-DEFENSE", contenu: "Métier, agentique, logique, données, sécurité, infrastructure." },
  { id: 'd6', titre: "Sentinel Sovereign Lab", contenu: "Environnement expérimental souverain opérationnel." },
  { id: 'd7', titre: "Sovereign Software & AI Factory", contenu: "Chaîne de développement et d'IA souveraine (L-SAF-01)." },
  { id: 'd8', titre: "Prototypes IA / RAG / agents", contenu: "Expérimentations mesurées sur les données du ministère." },
  { id: 'd9', titre: "Prototype terrain et offline", contenu: "Fonctionnement en connectivité contrainte." },
  { id: 'd10', titre: "Prototypes analytiques", contenu: "Tableaux de bord et statistiques." },
  { id: 'd11', titre: "Pilote et UAT", contenu: "Validation avec les utilisateurs réels." },
  { id: 'd12', titre: "Rapport d'évaluation", contenu: "Qualité, sécurité, performances, coûts." },
  { id: 'd13', titre: "Formation et transfert", contenu: "Compétences nationales, documentation, runbooks." },
  { id: 'd14', titre: "Phase 1 Blueprint", contenu: "Architecture, trajectoire et organisation de la phase suivante." },
];

/** Jalons de libération. `exige` : livrables (dN) ou composante (cN) à achever pour franchir le jalon. */
const JALONS = [
  { id: 'g0', titre: "Gate 0 — lancement", condition: "Pilotage installé, engagement institutionnel sécurisé, périmètre posé.", exige: ['c1'] },
  { id: 'g1', titre: "Gate 1 — diagnostic terminé", condition: "Le ministère, ses données, son SI et son terrain sont décrits tels qu'ils sont.", exige: ['d1', 'd2', 'd3', 'd4'] },
  { id: 'g2', titre: "Gate 2 — Lab opérationnel", condition: "L'environnement souverain expérimental et la chaîne de développement sont en service.", exige: ['d6', 'd7'] },
  { id: 'g3', titre: "Gate 3 — prototypes évalués", condition: "Ce qui fonctionne réellement sur les données et contraintes du ministère est mesuré.", exige: ['d8', 'd9', 'd10'] },
  { id: 'g4', titre: "Gate 4 — Phase 0 validée et décision Phase 1", condition: "Pilote validé, sécurité éprouvée, compétences transférées, architecture et Blueprint remis : la Phase 1 peut être décidée.", exige: ['d5', 'd11', 'd12', 'd13', 'd14'] },
];

module.exports = { CONSTAT, PROGRAMME, COMPOSANTES, LIVRABLES, JALONS };
