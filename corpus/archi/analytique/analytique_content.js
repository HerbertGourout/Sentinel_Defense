'use strict';
/**
 * SENTINEL DEFENSE — Architecture analytique : chaîne de mesure et tableaux de bord.
 * Source analysée : proposition indépendante de 23 tableaux de bord en 7 familles, organisée sur la
 * chaîne « source → qualité : structuration → situation → détection → intelligence → décision →
 * exécution → RETEX ». Tout est rebasé sur CS01–CS10 ; les références Cnn sont celles des documents
 * de logigramme (exports --dump) ; les indicateurs de pilotage cités sont ceux des logigrammes (129).
 * Le document a été rédigé sur 22 logigrammes ; trois ont été ajoutés ensuite, tous rattachés au maillon
 * transverse MT — continuite (CS09.6, famille F5), homologation (CS09.5 et CS10.4, famille F6) et
 * habilitations (CS09.1, famille F5) — et portent six indicateurs chacun.
 */

const SYNTHESE = [
  ["L'architecture analytique décrit ", "comment la plateforme mesure et montre", " : ce qui se passe dans le monde, et comment la plateforme et l'institution performent. Elle est la spécification de la sous-capacité CS10.5 - mesurer la performance, les faux positifs et les récurrences : et la mise en forme des produits de situation de CS04, CS05 et CS06. Elle s'appuie sur ce que le corpus porte déjà : cent vingt-neuf indicateurs de pilotage rattachés à des étapes précises, et les services de situation, de cartographie et de supervision des logigrammes."],
  ["Deux natures de tableaux, à ne jamais confondre : les ", "tableaux de situation", " montrent le monde (carte de situation, chronologie, menaces, alertes ouvertes, exécution en cours) : ce sont des produits des capacités ; les ", "tableaux de pilotage", " montrent la plateforme et l'institution (délais, qualité, attente humaine, sécurité, valeur) : ce sont les indicateurs. On ne pilote pas la plateforme avec une carte, et on ne comprend pas une situation avec un taux de rejet."],
  ["La chaîne de mesure proposée (ce qui est arrivé, ce que nous savons, ce qui change, ce qui semble anormal, ce que cela signifie, quelles options, quelle décision, quel effet réel) est la chaîne des capacités CS01 à CS10 lue comme une suite de mesures. L'architecture analytique n'a donc rien à inventer pour la structure ; elle ajoute ", "six indicateurs de bout en bout", " que les indicateurs par logigramme ne peuvent pas donner, retient ", "sept familles", " de tableaux par rôle plutôt que vingt-trois écrans, fixe un ", "ensemble de démarrage", " de six tableaux, et pose ", "quatre garde-fous", "dont un est une règle : aucun chiffre de valeur sans ligne de base mesurée."],
];

// ---------------------------------------------------------------------------
// Maillons de la chaîne de mesure (les capacités lues comme une suite de mesures)
// ---------------------------------------------------------------------------
const MAILLONS = [
  { id: 'M1', q: "Ce qui est arrivé", nom: "Source et collecte", cs: 'CS01', sub: "CS01.1–CS01.4, CS01.6, CS01.7" },
  { id: 'M2', q: "Ce que nous savons vraiment", nom: "Qualité de l'information", cs: 'CS01.5 · CS02.4', sub: "qualification ; confiance" },
  { id: 'M3', q: "Ce que nous avons compris et retenu", nom: "Structuration et mémoire", cs: 'CS02 · CS03', sub: "structuration, validation, memoire" },
  { id: 'M4', q: "Ce qui change", nom: "Situation opérationnelle", cs: 'CS04', sub: "recherche, geospatial" },
  { id: 'M5', q: "Ce qui semble anormal", nom: "Détection et alertes", cs: 'CS05', sub: "detection, alertes" },
  { id: 'M6', q: "Ce que cela signifie", nom: "Intelligence produite", cs: 'CS06', sub: "production, brq" },
  { id: 'M7', q: "Quelles options, quelle décision", nom: "Aide à la décision", cs: 'CS07', sub: "decision" },
  { id: 'M8', q: "Ce qui est fait", nom: "Exécution et moyens", cs: 'CS08', sub: "execution, logistique" },
  { id: 'M9', q: "Quel effet réel, quel enseignement", nom: "Retour d'expérience", cs: 'CS10', sub: "retex" },
  { id: 'MT', q: "Sous quelle confiance", nom: "Gouvernance et sécurité : transverse", cs: 'CS09', sub: "acces, diffusion, audit, incident, ia, continuite, homologation, habilitations" },
];
const WF_MAILLON = {
  orientation: 'M1', collecte: 'M1', offline: 'M1', qualification: 'M2',
  structuration: 'M3', validation: 'M3', memoire: 'M3', recherche: 'M4', geospatial: 'M4',
  detection: 'M5', alertes: 'M5', production: 'M6', brq: 'M6', decision: 'M7',
  execution: 'M8', logistique: 'M8', retex: 'M9',
  acces: 'MT', diffusion: 'MT', audit: 'MT', incident: 'MT', ia: 'MT', continuite: 'MT', homologation: 'MT', habilitations: 'MT',
};

