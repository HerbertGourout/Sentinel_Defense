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
 * instruit (`points`), les logigrammes et sous-capacités qu'elle éprouve (`logigrammes`, `sous`), les
 * indicateurs de bout en bout dont elle établit la ligne de base (`e2e`). `build_graph.js` vérifie que
 * chaque référence existe et que **chaque point encore ouvert** est traité par au moins une composante.
 *
 * Les mois des jalons ne sont pas écrits ici : ils se déduisent des composantes qui produisent ce que le
 * jalon exige.
 */

/** Le constat qui ouvre le dossier. Il n'a pas de nœud : il ne se rattache à rien, il ouvre le propos. */
const CONSTAT = {
  titre: "Constat : une richesse opérationnelle inexploitée",
  intro: "Les forces armées produisent chaque mois un volume important de bulletins de renseignement quotidiens, comptes rendus, rapports et fiches. Ces documents, majoritairement sur papier, contiennent des informations cruciales pour la défense et la protection du territoire (incidents de frontière, activités de groupes armés, tensions localisées, situation logistique) et demeurent pourtant peu exploités.",
  difficultes: [
    { titre: "Support papier non valorisé", texte: "Les rapports sont principalement sur papier. C'est adapté au terrain, mais cela limite l'analyse globale et l'exploitation stratégique de toutes les informations produites." },
    { titre: "Recherche impossible", texte: "Les archives sont complexes à interroger rapidement : il n'existe pas d'outil simple pour chercher par zone, unité, type d'incident ou période dans l'ensemble des documents." },
    { titre: "Silos institutionnels", texte: "Chaque force et chaque état-major travaille avec ses propres documents et circuits. C'est logique opérationnellement, mais cela rend plus difficile une vision consolidée et une circulation fluide de l'information." },
    { titre: "Archives inexploitables", texte: "Les rapports s'accumulent dans des classeurs et des dépôts, sans indexation commune, ce qui complique la détection de tendances, de récurrences ou de schémas adverses." },
    { titre: "Erreurs et lenteurs", texte: "Les ressaisies manuelles, la diversité des formats et les délais de transmission entraînent des erreurs et des lenteurs. Ce n'est pas lié aux équipes, mais aux contraintes de charge et d'outillage." },
    { titre: "Vulnérabilité du papier", texte: "Le support papier reste exposé à des risques connus : perte, destruction, fuite, falsification, dégradation dans le temps. Cela tient aux limites physiques du support ; la discipline des militaires n'est pas en cause." },
  ],
  conclusion: "Pour répondre à ces défis, les documents doivent devenir un actif numérique, structuré, sécurisé et exploitable.",
};

const PROGRAMME = {
  titre: "Phase 0 : préfiguration et expérimentation",
  sousTitre: "Préfiguration et expérimentation de SENTINEL-DEFENSE",
  duree: 12,
  raison: "La Phase 0 est une phase de préfiguration et d'expérimentation. Elle achète, avant tout engagement national, la connaissance du terrain, les preuves techniques, les compétences et la réduction de risque nécessaires pour décider de la Phase 1. Le cadre d'architecture établi à l'étape préalable en est le point de départ.",
  raisons: [
    { titre: "Éviter les échecs coûteux des solutions imposées", texte: "De nombreux projets ont échoué parce qu'ils ont déployé des solutions généralistes, importées, non adaptées au terrain : OCR qui ne lit pas le manuscrit des registres, interfaces inutilisables hors ligne, systèmes incompatibles avec les pratiques locales. La Phase 0 adapte la technologie au terrain au lieu de l'importer." },
    { titre: "Valider la faisabilité technique sur données réelles", texte: "La question n'est pas de savoir si l'IA fonctionne en laboratoire, mais si elle fonctionne sur des documents réels, dans des contextes opérationnels réels, avec écritures variables, connectivité limitée et hétérogénéité documentaire. Seule une validation peut répondre à ces questions." },
    { titre: "Garantir l'adoption institutionnelle", texte: "La Phase 0 inclut des ateliers de cadrage avec chaque institution pour valider les formats de documents, définir les flux d'information, clarifier les niveaux d'accès (qui voit quoi ?) et s'assurer de l'adhésion des futurs utilisateurs à tous les niveaux hiérarchiques." },
  ],
  resultats: [
    { titre: "Comprendre", couvre: "Ministère, données, SI, terrain : organisation, processus, circuits de l'information, archives, réseaux, infrastructures, cybersécurité, énergie, sites, utilisateurs, contraintes opérationnelles.", livrables: ['d1', 'd2', 'd3', 'd4'] },
    { titre: "Prouver", couvre: "Lab souverain, prototypes IA, RAG, agents, logigrammes, mode déconnecté, analytique : expérimentés sur les données et les contraintes réelles du ministère.", livrables: ['d6', 'd8', 'd9', 'd10', 'd12'] },
    { titre: "Sécuriser et transférer", couvre: "Cybersécurité éprouvée par des tiers, chaîne de développement souveraine, compétences reprises par les équipes du ministère.", livrables: ['d4', 'd7', 'd11', 'd13'] },
    { titre: "Préparer l'industrialisation", couvre: "Architecture définie, dimensionnement mesuré, trajectoire et organisation de la Phase 1 : pour décider rationnellement.", livrables: ['d5', 'd14'] },
  ],
  sortie: "À la sortie, le ministère sait quoi construire, avec quelle architecture, quelles données, quelles infrastructures, quelles équipes, quels risques et selon quelle trajectoire.",
};

