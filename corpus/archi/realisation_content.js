'use strict';
/**
 * SENTINEL DEFENSE — Profils et outils de réalisation des logigrammes.
 *
 * Source du document « Profils et outils de réalisation » (build_realisation_docx.js). Comme le modèle
 * agentique, c'est une OPTION DE RÉALISATION : elle dit qui intervient sur l'implémentation de chaque
 * logigramme et avec quels outils candidats, sans rien fixer. Elle reste hors du graphe : les couches
 * Technology et LogicalService sont déclarées vides et se construisent au ministère.
 *
 *   PROFILS : catalogue des profils, rangés dans les sept familles du dossier de projet.
 *   OUTILS  : catalogue des besoins techniques ; pour chacun, des outils open source nommés, « ou équivalent »,
 *             rangés dans les onze couches de la plateforme (PlatformLayer).
 *   LOGIGRAMMES : pour chacun des 25 logigrammes (realisation/*.js), les profils et leur rôle, les outils et
 *             leur usage, chaque ligne rattachée aux services habilitants (Cnn) qu'elle réalise.
 *
 * Règles vérifiées par build_realisation_docx.js : 25 logigrammes, chaque profil et chaque outil cité existe,
 * chaque service cité existe, chaque service est couvert par au moins un profil et un outil, règles d'écriture.
 * Aucun effectif, aucun montant, aucune durée : ils relèvent de la Phase 0 et de la proposition commerciale.
 */

const FAMILLES = [
  'Direction et architecture',
  'IA, RAG et agents',
  'Données, connaissance, analytique',
  'Plateforme logicielle',
  'Cyber, infrastructure, réseau',
  'Métier, UX, pilotage, changement',
  'Expertise ponctuelle',
  'Côté institution',
];