// ---------------------------------------------------------------------------
// Sept familles de tableaux de bord (par rôle) — les mêmes données, des vues adaptées
// ---------------------------------------------------------------------------
const FAMILLES = [
  { id: 'F1', nom: "Situation opérationnelle", orig: 'Operational Intelligence', roles: "Commandement, cellules opérationnelles, permanence", pal: 'core',
    maillons: "M1, M4, M5 : vue du commandement", produits: "Carte de situation et vues par habilitation (geospatial C10, C16, C17, C19) · situation consolidée (recherche C12) · supervision consolidée des alertes (alertes C15) · situation mise à jour par l'exécution (execution C21) · tableau de couverture du plan de recherche (orientation C14)",
    manques: "Sources silencieuses (indicateur de bout en bout 5)." },
  { id: 'F2', nom: "Analyse et menaces", orig: 'Analyst & Threat Intelligence', roles: "Analystes, experts, cellule de veille", pal: 'core',
    maillons: "M4, M5, M6", produits: "Chronologies (recherche C08) · relations et contradictions (recherche C09) · densité, corridors, spatio-temporel, zones sensibles (geospatial C11–C14) · anomalies, corrélation multi-source, hypothèses, criticité explicable (detection C07–C10) · dossier d'alerte, gravité, confiance (alertes C02–C05) · cohérence et qualité des produits (production C09, brq C09)",
    manques: "Prévision contre réalité (indicateur 3) ; méthodes statistiques : niveau technique, à garder simples et explicables." },
  { id: 'F3', nom: "Mission et exécution", orig: 'Mission & Execution', roles: "Commandement, responsables de mission, cellule logistique", pal: 'core',
    maillons: "M7, M8", produits: "Dossier d'aide à la décision et scénarios (decision C02–C04) · supervision continue de l'exécution, écarts, escalades (execution C11–C15) · suivi consolidé des actions logistiques, parc, pilotage national de la disponibilité (logistique C14, C19, C21)",
    manques: "Effet attendu contre effet observé (indicateur 4) ; délai événement → décision (indicateur 1) ; effectifs : hors corpus (systèmes RH, point 10)." },
  { id: 'F4', nom: "Données et connaissance", orig: 'Data & Knowledge', roles: "Gestionnaires de données, opérateurs, gestionnaire de la mémoire", pal: 'habil',
    maillons: "M1, M2, M3", produits: "Journalisation de la qualification (qualification C13) · confiance et cohérence (structuration C07–C08) · traçabilité de la source à la donnée (structuration C13) · sources et preuves, versions (memoire C05, C08)",
    manques: "Taux de ressaisie (indicateur 6) ; notation des sources et des unités : à gouverner (point 21)." },
  { id: 'F5', nom: "Sécurité et audit", orig: 'Security & Audit', roles: "Autorité de sécurité, auditeurs, cellule de sécurité", pal: 'gov',
    maillons: "MT : transverse", produits: "Audit permanent et surveillance des accès (acces C08–C09) · supervision et contrôle continu de la diffusion (diffusion C14–C15) · exploration et restitution d'audit (audit C08–C09) · guichet, gravité et périmètre exposé des incidents (incident C01, C03, C10)",
    manques: "Prévention des fuites (point 19). Agents suspendus et outils retirés : portés par homologation C13, C18 et C21." },
  { id: 'F6', nom: "Exploitation des agents et des modèles", orig: 'AgentOps / ModelOps', roles: "Équipe IA et plateforme, responsable IA (point 18)", pal: 'learn',
    maillons: "plateforme : hors chaîne métier", produits: "Contrôle qualité et explicabilité de l'IA (ia C04–C05) · apprentissage contrôlé (ia C07) · amélioration des assistants (retex C08) · registre des agents et des outils (homologation C13) · observation en service réel (homologation C15) · suspension et retour arrière (homologation C18) · réévaluation périodique (homologation C19)",
    manques: "Coûts, temps de calcul, appels d'outils et délégations entre agents : point 20, couche d'observabilité de la plateforme. La réussite des tâches, les corrections humaines et les comportements anormaux sont portés par homologation C15." },
  { id: 'F7', nom: "Valeur ministérielle", orig: 'Executive Value', roles: "Ministère, direction", pal: 'effect',
    maillons: "toute la chaîne : effets", produits: "Effets de niveau 1 de la Capability Map · échelles de maturité (fiches, rubrique .11) · capitalisation et apprentissage national (retex C01, C10)",
    manques: "Les six indicateurs de bout en bout ; toute valeur affichée suppose une ligne de base mesurée (règle 1, point 22)." },
];
const WF_FAMILLE = {
  orientation: 'F1', alertes: 'F1',
  recherche: 'F2', geospatial: 'F2', detection: 'F2', production: 'F2', brq: 'F2',
  decision: 'F3', execution: 'F3', logistique: 'F3',
  collecte: 'F4', qualification: 'F4', offline: 'F4', structuration: 'F4', validation: 'F4', memoire: 'F4',
  acces: 'F5', diffusion: 'F5', audit: 'F5', incident: 'F5', continuite: 'F5', habilitations: 'F5',
  ia: 'F6', homologation: 'F6',
  retex: 'F7',
};

