'use strict';
const { COMPTES } = require('../content.js');
/**
 * SENTINEL DEFENSE — Modèle d'exploitation agentique : rebasage sur la Capability Architecture.
 * Source analysée : diagrammes 2 (organisation des équipes), 3 (correspondance capacités-équipes),
 * 5 (plateforme cognitive partagée) et 9 (vue de synthèse) d'un modèle produit indépendamment sur les
 * 17 logigrammes initiaux (numérotation C1–C10, W01–W17). Toutes les références Cnn ci-dessous sont
 * celles des documents de logigramme (exports --dump). Le rebasage a été fait sur 22 logigrammes ; trois ont été
 * ajoutés ensuite — continuite (CS09.6, porté par la plateforme, couche 11), homologation (CS09.5 et
 * CS10.4 : le point 16 est fermé) et habilitations (CS09.1) — et sont pris en compte ci-dessous.
 */
const ACONF = 'À confirmer avec les parties prenantes';

const SYNTHESE = [
  ["Le modèle d'exploitation agentique décrit ", 'comment la plateforme s\'organise elle-même', " pour réaliser les capacités : un commandement de mission qui transforme chaque intention en mission gouvernée, dix équipes d'agents spécialisés, une plateforme cognitive commune, des validations humaines à chaque étape sensible et un cycle d'apprentissage qui ne modifie jamais seul les agents en production. Il se situe entre les services habilitants (niveau 4) et l'architecture logique à venir."],
  ["Il ne remplace ni la Capability Map ni les fiches : c'est ", 'une option de réalisation', ". Les capacités sont stables dans le temps ; le paradigme agentique, ses standards et son vocabulaire sont ceux d'aujourd'hui. Le ministère acquiert des capacités ; le paradigme qui les réalise peut évoluer. Le modèle reste donc subordonné et traçable à CS01–CS10 : chaque équipe, chaque service partagé, chaque point de validation porte ci-dessous l'identifiant de capacité ou la référence de service habilitant qui le fonde."],
  ["Sur le fond, le modèle converge avec le corpus : ses principes (autorité humaine, gouvernance avant mobilisation, preuve avant produit, aucune auto-modification, services partagés contre les silos) sont ceux du cadrage. L'alignement sur les logigrammes précise ", 'quatre frontières d\'équipes', " (orientation, alertes, logistique, diffusion) et fait apparaître ", 'cinq mécanismes propres à une organisation d\'agents', " : orchestration des missions, homologation et cycle de vie des agents, rôle de responsable IA, prévention des fuites, maîtrise des ressources de calcul. Ils figurent au registre des points d'architecture (16 à 20) ; l'homologation et le cycle de vie des agents sont portés par le logigramme homologation, les quatre autres sont à instruire."],
  ["Vocabulaire : les équipes portent une dénomination française ; on parle d'« aide à la décision » et de « suivi d'exécution », parce que CS07 prépare sans trancher et que CS08 fait exécuter par des unités. Les termes techniques (passerelle de modèles, registre d'outils, protocoles d'échange entre agents) n'apparaissent qu'en section 4 : ils relèvent de l'architecture logique et restent hors de la lecture ministérielle."],
];