/**
 * Composantes. `debut` et `fin` sont les mois du calendrier indicatif du dossier (M1 = premier mois).
 * `points`, `logigrammes`, `sous`, `e2e` : rattachement au cadre d'architecture — le seul apport de ce module.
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
    produit: ['d1'], points: [1, 10, 11, 15, 21, 22, 23, 24], workflows: ['orientation', 'collecte', 'brq', 'diffusion'], sous: [], e2e: [1, 2, 5, 6] },
  { id: 'c3', titre: "Évaluations données, infrastructure et cybersécurité", debut: 2, fin: 5,
    objectif: "Établir l'état réel des données, du SI, des réseaux, de l'énergie et de la sécurité.",
    activites: "Inventaire et profilage des sources, mesures réseau et énergie, modélisation des menaces, diagnostic cyber.",
    livrables: "Data, Infrastructure et Cybersecurity Assessments.",
    produit: ['d2', 'd3', 'd4'], points: [8, 15, 20, 35], workflows: ['acces', 'continuite', 'audit'], sous: [], e2e: [] },
  { id: 'c4', titre: "Sentinel Sovereign Lab et Software & AI Factory", debut: 3, fin: 6,
    objectif: "Disposer d'un environnement souverain expérimental et d'une chaîne de développement maîtrisée.",
    activites: "Calcul IA, stockage, réseau de lab ; Git, CI/CD, registres, registre de modèles, SBOM, secrets.",
    livrables: "Lab opérationnel ; L-SAF-01 Factory expérimentale.",
    produit: ['d6', 'd7'], points: [16, 20], workflows: ['homologation', 'ia'], sous: ['CS09.5'], e2e: [] },
  { id: 'c5', titre: "Prototypes IA, RAG, agents, offline et analytique", debut: 5, fin: 9,
    objectif: "Mesurer ce qui fonctionne réellement sur les données et les contraintes du ministère.",
    activites: "OCR, extraction, RAG et LLM locaux, agents, mode déconnecté, tableaux de bord ; évaluations F1/WER.",
    livrables: "Prototypes évalués ; rapport d'évaluation (qualité, sécurité, performance, coûts).",
    produit: ['d8', 'd9', 'd10', 'd12'], points: [9, 13, 14, 17], workflows: ['qualification', 'structuration', 'memoire', 'recherche', 'ia', 'offline', 'detection'], sous: ['CS01.3'], e2e: [] },
  { id: 'c6', titre: "Pilote et UAT", debut: 9, fin: 10,
    objectif: "Valider avec les utilisateurs réels, du terrain au commandement.",
    activites: "Campagnes pilotes (≈ 30 agents, 3 semaines), tests de résilience, retours.",
    livrables: "Rapport UAT ; décision Go / No-Go.",
    produit: ['d11'], points: [], workflows: ['qualification', 'structuration', 'validation', 'memoire', 'production'], sous: [], e2e: [2, 3, 4, 6] },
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
  { id: 'd1', titre: "Diagnostic institutionnel et métier", contenu: "Organisation, logigrammes, circuits d'information, utilisateurs, contraintes." },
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
  { id: 'g0', titre: "Gate 0 - lancement", condition: "Pilotage installé, engagement institutionnel sécurisé, périmètre posé.", exige: ['c1'] },
  { id: 'g1', titre: "Gate 1 - diagnostic terminé", condition: "Le ministère, ses données, son SI et son terrain sont décrits tels qu'ils sont.", exige: ['d1', 'd2', 'd3', 'd4'] },
  { id: 'g2', titre: "Gate 2 - Lab opérationnel", condition: "L'environnement souverain expérimental et la chaîne de développement sont en service.", exige: ['d6', 'd7'] },
  { id: 'g3', titre: "Gate 3 - prototypes évalués", condition: "Ce qui fonctionne réellement sur les données et contraintes du ministère est mesuré.", exige: ['d8', 'd9', 'd10'] },
  { id: 'g4', titre: "Gate 4 - Phase 0 validée et décision Phase 1", condition: "Pilote validé, sécurité éprouvée, compétences transférées, architecture et Blueprint remis : la Phase 1 peut être décidée.", exige: ['d5', 'd11', 'd12', 'd13', 'd14'] },
];

/**
 * Le détail du dossier, composante par composante (et pour le jalon final) : ce que chaque diapositive
 * de cadrage dit de plus que le tableau des composantes. Repris du dossier ; en sont retirés, comme
 * ailleurs dans ce module, les montants, les noms de lieux, les institutions nommées et les titulaires
 * de rôles — la composition des instances et la désignation des personnes relèvent de l'institution.
 *
 * Forme : une liste de sections `{ titre, intro?, items: [{ titre, texte?, liste? }] }`. Les seuils,
 * volumes et ordres de grandeur sont ceux que la Phase 0 doit **vérifier** ; la réserve `dossier`
 * (reserves.js) le rappelle sous chaque fiche.
 */