// ---------------------------------------------------------------------------
// Les 23 tableaux proposés, rebasés
// statut : 'produit' (existe comme produit d'un logigramme), 'indicateurs' (les indicateurs existent),
//          'partiel', 'à créer', 'plateforme' (hors chaîne métier)
// ---------------------------------------------------------------------------
const DASHBOARDS = [
  { n: 1, nom: "Flux entrants et couverture des sources", fam: 'F4', m: 'M1', corpus: "collecte C01–C03, C10–C12 · orientation C14 (couverture du plan) · detection C04 (fraîcheur) · indicateurs collecte (délai production → réception, accusés obtenus) et orientation (délai besoin → restitution, couverture par le fonds)", statut: 'indicateurs', note: "Sources silencieuses : indicateur 5. La chaîne qui va de l'événement à la validation (observation, rapport, réception) est l'indicateur 1 sur son premier tronçon." },
  { n: 2, nom: "Qualité de l'information", fam: 'F4', m: 'M2', corpus: "qualification C01–C05, C13 · structuration C07–C08 · indicateurs qualification (informations exploitables, doublons, quarantaine) et structuration (confiance moyenne, incohérences, erreur résiduelle)", statut: 'indicateurs', note: "« Score de fiabilité par source » : point 21 (gouvernance)." },
  { n: 3, nom: "Structuration et connaissance", fam: 'F4', m: 'M3', corpus: "structuration C04–C06, C12 · memoire C03–C08 · indicateurs structuration (prévalidation automatique, charge de correction) et memoire (objets rattachés à leurs preuves, entités liées)", statut: 'indicateurs', note: "Le taux de conversion des documents en entités, événements, relations puis connaissance validée se lit dans validation C15–C16 et memoire C11." },
  { n: 4, nom: "Situation opérationnelle (image commune)", fam: 'F1', m: 'M4', corpus: "recherche C12 (situation consolidée) · geospatial C10, C16, C17, C19 (carte dynamique, carte de situation, vues par habilitation, vision commune) · alertes C15 · execution C21 · indicateurs recherche et geospatial (temps de réponse, fraîcheur de la carte)", statut: 'produit', note: "Comparaison avec la période précédente : geospatial C13 (spatio-temporel), detection C05." },
  { n: 5, nom: "Menaces et anomalies", fam: 'F2', m: 'M5', corpus: "detection C07–C12 (anomalies, corrélation, hypothèses, criticité explicable, validation humaine) · alertes C02–C06 · indicateurs detection et alertes (délai signal → menace qualifiée, anomalies confirmées, faux positifs, délai de clôture)", statut: 'produit', note: "« Probabilité 72 % » : garde-fou 2 : criticité explicable, pas de probabilité non calibrée. Faux négatifs connus : à établir par le RETEX (retex C02)." },
  { n: 6, nom: "Production d'intelligence", fam: 'F2', m: 'M6', corpus: "production C01–C12 · brq C01–C13 · indicateurs production et brq (délai, publiés dans les délais, faits sourcés, corrections en relecture, charge de relecture, incohérences)", statut: 'indicateurs', note: "« Avant / avec SENTINEL » : règle 1 : ligne de base d'abord." },
  { n: 7, nom: "Aide à la décision : options comparées", fam: 'F3', m: 'M7', corpus: "decision C02–C04 (analyse multicritère, scénarios, dossier) · indicateurs decision (scénarios comparés, dossiers complets, délai situation → décision)", statut: 'produit', note: "Centré sur les options plutôt que sur les agents. « Effet attendu » chiffré : indicateur 4 et règle 1." },
  { n: 8, nom: "Suivi de décision", fam: 'F3', m: 'M8', corpus: "execution C01–C05 (de la décision au plan, aux responsabilités et aux délais), C09–C12 · indicateurs execution (délai décision → clôture, accusés de prise en compte, conformité et délais)", statut: 'indicateurs', note: "La chaîne qui mène de la décision à ses effets (actions, responsables, délais, résultats) est le logigramme d'exécution lui-même." },
  { n: 9, nom: "Exécution de mission", fam: 'F3', m: 'M8', corpus: "execution C11 (supervision continue), C12, C14–C15 (écarts, correctifs, escalade), C16 · logistique C14 · indicateurs execution (remontée d'avancement, escalade, reprise)", statut: 'produit', note: "Progression, retards, blocages, décisions en attente : tout existe ; le « temps restant » suppose des échéances saisies (execution C05)." },
  { n: 10, nom: "Géospatial", fam: 'F1', m: 'M4', corpus: "geospatial C10–C14 (cartographie dynamique, densité et points chauds, corridors, spatio-temporel, zones sensibles), C17 (vues par niveau et habilitation), C18 (diffusion traçable)", statut: 'produit', note: "Transverse à M4, M5, M8 : couches événements, alertes, unités, moyens (logistique C02–C03)." },
  { n: 11, nom: "Temporel", fam: 'F2', m: 'M5', corpus: "recherche C08 (chronologies) · detection C05 (évolutions temporelles), C02 (référence) · geospatial C13", statut: 'produit', note: "Moyennes, tendances, saisonnalité : méthodes du niveau technique ; garder des méthodes simples et explicables (cohérent avec detection C10)." },
  { n: 12, nom: "Corrélation", fam: 'F2', m: 'M5', corpus: "detection C08 (corrélation souveraine multi-source) · recherche C09 (relations et contradictions) · logistique C20 (récurrences)", statut: 'produit', note: "Garde-fou 4 : corrélation n'est pas causalité, rappel affiché." },
  { n: 13, nom: "Logistique", fam: 'F3', m: 'M8', corpus: "logistique C03–C04 (vision consolidée, disponibilité), C09–C10 (maintenance, approvisionnements), C19–C21 (parc, récurrences, pilotage national) · indicateurs logistique (disponibilité, ruptures, substitution, délais tenus, pannes récurrentes)", statut: 'indicateurs', note: "Autonomie, taux de consommation, prévision de rupture, MTBF/MTTR : supposent des données de consommation et de maintenance non décrites, à établir avec la cellule logistique." },
  { n: 14, nom: "Moyens : effectifs et équipements", fam: 'F3', m: 'M8', corpus: "logistique C02–C04, C21 (référentiel, vision consolidée, disponibilité, pilotage national)", statut: 'partiel', note: "Équipements : couverts. Effectifs disponibles et engagés : hors corpus (systèmes RH, point 10)." },
  { n: 15, nom: "Performance des sources", fam: 'F4', m: 'M1', corpus: "qualification C01 (provenance) · collecte C03 (auteur, unité, site d'origine) · indicateurs collecte et qualification", statut: 'partiel', note: "Volume, fraîcheur, complétude : dérivables. Fiabilité, contradictions, utilisation analytique par source : point 21, notation gouvernée, sans classement affiché." },
  { n: 16, nom: "Analytique des agents", fam: 'F6', m: 'plateforme', corpus: "homologation C13 (registre : version, propriétaire, statut), C15 (tâches réussies, corrections humaines, refus, comportements anormaux), C16–C18 (conformité d'emploi, extension, suspension), C19 (réévaluation) · indicateurs homologation (délai d'homologation, corrections humaines, suspensions, réévaluations)", statut: 'partiel', note: "Réussite des tâches, correction humaine, erreurs et comportements anormaux : couverts par le logigramme homologation. Coût, temps de calcul, appels d'outils et délégations entre agents : point 20, couche d'observabilité de la plateforme." },
  { n: 17, nom: "Modèles d'IA", fam: 'F6', m: 'plateforme', corpus: "ia C04–C05 (contrôle qualité, explicabilité) · indicateurs ia (résultats acceptés, corrigés, affirmations sans source, temps d'analyse humaine)", statut: 'partiel', note: "Qualité : couverte. Coût, latence, ressources, repli : point 20." },
  { n: 18, nom: "Attente humaine (validations en cours)", fam: 'transverse', m: 'tous', corpus: "Étapes humaines des 25 logigrammes : validation ét. 8A, 8B, 9, 11A, 11B, 12 · alertes ét. 3A, 8, 18 · decision ét. 6, 7, 8 · execution ét. 14 · diffusion ét. 8A, 8B · incident ét. 14, 17 · retex ét. 6 · geospatial ét. 13 · collecte ét. 5 · logistique ét. 9 · ia ét. 7 · structuration ét. 11B · continuite ét. 4, 8, 17A · indicateurs validation (délai d'attente en revue d'expert, recours à l'expertise), structuration (charge de correction humaine), brq (charge de relecture), ia (temps d'analyse humaine)", statut: 'partiel', note: "Indicateur 2 : temps plateforme contre temps d'attente humaine. Le tableau le plus stratégique pour l'organisation : il montre les ralentissements qui tiennent à l'institution plutôt qu'à la machine, et où l'attente est une garantie voulue." },
  { n: 19, nom: "Sécurité", fam: 'F5', m: 'MT', corpus: "acces C08–C09 (audit permanent, surveillance des accès) · diffusion C14–C17 (supervision, contrôle continu, révocation) · incident C01–C22 · habilitations C14 (registre des habilitations), C18 (retrait effectif), C19 (absence d'accès résiduel) · indicateurs acces, diffusion, incident, habilitations (refus, droits expirés non révoqués, anomalies d'accès, révocations, comptes sans titulaire, délais de confinement)", statut: 'indicateurs', note: "Prévention des fuites : point 19. Agents suspendus et outils retirés : homologation C13, C18, C21. Cycle de vie des habilitations : logigramme habilitations ; l'accès d'urgence (« break-glass ») reste à décrire, à instruire avec l'autorité de sécurité." },
  { n: 20, nom: "Audit : chaîne de responsabilité", fam: 'F5', m: 'MT', corpus: "audit C01–C09 (chaîne de responsabilité, traçabilité, contexte, journal, versionnement, contrôle des politiques, registre de preuves, exploration, restitution) · indicateurs audit", statut: 'produit', note: "La chaîne complète, de la mission à l'action (sources, agents, modèles, outils, analyse, validation, décision), exige les traces de la plateforme (couche 10) en plus du journal d'audit." },
  { n: 21, nom: "Retour d'expérience", fam: 'F7', m: 'M9', corpus: "retex C01–C04 (capitalisation, analyse comparative, causes, enseignements), C09–C10 · indicateurs retex (délai fin de mission → enseignements, missions avec RETEX, écart objectifs → résultats, améliorations déployées)", statut: 'indicateurs', note: "Hypothèses correctes ou incorrectes : indicateur 3." },
  { n: 22, nom: "Prévision contre réalité", fam: 'F7', m: 'M5 à M9, M7 à M9', corpus: "detection C10 (criticité) · alertes C04–C05 · decision C02, C04 · execution C20–C21 · retex C02 (analyse comparative)", statut: 'à créer', note: "Indicateurs 3 et 4. Alimente le réglage des règles de détection (incident C07, retex C07) et les précédents décisionnels." },
  { n: 23, nom: "Valeur ministérielle", fam: 'F7', m: 'toute la chaîne', corpus: "Effets de niveau 1 · échelles de maturité (fiches .11) · les six indicateurs de bout en bout · retex C10 (apprentissage national)", statut: 'à créer', note: "Règle 1 : aucun chiffre de valeur sans ligne de base mesurée. Un pourcentage de gain avancé sans mesure préalable reste une illustration et n'engage pas l'institution." },
];