// ---------------------------------------------------------------------------
// 3. ÉQUIPES — rebasage sur CS01–CS10
// ---------------------------------------------------------------------------
const TEAMS = [
  { id: 'MC', orig: 'Mission Command & Orchestration', nom: "Commandement de mission et orchestration", cs: '-', pal: 'cmd',
    perimetre: "Aucune capacité : mécanisme transverse. Interprète l'intention, sélectionne les capacités, mobilise les équipes responsables et contributrices, applique politiques et validations, supervise de bout en bout.",
    agents: "Mission Commander : orientation C01–C03 (guichet, enregistrement, clarification) · Mission Planner : orientation C04, C06, C08 (décomposition, plan) · Orchestrator : orientation C09, execution C02–C04 (attribution, plan d'action, unités, responsabilités) · Mission State Manager : execution C09–C11, orientation C14 (dossier, avancement, couverture) · Human Approval Coordinator : validation C11, C13 (niveau de validation, escalade)",
    ecart: "Sans porteur dans le corpus : les services cités existent mais sont dispersés dans quatre logigrammes et ne constituent pas un mécanisme de mission. Le contrat de mission, la composition dynamique des équipes et l'état de mission sont à décrire : point 17. La formalité doit croître avec le niveau de risque : une recherche simple (CS04) ne doit pas exiger le même contrat qu'une décision de commandement." },
  { id: 'T1', orig: 'Acquisition & Document', nom: "Acquisition, orientation et documents", cs: 'CS01', pal: 'team',
    perimetre: "CS01.1 à CS01.7 - orientation, collecte, offline, qualification.",
    agents: "Acquisition : collecte C01 · Document Intake : collecte C02, C10 · Lecture préliminaire (reconnaissance de texte, transcription) : qualification C03, reprise par T2 (structuration C03) · Metadata : collecte C03, memoire C04 · Data Quality : collecte C04, qualification C01–C05 · Synchronization : collecte C09, offline C07–C08",
    ecart: "Trois choix de découpage. L'orientation (CS01.1, CS01.7 - orientation C01–C23) : l'intention relève du commandement de mission, la conduite de la recherche (attribution aux capteurs, suivi de la couverture, restitution) revient à T1. La qualification (CS01.5) reste en CS01 : T1 la porte. Le contenu n'est lu qu'une fois, en deux temps (point 9) : T1 porte la lecture préliminaire de la qualification (qualification C03), conservée ; T2 la reprend pour la lecture complète (CS02.1, structuration C03) sans refaire la reconnaissance." },
  { id: 'T2', orig: 'Knowledge Engineering', nom: "Ingénierie de la connaissance", cs: 'CS02', pal: 'team',
    perimetre: "CS02.1 à CS02.4 et CS02.6 - structuration, validation (assistance).",
    agents: "Information Extraction : structuration C04 · Normalization : structuration C05 · Ontology : structuration C12 · Geocoding : structuration C06, geospatial C04–C05 · Knowledge Validation : structuration C07–C10 · Entity Resolution et Relationship Builder : memoire C06–C07 (relève de CS03.2, équipe T3)",
    ecart: "La validation humaine (CS02.5 - validation, étapes 8A à 12) n'a pas d'agent, et c'est conforme : l'autorité reste humaine. Mais l'assistance à cette validation (validation C02, C05, C10, C14 : comparaison, qualification métier, revue, support à la décision) doit avoir un porteur : T2. Résolution d'entités et mise en relation sont des services de mémoire (CS03.2) : T3 les porte." },
  { id: 'T3', orig: 'Memory & Knowledge Curation', nom: "Mémoire nationale et curation", cs: 'CS03', pal: 'team',
    perimetre: "CS03.1 à CS03.5 - memoire.",
    agents: "Knowledge Curator : memoire C03 · Memory Manager : memoire C01, C12 · Provenance : memoire C02, C05 · Versioning : memoire C08 · Retention : memoire C09 · Knowledge Graph : memoire C06–C07 · Referential Manager : structuration C05, geospatial C04, logistique C02 (référentiels)",
    ecart: "Découpage aligné sur CS03. Les référentiels nationaux (toponymes, unités, désignations, moyens) n'ont pas de propriétaire institutionnel désigné (point 11) : l'équipe les gère, elle ne peut pas en être l'autorité." },
  { id: 'T4', orig: 'Operational Understanding', nom: "Compréhension de situation", cs: 'CS04', pal: 'team',
    perimetre: "CS04.1 à CS04.6 - recherche, geospatial.",
    agents: "Mission Context : recherche C01–C02 · Search et Retrieval : recherche C03–C05 · Timeline : recherche C06, C08 · Geospatial : geospatial C03–C14 · Evidence : recherche C10 · Situation Builder : recherche C12, geospatial C16",
    ecart: "L'analyse géospatiale (19 services) demande plus qu'un agent : à dimensionner comme une sous-équipe. La validation par l'analyste (CS04.6 - geospatial, étape 13 ; recherche, étape 11) reste humaine." },
  { id: 'T5', orig: 'Threat Intelligence', nom: "Détection, veille et alertes", cs: 'CS05', pal: 'team',
    perimetre: "CS05.1 à CS05.6 - detection, alertes.",
    agents: "Correlation : detection C08 · Trend : detection C05 · Anomaly Detection : detection C07 · Threat Assessment : detection C10 · Vulnerability : detection C01, C12 · Hypothesis : detection C09 · Early Warning : detection C12, alertes C01–C02 · Alert Production : alertes C02–C17, C22 (voie réflexe)",
    ecart: "La gestion des alertes appartient entièrement à CS05 (arbitrage 2 du registre) : l'agent de production et de suivi des alertes relève de T5. Notification immédiate du commandement en cas de danger immédiat (alertes, étape 3A), confirmation et clôture (alertes, étapes 8 et 18) restent humaines." },
  { id: 'T6', orig: 'Intelligence Production', nom: "Production du renseignement", cs: 'CS06', pal: 'team',
    perimetre: "CS06.1 à CS06.6 - production, brq.",
    agents: "Intelligence Writer : production C06, C08 · BRQ : brq C01–C13 · Reporting : production C01–C05 · Mapping : production C07, brq C07 · Citation : production C09, brq C09 · Product Assembly : production C10–C12, brq C10–C13",
    ecart: "La production d'alertes relève de T5. Relecture et validation hiérarchique (CS06.6 - production, étape 10 ; brq, étape 10) restent humaines ; la classification (production, étape 11) et la validation de sécurité (brq, étape 11) sont des verrous de gouvernance ; l'équipe prépare l'environnement de relecture (brq C10). L'agent BRQ dépend de l'arbitrage du point 1 : si le diagnostic terrain infirme l'hypothèse H43, le BRQ devient un gabarit du catalogue et ses agents se confondent avec ceux de la production." },
  { id: 'T7', orig: 'Command Decision Support', nom: "Aide à la décision", cs: 'CS07', pal: 'team',
    perimetre: "CS07.1 à CS07.4 et CS07.6 - decision.",
    agents: "Decision Context : decision C01 · Risk et Impact : decision C02 · Scenario et Option Comparison : decision C03 · Decision Dossier : decision C04 · Resource Assessment : logistique C04 (relève de CS08.2, équipe T8)",
    ecart: "Aucun agent sur CS07.5 (analyse, arbitrage, décision : étapes 6 à 8) : conforme au principe « la plateforme prépare, elle ne tranche pas » ; decision C05 (assistance à l'analyse humaine) et C06 (traçabilité) sont des services : ils ne décident pas. L'évaluation des moyens relève de la logistique (T8). La diffusion de la décision (CS07.6 - decision, étape 9) passe par la diffusion contrôlée de CS09.2 (T9)." },
  { id: 'T8', orig: 'Mission Execution', nom: "Suivi d'exécution et soutien logistique", cs: 'CS08', pal: 'team',
    perimetre: "CS08.1 à CS08.6 - execution, logistique.",
    agents: "Action Planning : execution C02, C05 · Task Assignment : execution C03–C04 · Dependency : execution C06 · Mission Tracking : execution C09–C11 · Delay Detection : execution C12, logistique C15 · Escalation : execution C15, logistique C17 · Execution Reporting : execution C20–C21 · à ajouter : disponibilité des moyens : logistique C01–C11, C19–C21",
    ecart: "Deux choix de découpage. La diffusion classifiée relève de CS09.2 (T9). La logistique (CS08.2 - 21 services) demande un agent de disponibilité des moyens, à ajouter à T8. Validation du résultat (CS08.5 - execution, étape 14) et autorisation de l'action (commandement) restent humaines." },
  { id: 'T9', orig: 'Security, Trust & Governance', nom: "Sécurité, confiance et gouvernance", cs: 'CS09', pal: 'gov',
    perimetre: "CS09.1, CS09.2, CS09.3, CS09.5 - acces, habilitations, diffusion, audit, ia, homologation ; CS09.4 (incident) à ajouter ; CS09.6 (continuite) et CS09.7 portés par la plateforme.",
    agents: "Identity Context : acces C01–C02 · Policy : acces C06 · Access Control : acces C03–C04, C07 · Classification : acces C05, diffusion C02 · Redaction : diffusion C08 · Audit : audit C01–C09, acces C08 · AI Safety : ia C01, C04–C05 · à ajouter : diffusion contrôlée : diffusion C01–C19 ; réponse à incident : incident C01–C22",
    ecart: "Le traitement d'incident (CS09.4 - 22 services) demande un agent de réponse à incident : à ajouter à T9 ou à porter par la couche d'observabilité de la plateforme (gestion des incidents et anomalies). Disponibilité et reprise (CS09.6 - logigramme continuite) et secrets (CS09.7) relèvent de la plateforme (couches 11 et 9) : aucune équipe ne les porte. Quand une attaque rend la plateforme indisponible, l'incident conduit le confinement et l'investigation, la continuité la posture et la restauration ; l'arbitrage entre conservation des preuves et rétablissement du service reste à instruire avec l'autorité de sécurité (point 35). Le cycle de vie des habilitations (logigramme habilitations) et l'homologation des agents (logigramme homologation) sont instruits et décidés par des autorités humaines (habilitations, étapes 7, 8, 13 et 14 ; homologation, étapes 8, 9, 14 et 17) : aucun agent n'y décide. Validation des exceptions (diffusion, étape 8B) et clôture d'incident (incident, étapes 14 et 17) restent humaines." },
  { id: 'T10', orig: 'Continuous Learning', nom: "Apprentissage continu", cs: 'CS10', pal: 'lrn',
    perimetre: "CS10.1 à CS10.6 - retex, retours intégrés aux logigrammes.",
    agents: "RETEX Collector : retex C01 · Lessons Learned : retex C04 · Root Cause : retex C03 · Evaluation : retex C02, ia C04 · Improvement Proposal : retex C04, C06 · Knowledge Evolution : retex C06–C08 · Training Support : retex C09",
    ecart: "Découpage aligné sur CS10. La validation institutionnelle (CS10.3 - retex, étape 6) reste humaine. Le cycle qui va du test au retour arrière, en passant par l'homologation, le déploiement progressif et la mesure, est décrit par le logigramme homologation : T10 en est l'utilisateur pour la réévaluation et la sortie de service (homologation C19–C21)." },
];