const PROFILS = {
  // Direction et architecture
  'resp-programme': { transverse: true, famille: 'Direction et architecture', intitule: 'Responsable de programme', role: 'Tient la cohérence d\'ensemble, arbitre les priorités entre logigrammes, présente les choix à l\'institution et garantit que chaque équipe construit la même plateforme.' },
  'arch-entreprise': { transverse: true, famille: 'Direction et architecture', intitule: 'Architecte d\'entreprise', role: 'Garde la carte des capacités et les logigrammes de référence ; vérifie que chaque réalisation respecte les passages entre logigrammes et les points d\'architecture.' },
  'arch-ia': { famille: 'Direction et architecture', intitule: 'Architecte IA', role: 'Choisit les modèles et leur mode de déploiement local, fixe les règles d\'usage de l\'IA par mission et la place du contrôle humain dans chaque chaîne.' },
  'arch-donnees': { famille: 'Direction et architecture', intitule: 'Architecte données', role: 'Conçoit les modèles de données, les référentiels et la provenance ; décide où chaque donnée est stockée, répliquée et conservée.' },
  'arch-securite': { famille: 'Direction et architecture', intitule: 'Architecte sécurité', role: 'Conçoit la sécurité de bout en bout : identités, classification, cloisonnement, chiffrement, journalisation ; prépare le dossier d\'homologation.' },
  // IA, RAG et agents
  'ing-ia': { famille: 'IA, RAG et agents', intitule: 'Ingénieur IA', role: 'Adapte et déploie les modèles locaux (langage, plongements, classification), règle leurs paramètres et mesure leurs performances sur les données de l\'institution.' },
  'ing-rag': { famille: 'IA, RAG et agents', intitule: 'Ingénieur RAG et agents', role: 'Construit la recherche augmentée et les assistants : découpage et indexation des documents, citation des sources, outils mis à disposition des agents, garde-fous.' },
  'ing-document': { famille: 'IA, RAG et agents', intitule: 'Ingénieur OCR et traitement du document', role: 'Met au point la lecture des documents numérisés, manuscrits, photographies et enregistrements audio ; prépare les jeux d\'annotation et suit les taux d\'erreur.' },
  'eval-ia': { famille: 'IA, RAG et agents', intitule: 'Évaluateur IA', role: 'Construit les jeux de test, mesure la qualité des sorties de l\'IA (exactitude, citations, biais, dérive) et produit les éléments de preuve pour l\'homologation.' },
  // Données, connaissance, analytique
  'ing-donnees': { famille: 'Données, connaissance, analytique', intitule: 'Ingénieur données', role: 'Construit les chaînes d\'ingestion, les connecteurs vers les sources existantes, les contrôles de qualité et les transformations de données.' },
  'ing-connaissance': { famille: 'Données, connaissance, analytique', intitule: 'Ingénieur de la connaissance', role: 'Modélise l\'ontologie, les taxonomies défense et le graphe des entités et des relations ; tient les référentiels à jour avec les experts métier.' },
  'geomaticien': { famille: 'Données, connaissance, analytique', intitule: 'Géomaticien', role: 'Constitue les fonds cartographiques et l\'imagerie, géocode les informations, construit les couches et les analyses spatiales, y compris pour l\'usage hors ligne.' },
  'analyste-donnees': { famille: 'Données, connaissance, analytique', intitule: 'Analyste de données', role: 'Conçoit les indicateurs, les tableaux de bord, les méthodes de détection de tendances et d\'anomalies, et leur explication.' },
  'archiviste': { famille: 'Données, connaissance, analytique', intitule: 'Archiviste et gestionnaire de l\'information', role: 'Définit le plan de classement, les règles de versionnement, de conservation et de sort final, et la valeur probante des documents conservés.' },
  // Plateforme logicielle
  'dev-backend': { famille: 'Plateforme logicielle', intitule: 'Développeur back-end', role: 'Réalise les services et les interfaces de programmation : règles métier, accès aux données, intégration des moteurs de recherche, d\'IA et de processus.' },
  'dev-frontend': { famille: 'Plateforme logicielle', intitule: 'Développeur front-end et mobile', role: 'Réalise les écrans web et mobiles, y compris le fonctionnement hors ligne, la cartographie interactive et l\'accessibilité.' },
  'integrateur-processus': { famille: 'Plateforme logicielle', intitule: 'Intégrateur de processus', role: 'Traduit le logigramme en processus exécutable : étapes, décisions, tâches humaines, délais, relances, escalades et reprises.' },
  'ing-qualite': { famille: 'Plateforme logicielle', intitule: 'Ingénieur qualité et tests', role: 'Écrit les scénarios de test tirés du logigramme, automatise les tests de bout en bout et vérifie chaque branche de décision.' },
  // Cyber, infrastructure, réseau
  'ing-securite': { famille: 'Cyber, infrastructure, réseau', intitule: 'Ingénieur sécurité', role: 'Met en œuvre la gestion des identités, les politiques d\'accès, la classification, le chiffrement, les certificats et les secrets.' },
  'analyste-soc': { famille: 'Cyber, infrastructure, réseau', intitule: 'Analyste SOC et réponse à incident', role: 'Supervise les journaux de sécurité, qualifie les événements, conduit la réponse aux incidents et la préservation des preuves.' },
  'ing-infra': { famille: 'Cyber, infrastructure, réseau', intitule: 'Ingénieur infrastructure et DevSecOps', role: 'Monte les environnements, l\'orchestration de conteneurs et la chaîne de déploiement sécurisée, y compris en environnement isolé.' },
  'ing-reseau': { famille: 'Cyber, infrastructure, réseau', intitule: 'Ingénieur réseau et télécommunications', role: 'Conçoit les liaisons entre sites, le fonctionnement en réseau dégradé ou intermittent et la synchronisation des postes isolés.' },
  'ing-exploitation': { famille: 'Cyber, infrastructure, réseau', intitule: 'Ingénieur exploitation et continuité', role: 'Assure la supervision, les sauvegardes, la réplication, les exercices de reprise et l\'administration des bases de données.' },
  // Métier, UX, pilotage, changement
  'analyste-metier': { famille: 'Métier, UX, pilotage, changement', intitule: 'Analyste métier', role: 'Confronte le logigramme à la pratique réelle, rédige les règles de gestion et les critères d\'acceptation, et tient le lien avec les référents métier.' },
  'concepteur-ux': { famille: 'Métier, UX, pilotage, changement', intitule: 'Concepteur UX', role: 'Conçoit les parcours et les écrans avec les utilisateurs, en tenant compte du terrain : connexion faible, terminal mobile, travail sous contrainte.' },
  'chef-projet': { transverse: true, famille: 'Métier, UX, pilotage, changement', intitule: 'Chef de projet', role: 'Planifie la réalisation, coordonne les équipes, suit l\'avancement, les risques et les jalons.' },
  'resp-changement': { famille: 'Métier, UX, pilotage, changement', intitule: 'Responsable conduite du changement et formation', role: 'Prépare l\'adoption : formation des utilisateurs, guides, accompagnement des premières unités, recueil des retours.' },
  // Expertise ponctuelle
  'juriste': { famille: 'Expertise ponctuelle', intitule: 'Juriste', role: 'Vérifie la conformité aux textes applicables : protection des données personnelles, archives, secret de la défense, conservation des preuves.' },
  'expert-homologation': { famille: 'Expertise ponctuelle', intitule: 'Expert homologation et évaluation de sécurité', role: 'Accompagne l\'analyse de risques, les audits et tests d\'intrusion, et la constitution du dossier soumis à l\'autorité d\'homologation.' },
  'expert-crypto': { famille: 'Expertise ponctuelle', intitule: 'Expert cryptographie', role: 'Valide les mécanismes de chiffrement, de signature et de gestion des clés, et leur conformité aux exigences de l\'institution.' },
  'expert-analyse': { famille: 'Expertise ponctuelle', intitule: 'Expert des méthodes d\'analyse du renseignement', role: 'Apporte les méthodes d\'analyse (hypothèses concurrentes, cotation des sources, indicateurs d\'alerte) et vérifie que l\'outil les sert.' },
  'expert-langues': { famille: 'Expertise ponctuelle', intitule: 'Linguiste', role: 'Constitue les lexiques et les jeux d\'annotation dans les langues et parlers en usage, et évalue la transcription et la traduction.' },
  // Côté institution : ce ne sont pas des recrutements du programme, ce sont les interlocuteurs sans lesquels on ne réalise rien
  'referent-metier': { famille: 'Côté institution', intitule: 'Référent métier de l\'institution', role: 'Décrit la pratique réelle, valide les règles de gestion et recette chaque étape ; il est l\'utilisateur qui dit si le logigramme réalisé sert.' },
  'autorite-securite': { famille: 'Côté institution', intitule: 'Autorité de sécurité de l\'institution', role: 'Fixe les règles de classification, d\'habilitation et de diffusion, et prononce l\'homologation.' },
};