// ---------------------------------------------------------------------------
// Six indicateurs de bout en bout — décision d'architecture (hors logigrammes, portés par CS10.5)
// ---------------------------------------------------------------------------
const BOUT_EN_BOUT = [
  { n: 1, nom: "Délai événement → décision", def: "Temps entre l'horodatage de l'événement observé et la décision officielle qui en découle, décomposé par maillon.", de: 'M1', a: 'M7',
    donnees: "collecte C03 (horodatage et origine) · qualification C13 (journal) · validation C19 (preuve d'officialisation) · decision C06 (traçabilité de la décision) · execution C01 (enregistrement de la décision)", famille: 'Délai', sens: 'down',
    pourquoi: "Chaque logigramme mesure son propre délai ; aucun ne dit combien de temps l'institution met, en tout, pour décider sur un fait. C'est le premier tronçon (de l'événement à la validation : observation, rapport, réception) qui révèle où le temps se perd." },
  { n: 2, nom: "Temps plateforme contre temps d'attente humaine", def: "Pour chaque mission, part du délai total passée en attente d'une validation, d'une correction ou d'un arbitrage humain, contre le temps de traitement par la plateforme.", de: 'M1', a: 'M8',
    donnees: "horodatage des tâches humaines : validation C09, C14 · alertes C06 · decision C05 · execution C16 · diffusion C09 · incident C17 · retex C05 · ia C06", famille: 'Charge', sens: 'interpréter',
    pourquoi: "Cet indicateur ne se réduit pas à tout prix : l'attente humaine est souvent la garantie voulue (CS07.5, CS02.5). Il montre où l'organisation (effectifs, astreintes, délégations) ralentit, et où la plateforme attend un humain qui n'est pas là." },
  { n: 3, nom: "Prévision contre réalité", def: "Écart entre la criticité et l'évolution annoncées d'une menace ou d'une alerte et ce qui a été observé ensuite.", de: 'M5', a: 'M9',
    donnees: "detection C10 (criticité explicable), C12 (réévaluation) · alertes C04–C05 (gravité, confiance), C19 (clôture) · incident C19 (contrôle d'efficacité) · retex C02 (analyse comparative)", famille: 'Qualité', sens: 'down',
    pourquoi: "Seul moyen de régler les règles de détection sur des faits (incident C07, retex C07) plutôt que sur des impressions ; c'est l'indicateur qui rend les faux négatifs visibles a posteriori." },
  { n: 4, nom: "Effet attendu contre effet observé d'une décision", def: "Écart entre l'effet annoncé dans le dossier d'aide à la décision et l'effet constaté dans le compte rendu d'exécution.", de: 'M7', a: 'M9',
    donnees: "decision C02 (analyse multicritère), C04 (dossier), C06 (traçabilité) · execution C20 (compte rendu), C21 (situation mise à jour) · retex C01–C02", famille: 'Décision', sens: 'down',
    pourquoi: "Ferme la boucle, ouverte par CS08.6, entre la décision et son effet réel ; alimente les précédents décisionnels (retex C04) et la valeur ministérielle sans chiffre inventé." },
  { n: 5, nom: "Sources silencieuses", def: "Capteurs, unités ou sources qui n'ont rien remonté sur la période où une remontée était attendue, rapportés au plan de recherche et au périmètre de veille.", de: 'M1', a: 'M5',
    donnees: "orientation C14 (tableau de couverture), C16 (mesure de la couverture) · collecte C03 (unité d'origine) · detection C01 (surveillance orientée par la mission), C04 (fraîcheur)", famille: 'Disponibilité', sens: 'down',
    pourquoi: "L'absence de signal est un signal ; aucun indicateur du corpus ne mesure ce qui n'arrive pas. Distingue une zone calme d'une zone aveugle." },
  { n: 6, nom: "Taux de ressaisie manuelle", def: "Part des informations saisies plus d'une fois par un humain entre la source et l'exploitation : papier ressaisi, formulaire recopié, donnée resynchronisée à la main.", de: 'M1', a: 'M3',
    donnees: "collecte C01 (acquisition multiformat) · offline C09 (mise à jour opérationnelle : suppression des ressaisies après coupure) · structuration C03 (lecture et transcription), C14 · validation C04 (correction guidée)", famille: 'Charge', sens: 'down',
    pourquoi: "C'est l'effet central de CS01 et CS02 (« la ressaisie disparaît ») : il mérite d'être mesuré directement, et c'est l'un des rares chiffres de valeur lisible par un ministre, à condition d'une ligne de base." },
];

