'use strict';
/**
 * SENTINEL DEFENSE — Flux de capacité (un document par capacité souveraine).
 *
 * Ce fichier contient la seule part dessinée à la main : l'ordre de lecture des sous-capacités,
 * les phases, les couleurs (contrôle humain, gouvernance), les points de décision, les boucles,
 * les nœuds d'entrée et d'effet, et le choix de 4 à 6 indicateurs structurants.
 *
 * Tout le reste — libellés des sous-capacités, logigrammes réalisateurs, étapes couvertes, services
 * habilitants avec leur référence Cnn, contrôles, dépendances, effets — est lu mécaniquement dans
 * content.js, map_services.js et les exports --dump des 25 logigrammes par build_capa_flows.js.
 *
 * Règles :
 *  - une décision est un aiguillage de parcours ; la décision humaine de fond (valider, arbitrer,
 *    décider) reste une sous-capacité verte, jamais un losange ;
 *  - une branche est soit `next` (rejoint la sous-capacité suivante), soit `loop` (retour pointillé
 *    vers une sous-capacité amont), soit terminale ;
 *  - une seule boucle « globale » par capacité au plus : plusieurs retours rendent ambigu le point de
 *    convergence des décisions.
 */

const TRANSVERSE = "Cadre transverse : CS09 gouverne et sécurise chaque sous-capacité (habilitations, classification, traçabilité, IA sous contrôle) ; CS10 apprend de ses indicateurs et de ses retours d'expérience";