// ---------------------------------------------------------------------------
// 4. PLATEFORME COGNITIVE PARTAGÉE — onze couches lues depuis les services habilitants
// ---------------------------------------------------------------------------
const PLATFORM = [
  { n: 1, couche: "Consommateurs de la plateforme", contenu: "Commandement de mission, quatre groupes d'équipes, applications humaines (portail, console analyste, mobile, administration, audit).",
    corpus: "Applications humaines = canaux et interfaces déjà décrits : collecte C01 (saisie mobile et web), offline C01–C03, validation C02 (interface de comparaison), brq C10 (relecture augmentée), audit C08 (exploration d'audit).",
    manque: "Aucun", niveau: 'logique' },
  { n: 2, couche: "Passerelle d'accès et d'exécution des agents", contenu: "Point d'entrée unique, identité et contexte de l'agent (équipe, mission, utilisateur délégant, habilitations héritées, niveau d'autonomie), enveloppe de requête (classification, finalité, délai), quotas et budgets.",
    corpus: "Pour les humains : acces C01–C02 (identité, contexte opérationnel), acces C05 (classification), diffusion C03 (périmètre). Les habilitations héritées de l'utilisateur délégant = ia C01 (l'IA ne voit jamais plus que l'utilisateur).",
    manque: "Identité propre des agents, niveau d'autonomie, quotas, budgets et protection contre les boucles : point 20.", niveau: 'logique' },
  { n: 3, couche: "Connaissance, recherche et contexte", contenu: "Lecture documentaire, recherche d'entreprise, recherche vectorielle, graphe de connaissance, géospatial, temporel, référentiels, preuves et provenance.",
    corpus: "Lecture : qualification C03 (lecture préliminaire), structuration C01–C03 · recherche : recherche C03–C05, memoire C11 · graphe : memoire C03, C06, C07 · géospatial : geospatial C03–C14, recherche C07 · temporel : recherche C06, C08, detection C05 · référentiels : structuration C05, C12, geospatial C04, logistique C02 · preuves : memoire C02, C05, structuration C13, audit C07.",
    manque: "Aucun : la nature des index (vectoriels, graphe) relève du niveau technique.", niveau: 'logique' },
  { n: 4, couche: "Mémoire multi-niveaux", contenu: "Mémoire de travail, de mission, d'agent, opérationnelle, nationale ; gouvernance des mémoires (durée de vie, promotion, purge, résumé contrôlé).",
    corpus: "Mémoire nationale : CS03 (memoire C01–C12) · mémoire opérationnelle : alertes C13 (supervision des alertes), execution C11, C21 (situation à jour), logistique C03, C21 (parc) · gouvernance : memoire C09–C10.",
    manque: "Mémoires de travail, de mission et d'agent : internes aux agents, sans équivalent, objets de l'architecture logique. Leur classification et leur purge doivent suivre CS09.2 et memoire C09.", niveau: 'logique' },
  { n: 5, couche: "Plateforme de modèles souveraine", contenu: "Passerelle unifiée, modèles de langage, vision, audio, plongements et reclassement, routeur de politique (modèle autorisé par mission, déploiement local obligatoire), serveur d'inférence.",
    corpus: "ia C01 (contrôle d'accès IA), C02–C03 (contexte, assistance), C04–C05 (contrôle qualité, explicabilité) · lecture vision et audio : qualification C03, structuration C03 · routeur de politique : ia C01 + acces C06 (politiques).",
    manque: "Catalogue de modèles et serveur d'inférence : niveau technique. Le principe « déploiement local obligatoire » rejoint la souveraineté de CS09.6.", niveau: 'logique / technique' },
  { n: 6, couche: "Outils, connecteurs et protocole d'outils", contenu: "Registre d'outils (version, propriétaire, classification, statut d'homologation), passerelle d'invocation, connecteurs (GED, bases, SIG, logistique, RH, partenaires), outils métier, exécution isolée, politique d'outils par agent et par mission.",
    corpus: "Connecteurs : collecte C01–C02 (import de documents et systèmes existants), logistique C02 (référentiel des moyens) · outils métier : geospatial C10–C13, production C07–C08 · politique d'outils : ia C01, acces C06.",
    manque: "Registre avec statut d'homologation : porté par homologation C13. Exécution isolée : niveau technique. Connecteurs RH et partenaires : hors périmètre du corpus (point 10).", niveau: 'logique' },
  { n: 7, couche: "Communication entre agents et événements", contenu: "Annuaire d'agents, bus de délégation (demande, résultat, refus, escalade, annulation), flux d'événements, échange de tâches et d'états, registre de contrats et de schémas, canal sécurisé (identité mutuelle, chiffrement, classification propagée).",
    corpus: "Événements et notifications : alertes C09–C11, execution C08, C10 · tâches et états : execution C09–C11, logistique C14 · canal sécurisé : CS09.7 (collecte C05, C07 ; diffusion C11).",
    manque: "Annuaire d'agents, délégation et contrats entre agents : sans équivalent, architecture logique. La propagation de la classification entre agents doit être une exigence de CS09.2.", niveau: 'logique' },
  { n: 8, couche: "Logigrammes durables et orchestration", contenu: "Moteur de logigramme (étapes durables, approbations, temporisations, reprises, compensations), état de mission, ordonnancement et priorité, reprise sur échec, service de tâches humaines, terminaison de mission.",
    corpus: "Moteur : execution C11–C15, alertes C13–C16, logistique C15–C17 (suivi, délais, relances, escalades) · tâches humaines : validation C01–C15, ia C06, decision C05 · terminaison : alertes C17, execution C18, incident C18 (clôtures officielles) · reprise : offline C07–C08, execution C19.",
    manque: "État de mission global et ordonnancement des missions : point 17.", niveau: 'logique' },
  { n: 9, couche: "Sécurité, politiques et confiance", contenu: "Gestion des identités (utilisateurs, agents, services, terminaux), point de décision de politique, classification et compartiments, expurgation et filtrage, secrets et clés, garde-fous IA, maillage zéro confiance, prévention des fuites.",
    corpus: "Identités : acces C01 · décision de politique : acces C03–C07 · classification : acces C05, diffusion C02, qualification C07, memoire C10 · expurgation : diffusion C08 · secrets : CS09.7 · garde-fous IA : ia C04–C05, incident C07 · surveillance : acces C08–C09.",
    manque: "Prévention des fuites (export, impression, téléchargement, détection de données sensibles) : point 19. Maillage zéro confiance : niveau technique.", niveau: 'logique / technique' },
  { n: 10, couche: "Observabilité, évaluation et exploitation des agents", contenu: "Traces distribuées, métriques, observabilité des modèles et des agents, plateforme d'évaluation, registre d'audit, contrôle d'exploitation (versions, déploiements, suspension, retour arrière, retrait), coûts et capacité, incidents et anomalies.",
    corpus: `Registre d'audit : audit C01–C09 · évaluation : retex C02, C07–C08, ia C04 · incidents et anomalies : incident C01–C07 · métriques : les ${COMPTES.indicateurs} indicateurs de pilotage.`,
    manque: "Contrôle d'exploitation des agents (suspension, retour arrière, retrait) : porté par homologation C18, C20 et C21. Coûts et capacité : point 20. Traces techniques : niveau technique.", niveau: 'logique / technique' },
  { n: 11, couche: "Fondation données et infrastructure", contenu: "Plateforme de données, flux et messagerie, orchestration de conteneurs, chaîne de déploiement sécurisée, résilience et reprise, opérations en environnement isolé.",
    corpus: "Résilience et reprise : CS09.6 (continuite C05–C08 : sauvegarde, réplication souveraine, restaurabilité, exercice de reprise ; C16–C18 : restauration ordonnée et conformité) · environnement isolé : point 13 (support physique contrôlé) et offline C01–C10 (bord de réseau).",
    manque: "Le reste relève de l'architecture technique : hors périmètre.", niveau: 'technique' },
];