const COUCHES = {
  1: 'Consommateurs de la plateforme',
  2: 'Passerelle d\'accès et d\'exécution des agents',
  3: 'Connaissance, recherche et contexte',
  4: 'Mémoire multi-niveaux',
  5: 'Plateforme de modèles souveraine',
  6: 'Outils, connecteurs et protocole d\'outils',
  7: 'Communication entre agents et événements',
  8: 'Logigrammes durables et orchestration',
  9: 'Sécurité, politiques et confiance',
  10: 'Observabilité, évaluation et exploitation des agents',
  11: 'Fondation données et infrastructure',
};

const OUTILS = {
  // 1 Consommateurs
  'interface-web': { couche: 1, besoin: 'Interfaces web des postes de travail', candidats: ['React', 'Vue.js'] },
  'saisie-terrain': { couche: 1, besoin: 'Formulaires de saisie terrain, y compris hors ligne', candidats: ['ODK Collect', 'KoboToolbox', 'application web progressive'] },
  'cartographie-web': { couche: 1, besoin: 'Cartographie interactive à l\'écran', candidats: ['MapLibre GL JS', 'OpenLayers'] },
  'tableaux-bord': { couche: 1, besoin: 'Tableaux de bord et indicateurs', candidats: ['Apache Superset', 'Grafana'] },
  // 2 Passerelle
  'passerelle-api': { transverse: true, couche: 2, besoin: 'Passerelle d\'accès aux services et aux agents (authentification, quotas, journalisation des appels)', candidats: ['Apache APISIX', 'Kong Gateway (édition libre)'] },
  // 3 Connaissance, recherche, contexte
  'recherche-texte': { couche: 3, besoin: 'Recherche plein texte et filtres', candidats: ['OpenSearch', 'Apache Solr'] },
  'index-vectoriel': { couche: 3, besoin: 'Index vectoriel pour la recherche sémantique', candidats: ['pgvector', 'Qdrant'] },
  'graphe-connaissance': { couche: 3, besoin: 'Graphe des entités et des relations', candidats: ['Apache AGE (sur PostgreSQL)', 'Neo4j Community'] },
  'ontologie': { couche: 3, besoin: 'Édition de l\'ontologie, des taxonomies et des référentiels', candidats: ['Protégé', 'VocBench'] },
  'extraction-entites': { couche: 3, besoin: 'Extraction d\'entités, de dates et de lieux dans les textes en français', candidats: ['spaCy (modèles français)', 'GLiNER'] },
  'resolution-entites': { couche: 3, besoin: 'Rapprochement et dédoublonnage des entités', candidats: ['Splink', 'Zingg'] },
  'qualite-donnees': { couche: 3, besoin: 'Contrôles de qualité et de complétude des données', candidats: ['Great Expectations', 'Soda Core'] },
  'sig': { couche: 3, besoin: 'Données géographiques, géocodage et analyses spatiales', candidats: ['PostGIS', 'QGIS', 'GDAL', 'Nominatim'] },
  'serveur-carto': { couche: 3, besoin: 'Diffusion des couches cartographiques, y compris en cache hors ligne', candidats: ['GeoServer', 'MapProxy'] },
  'imagerie': { couche: 3, besoin: 'Traitement d\'imagerie satellitaire et aérienne', candidats: ['Orfeo ToolBox', 'GDAL'] },
  'analyse-temporelle': { couche: 3, besoin: 'Séries temporelles, tendances et détection d\'anomalies', candidats: ['TimescaleDB', 'scikit-learn', 'PyOD'] },
  'cadre-rag': { couche: 3, besoin: 'Chaîne de recherche augmentée avec citation des sources', candidats: ['LlamaIndex', 'Haystack'] },
  // 4 Mémoire
  'base-relationnelle': { transverse: true, couche: 4, besoin: 'Base de données centrale, répliquée', candidats: ['PostgreSQL (réplication avec Patroni)'] },
  'stockage-objet': { couche: 4, besoin: 'Stockage des fichiers sources (documents, images, audio)', candidats: ['MinIO', 'Ceph'] },
  'ged': { couche: 4, besoin: 'Gestion électronique des documents : plan de classement, versions, conservation', candidats: ['Alfresco Community', 'Nuxeo'] },
  // 5 Modèles
  'modele-langage': { couche: 5, besoin: 'Modèle de langage exécuté en local', candidats: ['modèles à poids ouverts de la famille Mistral', 'Qwen'] },
  'serveur-inference': { couche: 5, besoin: 'Serveur d\'inférence local pour les modèles', candidats: ['vLLM', 'llama.cpp'] },
  'plongements': { couche: 5, besoin: 'Plongements et reclassement multilingues, dont le français', candidats: ['BGE-M3', 'multilingual-E5', 'bge-reranker'] },
  'ocr': { couche: 5, besoin: 'Reconnaissance de texte imprimé et manuscrit', candidats: ['Tesseract', 'PaddleOCR', 'docTR', 'Kraken'] },
  'transcription': { couche: 5, besoin: 'Transcription de l\'audio', candidats: ['Whisper (exécuté en local)', 'whisper.cpp'] },
  'annotation': { couche: 5, besoin: 'Annotation des documents pour entraîner et évaluer les modèles', candidats: ['Label Studio', 'eScriptorium'] },
  // 6 Outils, connecteurs
  'connecteurs': { couche: 6, besoin: 'Connecteurs et chaînes d\'ingestion vers les systèmes existants', candidats: ['Apache NiFi', 'Apache Airflow'] },
  'edition-collaborative': { couche: 6, besoin: 'Rédaction et relecture collaboratives des documents', candidats: ['Collabora Online', 'ONLYOFFICE Docs'] },
  'generation-documents': { couche: 6, besoin: 'Mise en forme des produits selon les modèles officiels (Word, PDF)', candidats: ['Pandoc', 'LibreOffice en mode serveur', 'docx (bibliothèque)'] },
  'gestion-logistique': { couche: 6, besoin: 'Gestion des moyens, des stocks et de la maintenance', candidats: ['Odoo Community', 'OpenBoxes'] },
  'gestion-terminaux': { couche: 6, besoin: 'Gestion et effacement à distance des terminaux mobiles', candidats: ['Headwind MDM', 'Flyve MDM'] },
  'formation': { couche: 6, besoin: 'Formation et diffusion des enseignements', candidats: ['Moodle', 'BookStack'] },
  // 7 Communication et événements
  'bus-evenements': { couche: 7, besoin: 'Bus d\'événements et messagerie entre services', candidats: ['Apache Kafka', 'NATS'] },
  'correlation': { couche: 7, besoin: 'Corrélation d\'événements et règles de détection', candidats: ['Apache Flink', 'Drools'] },
  'messagerie-securisee': { couche: 7, besoin: 'Messagerie et notifications chiffrées', candidats: ['Matrix (Synapse) avec Element'] },
  // 8 Logigrammes durables
  'moteur-processus': { couche: 8, besoin: 'Moteur de processus : étapes, décisions, tâches humaines, délais, escalades', candidats: ['Flowable', 'Temporal'] },
  'gestion-taches': { couche: 8, besoin: 'Suivi des actions, des responsables et des échéances', candidats: ['OpenProject', 'Redmine'] },
  // 9 Sécurité
  'identites': { transverse: true, couche: 9, besoin: 'Gestion des identités et authentification forte', candidats: ['Keycloak'] },
  'politiques': { couche: 9, besoin: 'Décision de politique d\'accès (rôle, attribut, classification)', candidats: ['Open Policy Agent'] },
  'secrets': { transverse: true, couche: 9, besoin: 'Coffre de secrets et de clés', candidats: ['OpenBao (branche libre de Vault)'] },
  'pki': { couche: 9, besoin: 'Infrastructure de certificats et signature', candidats: ['EJBCA Community', 'step-ca'] },
  'chiffrement-terminal': { couche: 9, besoin: 'Chiffrement des données sur les terminaux et les postes isolés', candidats: ['LUKS', 'SQLCipher'] },
  'expurgation': { couche: 9, besoin: 'Détection et masquage des données sensibles', candidats: ['Microsoft Presidio'] },
  'garde-fous-ia': { couche: 9, besoin: 'Garde-fous des entrées et sorties de l\'IA', candidats: ['NeMo Guardrails', 'Guardrails AI'] },
  // 10 Observabilité, évaluation
  'supervision': { transverse: true, couche: 10, besoin: 'Métriques, journaux et traces', candidats: ['Prometheus', 'Grafana Loki', 'OpenTelemetry'] },
  'traces-ia': { couche: 10, besoin: 'Traçabilité des appels aux modèles et aux agents', candidats: ['Langfuse', 'Arize Phoenix'] },
  'evaluation-ia': { couche: 10, besoin: 'Évaluation des modèles et de la recherche augmentée', candidats: ['Ragas', 'lm-evaluation-harness'] },
  'journal-audit': { couche: 10, besoin: 'Journal d\'audit infalsifiable', candidats: ['immudb', 'journal signé dans PostgreSQL'] },
  'siem': { couche: 10, besoin: 'Collecte et corrélation des événements de sécurité', candidats: ['Wazuh', 'Suricata', 'Zeek'] },
  'gestion-incidents': { couche: 10, besoin: 'Gestion des dossiers d\'incident et des preuves', candidats: ['DFIR-IRIS'] },
  'renseignement-menace': { couche: 10, besoin: 'Partage des indicateurs de menace cyber', candidats: ['MISP', 'OpenCTI'] },
  // 11 Fondation
  'conteneurs': { transverse: true, couche: 11, besoin: 'Orchestration de conteneurs, au centre et sur site isolé', candidats: ['Kubernetes (RKE2)', 'K3s'] },
  'chaine-deploiement': { transverse: true, couche: 11, besoin: 'Chaîne de déploiement sécurisée : sources, construction, analyse, signature', candidats: ['GitLab CE', 'Argo CD', 'Harbor', 'Trivy', 'Sigstore cosign'] },
  'synchronisation': { couche: 11, besoin: 'Synchronisation différée des données entre terminal, poste isolé et centre', candidats: ['CouchDB avec PouchDB', 'Syncthing'] },
  'sauvegarde': { transverse: true, couche: 11, besoin: 'Sauvegarde, réplication et restauration', candidats: ['pgBackRest', 'Velero', 'restic'] },
};