// ---------------------------------------------------------------------------
// Ensemble de démarrage — six tableaux, chacun rattaché à une décision et à un rôle
// ---------------------------------------------------------------------------
const DEMARRAGE = [
  { nom: "Situation opérationnelle", tb: 4, fam: 'F1', decision: "Où porter l'attention et les moyens aujourd'hui", role: "Commandement, permanence", corpus: "Produit existant : geospatial C10, C16, C19 · recherche C12 · alertes C15" },
  { nom: "Alertes et menaces en cours", tb: 5, fam: 'F2', decision: "Confirmer, écarter, escalader, clôturer", role: "Analystes, officier de permanence", corpus: "alertes C02–C08, C15–C18 · detection C10–C12 · indicateurs alertes" },
  { nom: "Exécution des décisions", tb: 9, fam: 'F3', decision: "Relancer, corriger, escalader, réaffecter des moyens", role: "Responsables de mission, cellule logistique", corpus: "execution C11–C15 · logistique C14, C21 · indicateurs execution et logistique" },
  { nom: "Qualité des données entrantes", tb: 2, fam: 'F4', decision: "Retourner au producteur, former une unité, régler un contrôle", role: "Gestionnaires de données, chefs de cellule", corpus: "qualification C01–C05, C13 · structuration C07–C08 · indicateurs qualification et structuration" },
  { nom: "Attente humaine", tb: 18, fam: 'transverse', decision: "Renforcer une cellule, déléguer, ajuster un seuil de validation", role: "Chefs de cellule, direction", corpus: "étapes humaines des 25 logigrammes · indicateur de bout en bout 2" },
  { nom: "Sécurité et accès", tb: 19, fam: 'F5', decision: "Révoquer, confiner, enquêter", role: "Autorité de sécurité, cellule de sécurité", corpus: "acces C08–C09 · diffusion C14–C17 · incident C01–C10 · indicateurs acces, diffusion, incident" },
];