module.exports = {
  CS01: {
    slug: 'Orienter_Acquerir_Proteger',
    entree: { titre: "Entrée : un besoin de renseignement est exprimé, ou une information apparaît sur le terrain",
      desc: "Le commandement exprime un besoin (orientation) ou une unité produit un compte rendu spontané (collecte)." },
    effet: { titre: "Effet souverain : l'information est entrée dans le circuit national, sans perte, sans ressaisie et sans rupture de traçabilité" },
    ordre: ['CS01.1', 'CS01.7', 'CS01.2', 'CS01.3', 'CS01.4', 'CS01.6', 'CS01.5'],
    classes: { 'CS01.5': 'governance' },
    zones: [
      { at: 'CS01.1', label: "Phase 1 · Orienter : du besoin exprimé aux ordres de recherche (CS01.1, CS01.7)" },
      { at: 'CS01.2', label: "Phase 2 · Acquérir sur le terrain, y compris sans réseau (CS01.2 à CS01.4)" },
      { at: 'CS01.6', label: "Phase 3 · Protéger, transmettre et qualifier à l'entrée (CS01.6, CS01.5)", palette: 'governance' },
    ],
    decisions: [{ after: 'CS01.5', question: "Information recevable à l'entrée ?", branches: [
      { label: 'À corriger', titre: "Retour au producteur pour correction", loop: { to: 'CS01.2', label: 'Nouvelle capture' } },
      { label: 'Suspecte ou non conforme', titre: "Quarantaine ou rejet motivé, journalisé", cls: 'governance' },
      { label: 'Acceptée', titre: "Information disponible pour traitement", next: true },
    ] }],
    endBand: TRANSVERSE,
    indicateurs: [['orientation', 'Délai besoin → restitution'], ['orientation', 'Taux de besoins satisfaits'], ['collecte', 'Délai production → réception'],
      ['offline', "Taux de pertes d'information en mode déconnecté"], ['qualification', "Taux d'informations exploitables"], ['qualification', 'Taux de doublons détectés']],
  },

  CS02: {
    slug: 'Transformer_Connaissance_Officielle',
    entree: { titre: "Entrée : une information qualifiée arrive pour traitement, sous tout format",
      desc: "Texte imprimé, manuscrit, audio, formulaire, photo ou donnée déjà structurée, issue de la capacité d'acquisition." },
    effet: { titre: "Effet souverain : une connaissance structurée, normalisée au vocabulaire défense et officialisée par une autorité humaine identifiée" },
    ordre: ['CS02.1', 'CS02.2', 'CS02.3', 'CS02.4', 'CS02.5', 'CS02.6'],
    classes: { 'CS02.5': 'human' },
    zones: [
      { at: 'CS02.1', label: "Phase 1 · Lire et extraire (CS02.1, CS02.2)" },
      { at: 'CS02.3', label: "Phase 2 · Normaliser, enrichir et qualifier la confiance (CS02.3, CS02.4)" },
      { at: 'CS02.5', label: "Phase 3 · Officialiser sous autorité humaine (CS02.5, CS02.6)", palette: 'human' },
    ],
    decisions: [
      { after: 'CS02.4', question: "Niveau de confiance suffisant ?", branches: [
        { label: 'Oui', titre: "Prévalidation automatique", next: true },
        { label: 'Non', titre: "Correction humaine assistée", cls: 'human', next: true },
      ] },
      { after: 'CS02.5', question: "Décision de l'autorité de validation ?", branches: [
        { label: 'À corriger, rejetée ou contestée', titre: "Retour pour nouvelle soumission, ou clôture motivée", loop: { to: 'CS02.5', label: 'Nouvelle soumission' } },
        { label: 'Validée', titre: "Version officielle à signer", next: true },
      ] },
    ],
    endBand: TRANSVERSE,
    indicateurs: [['structuration', 'Délai de structuration'], ['structuration', 'Charge de correction humaine'],
      ['validation', 'Délai de validation'], ['validation', "Taux d'informations à corriger"]],
  },

  CS03: {
    slug: 'Memoire_Nationale_Defense',
    entree: { titre: "Entrée : une information officialisée, un compte rendu d'exécution ou un enseignement validé est à conserver",
      desc: "Chaque information officiellement validée entre avec sa source originale, ses preuves et ses métadonnées." },
    effet: { titre: "Effet souverain : une mémoire nationale active, reliée, versionnée et gouvernée, indépendante des individus et des supports" },
    ordre: ['CS03.1', 'CS03.2', 'CS03.3', 'CS03.4', 'CS03.5'],
    classes: { 'CS03.4': 'governance' },
    zones: [
      { at: 'CS03.1', label: "Phase 1 · Recevoir et conserver l'original et ses preuves (CS03.1)" },
      { at: 'CS03.2', label: "Phase 2 · Relier et historiser (CS03.2, CS03.3)" },
      { at: 'CS03.4', label: "Phase 3 · Gouverner la durée de vie et mettre à disposition (CS03.4, CS03.5)", palette: 'governance' },
    ],
    decisions: [],
    endBand: TRANSVERSE,
    indicateurs: [['memoire', 'Délai validation → mise à disposition'], ['memoire', "Taux d'objets rattachés à leurs preuves"], ['memoire', "Taux d'entités correctement liées"], ['memoire', 'Volume conservé hors échéance de rétention']],
  },

  CS04: {
    slug: 'Comprendre_Situation_Operationnelle',
    entree: { titre: "Entrée : un besoin opérationnel de compréhension est exprimé par le commandement, un analyste ou une unité engagée",
      desc: "Une question sur un secteur, une période, une unité ou un événement, posée en langage naturel." },
    effet: { titre: "Effet souverain : la situation est comprise en quelques secondes ; faits confirmés, hypothèses et lacunes sont distingués et sourcés" },
    ordre: ['CS04.1', 'CS04.2', 'CS04.3', 'CS04.4', 'CS04.5', 'CS04.6'],
    classes: { 'CS04.1': 'governance', 'CS04.6': 'human' },
    zones: [
      { at: 'CS04.1', label: "Phase 1 · Cadrer le besoin dans le périmètre autorisé (CS04.1)", palette: 'governance' },
      { at: 'CS04.2', label: "Phase 2 · Rechercher et contextualiser : sources, temps, territoire, relations (CS04.2 à CS04.5)" },
      { at: 'CS04.6', label: "Phase 3 · Qualifier et restituer sous validation de l'analyste (CS04.6)", palette: 'human' },
    ],
    decisions: [],
    endBand: TRANSVERSE,
    indicateurs: [['recherche', 'Temps de réponse à une recherche'], ['recherche', 'Taux de besoins opérationnels satisfaits'], ['recherche', 'Part de faits confirmés dans la restitution'],
      ['geospatial', 'Délai besoin → carte diffusée'], ['geospatial', 'Fraîcheur de la carte de situation diffusée']],
  },

  CS05: {
    slug: 'Detecter_Menaces_Risques',
    entree: { titre: "Entrée : un périmètre de veille est défini et des signaux multi-source parviennent en continu",
      desc: "Signaux, données logistiques et situation de référence issue de la mémoire nationale." },
    effet: { titre: "Effet souverain : une vigilance continue : menaces qualifiées avant leurs effets, alertes confirmées par un humain, traitées et clôturées" },
    ordre: ['CS05.1', 'CS05.2', 'CS05.3', 'CS05.4', 'CS05.5', 'CS05.6'],
    classes: { 'CS05.5': 'human' },
    zones: [
      { at: 'CS05.1', label: "Phase 1 · Veiller en continu (CS05.1 à CS05.3)" },
      { at: 'CS05.4', label: "Phase 2 · Qualifier la menace et décider de la suite (CS05.4)", palette: 'decision' },
      { at: 'CS05.5', label: "Phase 3 · Confirmer, notifier et traiter l'alerte sous contrôle humain (CS05.5, CS05.6)", palette: 'human' },
    ],
    decisions: [{ after: 'CS05.4', question: "Alerte à déclencher ?", branches: [
      { label: 'Non', titre: "Surveillance renforcée, investigation ou collecte complémentaire (besoin transmis à CS01)", loop: { to: 'CS05.1', label: 'Veille poursuivie' } },
      { label: 'Oui', titre: "Dossier d'alerte constitué", next: true },
    ] }],
    endBand: TRANSVERSE,
    indicateurs: [['detection', 'Délai signal → menace qualifiée'], ['detection', "Taux d'anomalies confirmées après validation"], ['alertes', 'Délai signal → confirmation'],
      ['alertes', 'Taux de faux positifs'], ['alertes', "Délai de clôture d'une alerte"]],
  },

  CS06: {
    slug: 'Produire_Renseignement',
    entree: { titre: "Entrée : une échéance, un événement ou une demande déclenche une production institutionnelle",
      desc: "BRQ quotidien, note, rapport, carte, tableau de bord ou dossier, choisi dans le catalogue institutionnel." },
    effet: { titre: "Effet souverain : des produits d'intelligence sourcés, vérifiés, validés, classifiés et adaptés à leurs destinataires" },
    ordre: ['CS06.1', 'CS06.2', 'CS06.3', 'CS06.4', 'CS06.5', 'CS06.6'],
    classes: { 'CS06.5': 'governance', 'CS06.6': 'human' },
    zones: [
      { at: 'CS06.1', label: "Phase 1 · Déclencher, cadrer et consolider (CS06.1, CS06.2)" },
      { at: 'CS06.3', label: "Phase 2 · Analyser et rédiger un projet sourcé (CS06.3, CS06.4)" },
      { at: 'CS06.5', label: "Phase 3 · Contrôler, valider, classifier et publier (CS06.5, CS06.6)", palette: 'human' },
    ],
    decisions: [],
    endBand: TRANSVERSE,
    indicateurs: [['production', 'Délai de production'], ['production', 'Taux de produits publiés dans les délais'], ['production', 'Taux de faits sourcés et vérifiables'],
      ['brq', 'Délai de production du BRQ'], ['brq', 'Charge de relecture humaine']],
  },

  CS07: {
    slug: 'Soutenir_Decision_Commandement',
    entree: { titre: "Entrée : une situation appelle une décision de commandement",
      desc: "Faits validés, alertes confirmées, produits d'intelligence et cartes de situation sont réunis." },
    effet: { titre: "Effet souverain (une décision plus rapide, mieux documentée, tracée et diffusée) prise par le commandement, que la plateforme prépare et trace" },
    ordre: ['CS07.1', 'CS07.2', 'CS07.3', 'CS07.4', 'CS07.5', 'CS07.6'],
    classes: { 'CS07.5': 'human', 'CS07.6': 'governance' },
    zones: [
      { at: 'CS07.1', label: "Phase 1 · Consolider et évaluer la situation (CS07.1, CS07.2)" },
      { at: 'CS07.3', label: "Phase 2 · Construire les options et le dossier de décision (CS07.3, CS07.4)" },
      { at: 'CS07.5', label: "Phase 3 · Décider, autorité humaine, et rendre exécutable (CS07.5, CS07.6)", palette: 'human' },
    ],
    decisions: [],
    endBand: TRANSVERSE,
    indicateurs: [['decision', 'Délai situation → décision officielle'], ['decision', 'Nombre de scénarios comparés par décision'], ['decision', 'Taux de décisions appuyées sur un dossier complet'], ['decision', 'Délai décision → diffusion']],
  },

  CS08: {
    slug: 'Coordonner_Suivre_Execution',
    entree: { titre: "Entrée : une décision validée et diffusée est à exécuter",
      desc: "La décision arrive avec sa justification, prête à être décomposée en actions." },
    effet: { titre: "Effet souverain : la décision produit son effet réel : chaque action a un responsable, une échéance et une preuve ; la situation est mise à jour" },
    ordre: ['CS08.1', 'CS08.2', 'CS08.3', 'CS08.4', 'CS08.5', 'CS08.6'],
    classes: { 'CS08.5': 'human' },
    zones: [
      { at: 'CS08.1', label: "Phase 1 · Planifier et doter en moyens (CS08.1, CS08.2)" },
      { at: 'CS08.3', label: "Phase 2 · Ordonner et suivre (CS08.3, CS08.4)" },
      { at: 'CS08.5', label: "Phase 3 · Valider, clôturer et rendre compte (CS08.5, CS08.6)", palette: 'human' },
    ],
    decisions: [{ after: 'CS08.4', question: "Exécution conforme et dans les délais ?", branches: [
      { label: 'Oui', titre: "Action conforme", next: true },
      { label: 'Écart corrigible', titre: "Relance et correction", next: true },
      { label: 'Blocage critique', titre: "Escalade hiérarchique", cls: 'governance', next: true },
    ] }],
    loops: [{ from: 'CS08.5', to: 'CS08.3', label: 'Résultat non validé : nouvelle exécution' }],
    endBand: TRANSVERSE,
    indicateurs: [['execution', "Délai décision → clôture de l'action"], ['execution', "Taux d'actions conformes et dans les délais"], ['execution', "Taux d'escalade hiérarchique"],
      ['logistique', 'Taux de disponibilité des moyens'], ['logistique', 'Délai événement → rétablissement']],
  },

  CS09: {
    slug: 'Gouverner_Securiser_Partager',
    entree: { titre: "Entrée : toute demande d'accès, toute diffusion, toute action et tout usage de l'IA, dans toutes les capacités",
      desc: "La capacité ne s'exerce pas à un moment donné : elle s'applique à chaque étape des neuf autres." },
    effet: { titre: "Effet souverain : une information de confiance : accessible aux seuls ayants droit, tracée et attribuable, confinée en cas d'atteinte, IA sous autorité humaine" },
    ordre: ['CS09.1', 'CS09.2', 'CS09.7', 'CS09.3', 'CS09.5', 'CS09.4', 'CS09.6'],
    classes: { 'CS09.1': 'governance', 'CS09.2': 'governance', 'CS09.7': 'governance', 'CS09.4': 'governance', 'CS09.5': 'human' },
    zones: [
      { at: 'CS09.1', label: "Cadre 1 · Avant tout accès et toute diffusion (CS09.1, CS09.2)", palette: 'governance' },
      { at: 'CS09.7', label: "Cadre 2 · À chaque échange, à chaque action et pour tout usage de l'IA (CS09.7, CS09.3, CS09.5)", palette: 'governance' },
      { at: 'CS09.4', label: "Cadre 3 · En cas d'atteinte et pour la plateforme elle-même (CS09.4, CS09.6)", palette: 'governance' },
    ],
    decisions: [],
    endBand: "Cadre transverse : CS09 s'applique à chaque étape des neuf autres capacités ; ses incidents, ses écarts et ses refus d'accès alimentent l'apprentissage continu (CS10)",
    indicateurs: [['acces', 'Taux de droits expirés non révoqués'], ['diffusion', 'Délai information prête → transmission'], ['audit', "Taux d'actions tracées"],
      ['incident', 'Délai détection → mesures conservatoires'], ['incident', "Taux d'incidents récurrents après remédiation"], ['ia', "Taux d'affirmations sans source détectées"]],
  },

  CS10: {
    slug: 'Apprendre_Ameliorer',
    entree: { titre: "Entrée : les résultats réels des missions, les indicateurs, les corrections humaines et les incidents remontent",
      desc: "Rapports de fin de mission, comptes rendus, preuves, indicateurs de pilotage des 25 logigrammes." },
    effet: { titre: "Effet souverain : chaque mission améliore les suivantes ; référentiels, règles et modèles progressent sans que le système se modifie seul" },
    ordre: ['CS10.1', 'CS10.5', 'CS10.2', 'CS10.3', 'CS10.4', 'CS10.6'],
    classes: { 'CS10.3': 'human' },
    zones: [
      { at: 'CS10.1', label: "Phase 1 · Observer et mesurer (CS10.1, CS10.5)" },
      { at: 'CS10.2', label: "Phase 2 · Comprendre et décider sous validation institutionnelle (CS10.2, CS10.3)", palette: 'human' },
      { at: 'CS10.4', label: "Phase 3 · Faire évoluer, diffuser et enrichir la mémoire (CS10.4, CS10.6)" },
    ],
    decisions: [{ after: 'CS10.3', question: "Évolution validée par l'institution ?", branches: [
      { label: 'Non', titre: "Évolution écartée ou renvoyée en analyse", loop: { to: 'CS10.2', label: 'Nouvelle analyse' } },
      { label: 'Oui', titre: "Évolution approuvée", next: true },
    ] }],
    endBand: "Cadre transverse : CS10 se nourrit de toutes les capacités et n'en modifie aucune sans validation institutionnelle (CS10.3) ; ses évolutions restent sous la gouvernance de CS09",
    indicateurs: [['retex', 'Délai fin de mission → enseignements diffusés'], ['retex', 'Taux de missions ayant donné lieu à un RETEX'], ['retex', 'Écart moyen entre objectifs et résultats'], ['retex', "Taux d'améliorations effectivement déployées"]],
  },
};