const LOGIGRAMMES = Object.assign({},
  ...['a', 'b', 'c', 'd', 'e'].map(l => { try { return require(`./realisation/logigrammes_${l}.js`); } catch (e) { if (e.code === 'MODULE_NOT_FOUND' && e.message.includes(`logigrammes_${l}`)) return {}; throw e; } }));

// Composants communs : une même fonction revient dans plusieurs logigrammes ; elle se réalise une fois et sert
// partout (analyse des chevauchements du 17 octobre 2026, points 26 à 36). `etapes` au format « clé n »,
// vérifiées dans le graphe par build_realisation_docx.js ; `outils` : clés de OUTILS.
const COMPOSANTS = [
  { nom: "Accusé de réception et de prise en compte", fonction: "Preuve horodatée qu'un destinataire a reçu ce qui lui était adressé, et relance s'il ne l'accuse pas.",
    etapes: ['orientation 11', 'collecte 11', 'alertes 13', 'diffusion 11', 'execution 8'], outils: ['moteur-processus', 'messagerie-securisee', 'journal-audit'] },
  { nom: "Suivi des délais, relance et escalade", fonction: "Échéance attachée à chaque tâche, relance automatique, escalade hiérarchique tracée quand le délai est dépassé.",
    etapes: ['alertes 15', 'alertes 16', 'alertes 17B', 'execution 11', 'execution 13C', 'logistique 11', 'logistique 12', 'logistique 13B', 'validation 11B'], outils: ['moteur-processus', 'gestion-taches'] },
  { nom: "Ouverture et clôture officielles", fonction: "Acte qui ouvre ou clôt un dossier (alerte, incident, action), avec son auteur, son motif et son historique.",
    etapes: ['alertes 10A', 'alertes 18', 'incident 5A', 'incident 17', 'execution 16A'], outils: ['moteur-processus', 'journal-audit'] },
  { nom: "Dossier, décision bornée et datée, registre", fonction: "Même structure pour l'homologation d'un agent et l'habilitation d'une personne : dossier instruit, décision d'une autorité, durée, réserves, inscription au registre, revue.",
    etapes: ['homologation 4', 'homologation 9', 'homologation 11', 'habilitations 5', 'habilitations 8', 'habilitations 12'], outils: ['moteur-processus', 'base-relationnelle'] },
  { nom: "Décision d'accès", fonction: "Une seule décision, rendue par le contrôle des accès, pour toute consultation, diffusion ou demande à l'IA (point 28).",
    etapes: ['acces 8', 'diffusion 7', 'ia 2'], outils: ['politiques', 'identites'] },
  { nom: "Retrait des accès", fonction: "Un seul mécanisme de retrait (droits, sessions, copies hors ligne), qu'il soit ordonné par le cycle des habilitations, par la diffusion ou en urgence par un incident (point 32).",
    etapes: ['habilitations 17', 'diffusion 15B', 'incident 7'], outils: ['identites', 'politiques', 'gestion-terminaux'] },
  { nom: "Recherche dans le fonds", fonction: "Un seul service de recherche dans la mémoire nationale, pour confronter un besoin au fonds comme pour comprendre une situation (point 34).",
    etapes: ['memoire 11', 'orientation 5', 'orientation 8B', 'recherche 4'], outils: ['recherche-texte', 'index-vectoriel'] },
  { nom: "Travail hors ligne et synchronisation", fonction: "Conservation locale chiffrée et synchronisation différée, pour la collecte comme pour toute mission sans réseau (point 27).",
    etapes: ['offline 7B', 'offline 9', 'collecte 8B', 'collecte 9', 'continuite 12C'], outils: ['synchronisation', 'chiffrement-terminal'] },
  { nom: "Journalisation", fonction: "Chaque logigramme écrit ses décisions dans le même journal d'audit, qui ne se modifie pas.",
    etapes: ['qualification 11', 'acces 10', 'audit 5', 'audit 8'], outils: ['journal-audit'] },
  { nom: "Échelles d'urgence, de gravité et de confiance", fonction: "Un même référentiel de niveaux et de critères pour l'information, les menaces, les alertes et les incidents ; la criticité d'une menace, établie par la détection, est reprise par l'alerte (point 26).",
    etapes: ['qualification 7', 'structuration 9', 'detection 10', 'alertes 6', 'incident 3'], outils: ['base-relationnelle'] },
  { nom: "Retour d'expérience local", fonction: "Les retours d'expérience propres à une alerte, un incident ou une reprise alimentent le logigramme retex par le même gabarit.",
    etapes: ['alertes 19', 'incident 18', 'continuite 19', 'retex 1'], outils: ['base-relationnelle', 'formation'] },
];

module.exports = { FAMILLES, PROFILS, COUCHES, OUTILS, LOGIGRAMMES, COMPOSANTS };