const DOSSIER = {
  c1: [
    { titre: "Le cadre à fixer",
      intro: "Fixer le cadre institutionnel, décisionnel et opérationnel dans lequel SENTINEL-DEFENSE sera piloté, déployé et maintenu, de la Phase 0 jusqu'au déploiement national.",
      items: [
        { titre: "Accord institutionnel formel", texte: "Obtenir l'approbation formelle du ministère, de l'état-major, des directions concernées et des commandements pilotes, formalisée par une note de validation, une lettre de mission ou tout document institutionnel reconnu, afin de sécuriser l'engagement." },
        { titre: "Cadre de gouvernance", texte: "Qui décide (comité de pilotage stratégique), qui pilote (chef de projet, PMO), qui opère (équipe technique nationale), qui contrôle (comité d'audit et de souveraineté). Fréquences de réunion, modalités de reporting, circuits de validation et mécanismes d'arbitrage en cas de désaccord." },
        { titre: "Périmètre et calendrier", texte: "Sites pilotes prioritaires ; calendrier progressif de déploiement, avec des jalons validés, des critères de passage et des boucles de retour d'expérience entre chaque étape." },
        { titre: "Principes directeurs", texte: "Hébergement national, propriété des données par l'État, confidentialité des données classifiées, propriété intellectuelle des développements réalisés : formalisés dans un document fondateur signé par les parties prenantes, opposable à tout prestataire externe." },
      ] },
    { titre: "Les deux instances",
      intro: "Leur composition et la désignation des titulaires relèvent de l'institution ; le dossier en fixe le mandat.",
      items: [
        { titre: "Comité de pilotage", texte: "Instance stratégique chargée des orientations, des arbitrages institutionnels et de l'engagement.",
          liste: ["Valider vision, périmètre et calendrier", "Débloquer les obstacles politiques ou institutionnels", "Approuver les décisions structurantes : hébergement, gouvernance des données, Phase 1", "Assurer l'engagement institutionnel pour la mise en œuvre"] },
        { titre: "Comité technique", texte: "Garant de la qualité d'exécution : il traduit les orientations du comité de pilotage en décisions techniques documentées et traçables.",
          liste: ["Valider la faisabilité technique des formats, flux et interfaces documentaires", "Spécifier les interfaces entre les structures de la chaîne", "Définir les standards de sécurité et de confidentialité des données régaliennes", "Planifier la formation des agents et le déploiement progressif", "Assurer la cohérence de l'infrastructure sur les trois niveaux"] },
      ] },
    { titre: "Ateliers de validation",
      items: [
        { titre: "Standardisation des fiches opérationnelles", texte: "Définir un format unique : champs obligatoires et optionnels, taxonomies défense, compatibilité avec les modèles existants ; valider les champs critiques pour l'OCR.", liste: ["Livrable : format standard des fiches opérationnelles, v1"] },
        { titre: "Flux d'information inter-institutionnel", texte: "Cartographier le flux actuel et définir le flux futur (qui rédige, qui reçoit, qui archive) et établir les règles d'accès par profil et par niveau de classification.", liste: ["Livrable : schéma de flux et matrice d'accès (qui, quoi, quand)"] },
        { titre: "Sécurité et souveraineté numérique", texte: "Valider le chiffrement de bout en bout, les niveaux de confidentialité, l'hébergement entièrement souverain, le protocole d'audit et la traçabilité immuable.", liste: ["Livrable : charte de gouvernance des données et de sécurité"] },
      ] },
    { titre: "Propriété de la plateforme",
      items: [
        { titre: "Données", texte: "Propriété exclusive et inaliénable de l'État." },
        { titre: "Infrastructure", texte: "Serveurs et bases de données hébergés et contrôlés par l'État." },
        { titre: "Code source", texte: "Propriété de l'État, sous séquestre ; le cadre d'architecture relève d'une licence distincte." },
        { titre: "Opérateur technique", texte: "À définir à l'issue de la Phase 0 : service informatique interne ou partenaire agréé." },
      ] },
  ],

  c2: [
    { titre: "Ce que l'étude terrain doit faire",
      intro: "L'étude terrain est la première pierre de la Phase 0 : observer, écouter et documenter plutôt que supposer. Elle est menée sur le terrain, avec les acteurs réels (visites, entretiens, observations) et fournit une base empirique solide pour la suite du projet.",
      items: [
        { titre: "Décrire les pratiques réelles", texte: "Documenter la production, la circulation, l'archivage et l'usage des documents opérationnels dans leur diversité géographique et institutionnelle : unités urbaines, périurbaines, rurales, états-majors, directions centrales et chaînes de transmission." },
        { titre: "Identifier les contraintes", texte: "Cartographier les obstacles opérationnels, techniques, humains et organisationnels : connectivité, électricité, équipement, charge de travail, confidentialité, habitudes documentaires, hétérogénéité des supports." },
        { titre: "Préparer SENTINEL-DEFENSE", texte: "Valider les formats documentaires réellement utilisés, les flux d'information existants, les niveaux d'accès, les usages prioritaires et les fonctions critiques à couvrir." },
      ] },
    { titre: "Périmètre institutionnel",
      intro: "Une vision verticale complète, de la production brute sur le terrain jusqu'à la décision au plus haut niveau. L'étude ne couvre pas tout le territoire : elle retient des sites représentatifs des réalités les plus contrastées.",
      items: [
        { titre: "Unités opérationnelles", texte: "Producteurs primaires de l'information, en zones urbaines, périurbaines, rurales, frontalières ou sensibles." },
        { titre: "Forces territoriales", texte: "Remontée d'information en zones étendues, à connectivité irrégulière et à forte contrainte logistique." },
        { titre: "Structures d'analyse et de renseignement", texte: "Transformation des remontées brutes en synthèses, signaux faibles, corrélations et hypothèses opérationnelles." },
        { titre: "Ministère et état-major", texte: "Consolidation stratégique, arbitrage, gouvernance, pilotage national et orientation des priorités." },
      ] },
    { titre: "Typologie des sites",
      intro: "L'échantillon reflète la diversité des contextes géographiques, institutionnels et logistiques : la plateforme doit fonctionner aussi bien dans les centres les mieux équipés que dans les environnements les plus contraints.",
      items: [
        { titre: "Urbain", texte: "Sites à fort volume d'information, mieux équipés, à forte densité d'activité et circuits documentaires soutenus." },
        { titre: "Périurbain", texte: "Contextes de transition, mêlant contraintes urbaines et réalités plus fragiles en matière de flux, de réseau et de logistique." },
        { titre: "Rural", texte: "Cas extrêmes : faible connectivité, électricité limitée, écriture variable, dépendance au papier, délais de remontée élevés." },
        { titre: "Zone militaire", texte: "Consolidation hiérarchique, validation intermédiaire et besoins de synthèse régionale." },
        { titre: "Direction centrale et état-major", texte: "Attentes stratégiques, arbitrages de gouvernance, besoins analytiques et logique de décision nationale." },
      ] },
    { titre: "Documents étudiés",
      intro: "Chaque document collecté est numérisé, annoté et enrichi de métadonnées : lieu, date, institution, type de document, qualité de l'écriture, complétude, lisibilité, niveau de structuration.",
      items: [
        { titre: "Bulletins quotidiens et comptes rendus opérationnels", texte: "Formats officiels ou libres, manuscrits ou imprimés, produits au niveau des unités ou postes de terrain." },
        { titre: "Procès-verbaux, rapports d'incident, notes circonstanciées", texte: "Documents plus structurés, fréquents dans les contextes urbains, disciplinaires, administratifs ou d'enquête." },
        { titre: "Registres, cahiers de consigne, documents de suivi local", texte: "Tenus au poste ou à l'unité, souvent manuscrits, ils consignent la vie quotidienne et les événements locaux." },
        { titre: "Rapports de synthèse", texte: "Documents remontant vers les échelons supérieurs pour l'analyse, la coordination et la décision." },
        { titre: "Documents complémentaires", texte: "Bordereaux, fiches de transmission, tableaux de situation, courriers d'alerte, annexes utiles à la compréhension du flux." },
      ] },
    { titre: "Méthodes",
      items: [
        { titre: "Enquête quantitative", texte: "Questionnaires standardisés : volumes, délais, erreurs, disponibilité des équipements, conditions de transmission, fréquence des incidents, charge documentaire." },
        { titre: "Enquête qualitative", texte: "Entretiens semi-directifs : pratiques réelles, contournements informels, craintes liées au numérique, attentes des agents et des responsables." },
        { titre: "Observation directe", texte: "Suivi en temps réel du parcours d'un compte rendu ou d'un incident, de sa rédaction à sa transmission, sa validation, sa synthèse et son archivage." },
        { titre: "Collecte documentaire", texte: "Numérisation d'un corpus de 2 000 à 5 000 documents authentiques, représentatifs des usages, formats et niveaux de qualité observés." },
      ] },
    { titre: "Ce qu'il faut documenter",
      items: [
        { titre: "Naissance du document", texte: "Quel est l'événement déclencheur ? Qui rédige le premier compte rendu ? Existe-t-il un format officiel, un canevas local ou une pratique informelle ?" },
        { titre: "Circuits de validation et de transmission", texte: "Le document est-il recopié, résumé, reformulé ou consolidé à la main avant remontée ? Quelles pertes d'information entre version terrain et version hiérarchique ?" },
        { titre: "Points de blocage", texte: "Des documents restent-ils au poste, à l'unité ou au niveau intermédiaire sans jamais remonter ? Pourquoi : surcharge, absence de moyens, arbitrage hiérarchique, lenteur, intérêt perçu, contraintes de sécurité ?" },
        { titre: "Volumes et charge", liste: ["Nombre moyen de documents produits par jour, semaine et mois", "Variations selon la saison, le contexte local ou les événements", "Temps consacré à chaque tâche, de la rédaction à l'archivage", "Nombre d'agents impliqués dans la chaîne documentaire"] },
        { titre: "Qualité des données", liste: ["Taux de complétude des champs", "Fréquence des erreurs, incohérences et doublons", "Problèmes de traçabilité", "Abréviations non standardisées, formulations variables"] },
        { titre: "Trois lignes de base à mesurer sur le corpus", texte: "Aucune valeur n'est posée à l'avance : elles sont mesurées (point d'architecture 22).", liste: ["Taux de champs incomplets", "Temps de recherche manuelle en archives", "Documents introuvables ou dégradés"] },
        { titre: "Équipements et réseaux", texte: "Ordinateurs, imprimantes, scanners, smartphones : présents, partagés, obsolètes ou absents ? Fréquence des coupures d'électricité, groupes électrogènes, qualité du réseau mobile, accès internet fixe." },
        { titre: "Expérience et conditions d'adoption", texte: "Outils déjà utilisés et succès ou échecs des projets précédents ; ce qui inciterait à adopter un nouvel outil (gain de temps, simplicité, sécurité) et ce qui conduirait à le refuser (complexité, lenteur, risques perçus, absence de support)." },
      ] },
    { titre: "Démarche par niveau",
      items: [
        { titre: "Niveau 1 : unités opérationnelles", texte: "Le point d'entrée du système d'information de défense : c'est là que naissent la plupart des comptes rendus initiaux.",
          liste: ["Prise de contact : accord de la hiérarchie locale, point focal désigné", "Atelier de cadrage : objectifs, périmètre, garanties de confidentialité", "Questionnaire auprès des agents et encadrants", "Collecte documentaire : scan ou photo haute résolution des documents réels", "Observation directe d'un flux réel pendant une demi-journée", "Groupe de discussion : irritants, contournements, attentes prioritaires", "Rapport de site"] },
        { titre: "Niveau 2 : échelons intermédiaires", texte: "Ils reçoivent, consolident et redistribuent l'information des unités ; leur besoin principal est une vue consolidée et fiable de leur zone, aujourd'hui très partielle.",
          liste: ["Réunion de cadrage avec le chef de structure", "Questionnaire auprès des cadres et responsables de cellule", "Collecte : synthèses, tableaux de situation, registres consolidés", "Cartographie des flux : qui envoie quoi, à qui, comment, à quel rythme", "Discussion sur les besoins : incidents prioritaires, indicateurs manquants", "Rapport de site"] },
        { titre: "Niveau 3 : analyse et renseignement", texte: "Le cœur analytique : signaux faibles, liens entre faits isolés, profils de menace, synthèses d'aide à la décision.",
          liste: ["Réunion de direction", "Questionnaire aux analystes : analyses produites, sources, limites, besoins non couverts", "Collecte d'analyses types", "Signaux faibles manqués : hypothèses aujourd'hui non testables", "Requêtes complexes prioritaires pour la recherche sémantique", "Rapport de site"] },
        { titre: "Niveau 4 : ministère et état-major", texte: "Consolidation stratégique nationale, arbitrages de sécurité, cohérence inter-institutionnelle et validation du cadre du projet.",
          liste: ["Vision souveraine", "Alignement stratégique", "Gouvernance inter-institutionnelle", "Validation méthodologique"] },
      ] },
  ],

  c3: [
    { titre: "Contraintes réseau et énergie",
      intro: "Valider une architecture résiliente dans des contextes très contrastés d'électricité et de connectivité. Les valeurs sont des ordres de grandeur retenus comme hypothèses de dimensionnement ; les mesures du diagnostic les remplacent.",
      items: [
        { titre: "Site urbain", texte: "Électricité ≈ 20 h sur 24, latence ≈ 80 ms (hypothèses) : vérifier l'hébergement du serveur central dans ces conditions." },
        { titre: "Site périurbain", texte: "Électricité ≈ 14 h sur 24, latence ≈ 200 ms (hypothèses) : tester le fonctionnement avec des solutions d'autonomie énergétique et réseau." },
        { titre: "Site rural", texte: "Électricité ≈ 8 h sur 24, latence ≈ 500 ms et plus (hypothèses) : prouver un fonctionnement stable malgré ces conditions critiques." },
      ] },
    { titre: "Architecture à trois niveaux",
      intro: "Résilience, performance et disponibilité, du siège central jusqu'aux postes les plus isolés.",
      items: [
        { titre: "Niveau central", liste: ["Base centrale répliquée et redondante (PostgreSQL maître-esclave)", "Serveur IA/OCR à processeurs graphiques, dimensionné pour les volumes nationaux", "Coffre-fort de secrets, clés de chiffrement et identifiants système", "Double connectivité télécom : opérateurs distincts, liaisons filaires et mobiles", "Autonomie énergétique : onduleur 24 h et groupe électrogène 7 jours"] },
        { titre: "Relais régionaux", liste: ["Stockage local pour sauvegarde et cache", "Réplication asynchrone avec le siège, cohérence garantie a posteriori", "Bascule en cas d'indisponibilité du siège", "Autonomie opérationnelle en cas de déconnexion prolongée"] },
        { titre: "Postes terrain", liste: ["Fonctionnement hors ligne des ordinateurs et tablettes", "Synchronisation quotidienne sans perte dès que le réseau revient", "Cache local robuste : documents, métadonnées, transactions critiques", "Synchronisation opportuniste à chaque fenêtre de connectivité"] },
      ] },
    { titre: "Capacité de l'infrastructure",
      intro: "Valider par dimensionnement et tests que l'infrastructure absorbe la croissance sur trois ans : au minimum la trajectoire de la première année, et la montée en charge progressive jusqu'au déploiement national. Une infrastructure sous-dimensionnée échoue au moment précis où elle devait prouver sa valeur.",
      items: [
        { titre: "Charges à tenir, dérivées des volumes mesurés", liste: ["Requêtes simultanées des utilisateurs terrain : saisie, consultation, synchronisation", "Requêtes analytiques : recherche sémantique, génération de synthèses", "Consolidation des tableaux de bord et des alertes", "Traitements OCR/IA en arrière-plan"] },
      ] },
    { titre: "Plan de reprise d'activité",
      intro: "Un plan de reprise ne vaut que s'il est éprouvé : des tests réels, réguliers et documentés, conformes au logigramme de continuité et de reprise.",
      items: [
        { titre: "Règle 3-2-1", texte: "Trois copies des données critiques, sur deux supports différents, dont une hors site, géographiquement distante du siège." },
        { titre: "Instantanés de la base", texte: "Instantanés réguliers et réplication continue vers un site secondaire. La fréquence et la perte de données admissible (RPO) relèvent de la doctrine de continuité : la Phase 0 en teste la faisabilité." },
        { titre: "Tests de restauration trimestriels", texte: "Simulation de sinistre, restauration sur un environnement de test, vérification de l'intégrité et mesure du temps effectif de reprise (RTO)." },
        { titre: "Sauvegardes", texte: "Incrémentales quotidiennes, pour des restaurations rapides ; complètes mensuelles, copies intégrales du système." },
      ] },
  ],

  c4: [
    { titre: "Ce que le Lab doit garantir",
      items: [
        { titre: "Indépendance technologique", texte: "Vérifier qu'une architecture open source, locale et souveraine peut être déployée sans dépendance à des API externes critiques." },
        { titre: "Maîtrise du dimensionnement", texte: "Vérifier qu'un produit minimal strict peut être dimensionné sans dérive, avec une trajectoire réaliste de montée en charge." },
      ] },
    { titre: "Architecture souveraine à vérifier",
      items: [
        { titre: "Index vectoriel francophone", texte: "Index local avec des modèles d'embeddings open source francophones, sans service cloud externe." },
        { titre: "Modèle de langage local", texte: "Un modèle optimisable et exécutable entièrement en local, avec des temps de réponse compatibles avec l'usage opérationnel." },
        { titre: "Déploiement entièrement local", texte: "Aucune API externe : ni les documents, ni les requêtes, ni les réponses ne quittent l'infrastructure nationale." },
      ] },
  ],

  c5: [
    { titre: "Stratégie de validation",
      intro: "Une validation progressive, du composant isolé jusqu'aux tests utilisateurs.",
      items: [
        { titre: "Validation des composants", texte: "Chaque brique : OCR, chaîne IA, base de données, API, modules de sécurité, interface web et mobile." },
        { titre: "Faisabilité fonctionnelle", texte: "Lecture des bulletins, extraction de champs, recherche, premiers scénarios RAG, tableaux de bord, génération de rapports." },
        { titre: "Résilience intégrée", texte: "Stabilité du système complet sous charge, gestion des erreurs, basculement entre réseau mobile, réseau instable et mode hors ligne." },
      ] },
    { titre: "Formats documentaires à traiter",
      intro: "Des bulletins courts (1 à 2 pages) aux rapports longs et multipages (5 à 7 pages, numériques ou scannés).",
      items: [
        { titre: "Comptes rendus et bulletins", texte: "Formats officiels ou libres, manuscrits ou imprimés, produits en contexte de terrain." },
        { titre: "Procès-verbaux, rapports d'incident, notes détaillées", texte: "Documents structurés et plus longs, fréquents en milieu urbain et dans les dossiers sensibles." },
        { titre: "Cahiers, registres, documents de suivi", texte: "Documentation traditionnelle, souvent non standardisée, en plusieurs colonnes et difficile à lire." },
        { titre: "Consolidations", texte: "Documents des échelons territoriaux et centraux." },
      ] },
    { titre: "Corpus pour l'IA et l'OCR",
      items: [
        { titre: "Corpus terrain", texte: "2 000 à 5 000 documents issus du diagnostic, couvrant la diversité réelle des documents opérationnels." },
        { titre: "Bulletins simples", texte: "Environ 60 % de formulaires structurés, pour entraîner et calibrer les modèles." },
        { titre: "Rapports longs et narratifs", texte: "Environ 40 % : extraction fiable à partir de rapports complexes et multipages." },
        { titre: "Référence annotée", texte: "Annotation manuelle de 200 à 2 000 documents pour constituer une référence et mesurer précisément les performances." },
      ] },
    { titre: "Seuils d'extraction à démontrer",
      intro: "Critère d'acceptation : la charge de correction doit rester inférieure à 30 % du temps de saisie manuelle.",
      items: [
        { titre: "Date de l'événement", texte: "Score F1 d'au moins 92 %." },
        { titre: "Lieu (zone, axe, secteur)", texte: "Score F1 d'au moins 90 %." },
        { titre: "Type d'événement", texte: "Score F1 d'au moins 88 %." },
        { titre: "Unités, effectifs et pertes", texte: "Score F1 d'au moins 85 %." },
        { titre: "Rapports multipages", texte: "Taux de succès d'au moins 80 %." },
      ] },
    { titre: "Chaîne OCR/IA",
      intro: "Ingestion, prétraitement, segmentation, OCR puis extraction, sur deux catégories de documents.",
      items: [
        { titre: "Rapports simples", texte: "Formulaires structurés, formats homogènes, champs prévisibles : cible OCR prioritaire de la Phase 0." },
        { titre: "Rapports complexes", texte: "Documents narratifs multipages, structure variable : cible de validation avancée, cruciale pour les synthèses analytiques." },
      ] },
    { titre: "Assistant RAG",
      intro: "Industrialisable seulement si l'OCR est robuste et l'architecture entièrement souveraine.",
      items: [
        { titre: "Gestion des hallucinations", texte: "Validation humaine obligatoire pour les réponses critiques ; refus automatique en cas de sources ou de confiance insuffisantes." },
        { titre: "Capacités analytiques à tester", liste: ["Recherche sémantique en langage naturel sur les archives", "Rapprochement d'événements entre périodes, zones et documents", "Synthèses structurées à partir de sources multiples", "Signaux faibles et récurrences non visibles manuellement"] },
      ] },
    { titre: "Mode déconnecté",
      intro: "Une architecture « toujours active, parfois connectée » : le service continue malgré les défaillances réseau.",
      items: [
        { titre: "Sauvegarde locale", texte: "Toute donnée saisie est immédiatement enregistrée en cache local sur le poste, la tablette ou le smartphone." },
        { titre: "File d'attente", texte: "Les modifications sont placées automatiquement en file de synchronisation, sans perte, même en cas de coupure prolongée." },
        { titre: "Synchronisation asynchrone", texte: "Envoi automatique dès que le réseau redevient disponible." },
        { titre: "Nouvelles tentatives progressives", texte: "Les files se résorbent sans surcharger le réseau ni corrompre les données." },
      ] },
  ],

  c6: [
    { titre: "Tests en conditions réelles",
      items: [
        { titre: "Tests utilisateurs sur le terrain", texte: "Sessions en conditions opérationnelles, environ trois semaines avec une trentaine d'agents, pour prouver la pertinence et l'acceptabilité de la solution." },
        { titre: "Résilience du système complet", texte: "Charge, gestion des erreurs, basculement entre réseau mobile, réseau instable et mode hors ligne." },
      ] },
    { titre: "Ce que le pilote doit montrer",
      items: [
        { titre: "Adoption", texte: "Une interface simple, utilisable par des agents non techniques, avec apprentissage rapide et faible friction." },
        { titre: "Standardisation de la production", texte: "Un format homogène de comptes rendus, notes et synthèses, qui facilite extraction, analyse et consolidation." },
        { titre: "Circulation entre structures", texte: "Un partage fluide et contrôlé entre unités, commandements, cellules d'analyse et niveau central." },
        { titre: "Accès aux archives", texte: "Consultation, recherche et réutilisation rapides des historiques numérisés." },
        { titre: "Sécurisation des documents", texte: "Moins de pertes, de falsifications, de destructions et de dispersions, grâce à une chaîne numérique traçable." },
      ] },
  ],

  c7: [
    { titre: "Chiffrement de bout en bout",
      intro: "Valider, avant le développement à grande échelle, la protection de données classifiées de niveau défense.",
      items: [
        { titre: "Au repos", texte: "AES-256-GCM pour toutes les bases, tous les fichiers et tous les caches locaux." },
        { titre: "En transit", texte: "TLS 1.3 obligatoire sur toutes les connexions : siège et relais, relais et postes, API internes, synchronisation différée." },
        { titre: "Secrets", texte: "Centralisés dans un coffre-fort, avec rotation automatique : 90 jours pour les clés standard, 30 jours pour les secrets critiques." },
      ] },
    { titre: "Identités et accès",
      items: [
        { titre: "Authentification", texte: "Une solution open source (Keycloak ou équivalent) : OAuth2 / SAML, authentification multifacteur obligatoire pour les accès sensibles." },
        { titre: "Contrôle d'accès par rôle", texte: "Des profils propres à la chaîne de défense, du terrain à l'état-major." },
        { titre: "Passerelle de permissions", texte: "Un filtrage centralisé à chaque point d'accès : aucune requête ne contourne le contrôle." },
      ] },
    { titre: "Audit et traçabilité",
      items: [
        { titre: "Journal immuable", texte: "Toutes les actions enregistrées de façon permanente et non modifiable, y compris celles d'un administrateur." },
        { titre: "Non-répudiation", texte: "Chaque opération attribuée avec certitude à un utilisateur identifié." },
        { titre: "Détection d'anomalies", texte: "Accès inhabituels, volumes suspects, horaires atypiques, contournements de logigrammes : détection précoce des usages abusifs ou des compromissions internes." },
      ] },
  ],

  c8: [
    { titre: "Support à trois niveaux",
      items: [
        { titre: "Niveau 1 : support local", liste: ["Temps de réponse inférieur à 2 heures au niveau de chaque relais régional ou commandement", "Canaux légers : messagerie interne sécurisée, téléphone, SMS", "Base de connaissances hors ligne pour les équipes locales"] },
        { titre: "Niveau 2 : centre de support", liste: ["Temps de réponse inférieur à 4 heures", "Accès distant sécurisé et diagnostic des journaux, sans compromettre les données", "Expertise avancée : système, base de données, sécurité, OCR/IA"] },
        { titre: "Niveau 3 : escalade expert", liste: ["Procédures d'escalade pour les incidents critiques", "Réactivité des ressources expertes en cas de sinistre majeur", "Résolution des problèmes complexes dans des délais compatibles avec la criticité"] },
      ] },
    { titre: "Former et accompagner",
      items: [
        { titre: "Former les formateurs", texte: "Un programme avec dix champions régionaux et un déploiement progressif." },
        { titre: "Accompagnement continu", texte: "Assistance dédiée, foire aux questions tenue à jour, accompagnement des utilisateurs clés." },
      ] },
  ],

  c9: [
    { titre: "Rapports de fin de Phase 0",
      items: [
        { titre: "Consolidation", texte: "Rassembler les données du terrain, des évaluations techniques, du prototype et de la gouvernance pour en tirer des hypothèses de dimensionnement." },
        { titre: "Rapport de faisabilité", texte: "Niveau de risque, viabilité technique et organisationnelle, scénarios de mise en œuvre : de façon intelligible." },
        { titre: "Gouvernance des données", liste: ["Principes de propriété, d'accès, de confidentialité", "Processus de décision", "Escalade et résolution des conflits"] },
        { titre: "Sécurité et souveraineté numérique", liste: ["Standards de chiffrement, d'authentification, d'audit", "Hébergement entièrement souverain", "Certification et conformité"] },
        { titre: "Normes de flux inter-institutionnels", liste: ["Matrice d'accès par rôle et institution", "Protocoles d'échange : API, formats, authentification", "Niveaux de service : disponibilité et performance"] },
      ] },
    { titre: "Trois scénarios de déploiement",
      intro: "Pour chacun : périmètre détaillé, durée de mise en œuvre, prérequis.",
      items: [
        { titre: "Pilote limité", texte: "Une ou deux garnisons et un commandement territorial isolé : valider l'industrialisation en conditions réelles, risque maîtrisé." },
        { titre: "Intermédiaire", texte: "Les principales garnisons et les commandements clés : couvrir la majorité des flux critiques." },
        { titre: "National", texte: "Toutes les composantes : généralisation complète de SENTINEL-DEFENSE." },
      ] },
    { titre: "Décisions à formaliser en fin de Phase 0",
      items: [
        { titre: "Périmètre de la Phase 1", texte: "Composantes pilotes et commandements prioritaires ; zones pilotes : deux garnisons et une zone rurale ou frontalière ; durée de déploiement fixée à l'issue de la Phase 0." },
        { titre: "Standardisation des fiches opérationnelles", texte: "Format standard v1 approuvé par toutes les composantes ; champs obligatoires et optionnels ; taxonomies communes (types d'opérations, niveaux de classification, gravité)." },
        { titre: "Hébergement et infrastructure", texte: "Centre de données national certifié défense ; stratégie de sauvegarde et de reprise validée (3-2-1, plan testé) ; RTO et RPO définis et contractualisés." },
        { titre: "Gouvernance et pilotage de la Phase 1", texte: "Comité de pilotage et comité technique confirmés ; cellule projet renforcée, responsable de la Phase 1 nommé ; Phase 1 approuvée et engagée." },
      ] },
    { titre: "Atelier inter-institutionnel final",
      items: [
        { titre: "Objet", texte: "Présentation des résultats de la Phase 0, démonstration du prototype en direct, débat sur le modèle cible, validation des principes directeurs." },
        { titre: "Livrable", texte: "Procès-verbal de validation : accord formel pour la Phase 1." },
      ] },
  ],

  g4: [
    { titre: "Conditions Go / No-Go",
      intro: "La décision d'industrialisation est conditionnée à la validation complète des critères suivants.",
      items: [
        { titre: "Infrastructure", texte: "Fonctionnement hors ligne d'abord, démonstration des plans de reprise et de continuité, tests réseau et énergie." },
        { titre: "IA / OCR", texte: "Seuils F1 et WER atteints, performance multipage d'au moins 80 %, correction inférieure à 30 %." },
        { titre: "RAG", texte: "Scénarios faisables, hallucinations contrôlées, validation humaine des résultats." },
        { titre: "Sécurité et maintien en condition", texte: "Gestion des identités, chiffrement, coffre-fort de secrets et audit opérationnels ; support et formation prêts." },
      ] },
    { titre: "Livrables obligatoires pour la validation",
      items: [
        { titre: "Validation de l'infrastructure", texte: "Hors ligne, réseau, énergie, plans de reprise et de continuité." },
        { titre: "Performance et faisabilité OCR/IA", texte: "F1, CER, WER, analyse des erreurs, multipages." },
        { titre: "Faisabilité RAG", texte: "Cas d'usage, limites, garde-fous contre les hallucinations, recommandation." },
        { titre: "Validation sécurité", texte: "Contrôle d'accès, chiffrement, coffre-fort, audit, tests d'intrusion." },
        { titre: "Runbooks de maintien en condition", texte: "Support, maintenance, restauration : validés." },
      ] },
  ],
};

module.exports = { CONSTAT, PROGRAMME, COMPOSANTES, LIVRABLES, JALONS, DOSSIER };