// ---------------------------------------------------------------------------
// Garde-fous
// ---------------------------------------------------------------------------
const GARDE_FOUS = [
  { n: 1, regle: "Aucun chiffre de valeur sans ligne de base mesurée.", detail: "Le tableau de valeur ministérielle et tout « avant / avec » se construisent sur une mesure de départ établie avec l'institution ; jusque-là, les gains restent des objectifs et non des résultats. Inscrit au registre : point 22.", pal: 'gov' },
  { n: 2, regle: "Une criticité explicable plutôt qu'une probabilité non calibrée.", detail: "Le corpus produit des hypothèses gérées (detection C09) et une criticité explicable (detection C10) ; afficher « probabilité 72 % » suppose des modèles calibrés que rien ne fonde. Les niveaux de gravité et de confiance des alertes (alertes C04–C05) restent des échelles normalisées et non des probabilités.", pal: 'gov' },
  { n: 3, regle: "La notation des sources et des unités est gouvernée et n'est pas affichée comme un classement.", detail: "Mesurer volume, fraîcheur et complétude par source est légitime ; noter la fiabilité d'une unité a des effets organisationnels et disciplinaires. Cela relève de CS09 et d'une validation institutionnelle (CS10.3) : point 21.", pal: 'gov' },
  { n: 4, regle: "Corrélation n'est pas causalité : l'interface le rappelle.", detail: "Les tableaux de corrélation (detection C08, recherche C09) montrent des relations possibles ; la lecture causale appartient à l'analyste (CS04.6, CS05.4) et se marque comme hypothèse.", pal: 'core' },
];

const POINTS_NEW = require('../content.js').POINTS.filter(pt => pt.origine === 'analytique');

module.exports = { SYNTHESE, MAILLONS, WF_MAILLON, FAMILLES, WF_FAMILLE, DASHBOARDS, BOUT_EN_BOUT, DEMARRAGE, GARDE_FOUS, POINTS_NEW };