// ---------------------------------------------------------------------------
// 5. POINTS D'ARCHITECTURE 16 À 20 (ajoutés au registre de l'étape 1, v1.3)
// ---------------------------------------------------------------------------
const POINTS_NEW = require('../content.js').POINTS.filter(pt => pt.origine === 'agentique');

// ---------------------------------------------------------------------------
// 6. TRAME DE PRÉSENTATION MINISTÉRIELLE — sept diapositives
// ---------------------------------------------------------------------------
const SLIDES = [
  ['1', "Pourquoi une plateforme souveraine", "Information dispersée, délais de consolidation, dépendance aux personnes, historique inexploitable, coordination lente, traçabilité incomplète.", "Niveau 0 des échelles de maturité : fiches, rubrique .11."],
  ['2', "Un état-major numérique sous contrôle du commandement", "Chaque demande devient une mission gouvernée ; des équipes spécialisées plutôt qu'un assistant unique ; l'autorité reste humaine.", "Vue de synthèse : section 2 de ce document."],
  ['3', "Les dix équipes et ce dont elles répondent", "Une équipe responsable identifiable par capacité souveraine ; ce que chacune fait et ne fait pas.", "Tableau 3 : colonnes dénomination, capacité, périmètre (sans les noms d'agents)."],
  ['4', "Une mission type, de l'intention à l'effet", "Suivre une mission de bout en bout avec ses validations.", "Un flux de capacité (CS05 détection ou CS07 décision). Le « Mission Execution Flow » n'existe pas dans le corpus : à produire une fois l'orchestration décrite (point 17)."],
  ['5', "Contrôle humain et souveraineté", "Qui valide quoi ; décisions exclusivement humaines ; suspension immédiate ; traçabilité.", "Étapes vertes des dix flux ; garanties des fiches (rubrique .3) ; niveaux d'autonomie à définir (points 17 et 18)."],
  ['6', "Une plateforme commune, remplaçable brique par brique", "Standards ouverts, infrastructure souveraine, aucun silo : sans vocabulaire technique à ce niveau.", "Bande « plateforme commune » de la vue de synthèse ; tableau 4 pour les architectes."],
  ['7', "Ce que l'État acquiert", "Vitesse, qualité, anticipation, continuité, souveraineté, apprentissage institutionnel.", "Effets de niveau 1 (Capability Map) et rubrique .2 des fiches."],
];

module.exports = { ACONF, SYNTHESE, TEAMS, PLATFORM, POINTS_NEW, SLIDES };
