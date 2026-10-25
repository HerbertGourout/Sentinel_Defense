'use strict';
const { COMPTES, L1, lettres } = require('./content.js');
// Étapes de gouvernance ou de sécurité portées par les logigrammes des capacités autres que CS09 :
// comptées dans les exports --dump, jamais écrites à la main.
const GOUV_HORS_CS09 = (() => {
  const fs = require('fs'), path = require('path');
  const cs09 = new Set(L1.find(c => c.id === 'CS09').workflows);
  let n = 0;
  for (const c of L1) for (const k of c.workflows) {
    if (cs09.has(k)) continue;
    const d = JSON.parse(fs.readFileSync(path.join(__dirname, '../dump', k + '.json'), 'utf8'));
    n += d.steps.filter(s => /^Gouvernance/.test(s.nature)).length;
  }
  return lettres(n);
})();
/**
 * SENTINEL DEFENSE — Fiches détaillées de capacité CS01 à CS10 · partie narrative.
 * Tout le reste de chaque fiche (sous-capacités, services habilitants, contrôles, indicateurs,
 * acteurs, produits, dépendances, points ouverts) est assemblé mécaniquement depuis content.js,
 * map_services.js et les exports --dump des 25 logigrammes.
 *
 * Les sept garanties sont celles exigées par le cadrage : souveraineté, confidentialité, résilience,
 * interopérabilité, auditabilité, sécurité, contrôle humain. Chaque cellule cite l'étape ou le service
 * qui la porte ; « — » signifie que la capacité ne porte pas cette garantie en propre (elle est
 * alors assurée par CS09) ; « À confirmer » signale une garantie que le corpus ne permet pas d'établir.
 */
const ACONF = 'À confirmer avec les parties prenantes';

const FICHES = {
  CS01: {
    enonce: "CS01 fait entrer l'information dans le circuit national : qu'elle soit recherchée sur ordre du commandement ou qu'elle apparaisse spontanément sur le terrain. Elle commence par l'expression d'un besoin de renseignement et sa transformation en plan de recherche, se poursuit par la capture multiformat, la collecte mobile et hors ligne, l'identification dès la source et la qualification à l'entrée, rend l'information, contrôlée localement, transmise et accusée, disponible pour traitement, et s'achève par la restitution au demandeur d'une réponse fondée sur des informations validées (orientation, étapes 14 à 19). C'est la seule capacité qui commande aux capteurs : elle ferme la phase d'orientation du cycle du renseignement, absente du corpus jusqu'à l'ajout du logigramme d'orientation.",
    apport: [
      "Un besoin exprimé par le commandement descend en questions élémentaires, en ordres de recherche attribués aux capteurs compétents, et remonte en réponse dont la couverture est mesurée : sans passer par des messages informels.",
      "Aucune information n'est perdue en zone isolée : production, stockage chiffré et contrôle local sans réseau, synchronisation différée sans intervention humaine, résolution des conflits de version.",
      "Chaque information porte un identifiant unique, un horodatage et un auteur dès sa création ; la chaîne de traçabilité commence à la source, dès la création de l'information.",
      "La qualité est contrôlée à l'entrée (provenance, intégrité, doublons, complétude, urgence, classification initiale) et chaque orientation vers acceptation, correction, quarantaine ou rejet est motivée et journalisée.",
    ],
    garanties: {
      souverainete: "L'information est captée, enregistrée et qualifiée sur des moyens nationaux ; le capteur reçoit sa question sans connaître l'intention globale (orientation, étape 10).",
      confidentialite: "Classification initiale à l'entrée (qualification, étape 8) ; ordres de recherche restreints par diffusion (orientation, service C10) ; périmètre du demandeur vérifié avant confrontation au fonds (orientation, étape 5).",
      resilience: "Mode déconnecté de bout en bout : cache opérationnel, stockage chiffré, file d'attente, reprise automatique, synchronisation différée (offline, étapes 2 à 11, auquel renvoie la collecte aux étapes 8B et 9).",
      interoperabilite: "Capture depuis rapport papier, saisie mobile ou web, audio, photo, import de document et systèmes existants (collecte, étape 3). Formats d'échange avec les systèmes existants : " + ACONF + ".",
      auditabilite: "Identifiant unique et horodatage (collecte, étape 4) ; accusés de réception (collecte, étape 11 ; orientation, étape 11) ; journalisation de chaque décision de qualification (qualification, étape 11).",
      securite: "Chiffrement de la transmission (collecte, service C05) et chiffrement local (offline, étape 4) ; contrôle d'intégrité à la synchronisation (offline, étape 10) ; mise en quarantaine des contenus suspects (qualification, étape 10C).",
      controle_humain: "Contrôle local initial avant transmission (collecte, étape 5) ; arbitrage et priorisation du besoin (orientation, étape 6) ; restitution contrôlée au demandeur, sur information validée sauf urgence marquée (orientation, étape 17).",
    },
    conditions: [
      "La confrontation au fonds existant (orientation, étape 5) n'est efficace que si CS03 est alimentée et indexée : une mémoire pauvre déclenche des collectes inutiles.",
      "La restitution sur information validée (orientation, étapes 14 et 17) suppose que la validation (CS02) renvoie le statut de chaque réponse rattachée à sa question de recherche dans un délai compatible avec l'échéance du demandeur ; au-delà, la voie d'urgence remet une réponse marquée non validée.",
      "La qualification (CS01.5) ne comporte aucune étape marquée « contrôle humain » : le caractère automatique ou humain de l'acceptation 10A est à confirmer.",
      "La continuité hors ligne suppose que les terminaux embarquent un cache à jour (offline, étape 11) ; sa politique de rafraîchissement n'est pas décrite.",
    ],
    hypothese: "Rattachement de l'orientation à CS01 plutôt qu'à CS07, validé en revue : orientation et collecte sont les deux phases adjacentes du cycle du renseignement.",
  },

  CS02: {
    enonce: "CS02 transforme un contenu hétérogène (texte imprimé, manuscrit, audio, formulaire, photo ou donnée déjà structurée) en objet métier vérifié, normalisé au vocabulaire défense et enrichi de son contexte, puis le fait officialiser par une autorité humaine identifiée. Elle sépare nettement ce que la machine propose (extraction, normalisation, niveau de confiance) de ce que l'institution reconnaît (validation par un opérateur habilité, un expert métier ou une autorité hiérarchique). Rien n'est officiel sans signature humaine, et chaque correction est conservée avec son auteur et son motif.",
    apport: [
      "La ressaisie disparaît : le papier, le manuscrit et l'audio deviennent des données exploitables, homogènes d'une unité à l'autre.",
      "Le niveau de confiance est calculé et affiché ; la correction humaine assistée n'intervient que là où il est insuffisant, ce qui concentre l'effort des opérateurs sur les cas incertains.",
      "L'autorité humaine est préservée par construction : trois décisions en cascade (expertise requise, validation hiérarchique requise, statut final) et six étapes humaines dans le logigramme de validation.",
      "Chaque version, chaque correction et chaque décision de validation sont historisées : la preuve de responsabilité accompagne l'information officielle.",
    ],
    garanties: {
      souverainete: "Normalisation sur les référentiels nationaux : toponymes, unités, désignations (structuration, étape 6) ; validation par les autorités de l'institution elles-mêmes.",
      confidentialite: "Vérification de la sensibilité (classification, compartiment, restrictions, besoin d'en connaître) avant officialisation (validation, étape 6).",
      resilience: "Assurée par CS09.6 ; le document original est conservé à part par CS03.1.",
      interoperabilite: "Format, type et qualité repris de la lecture préliminaire de la qualification (structuration, étape 2) et parcours selon la nature établie (étape 3) ; " + ACONF + " pour les formats d'échange sortants.",
      auditabilite: "Liaison de la fiche structurée au document original (structuration, étape 13) ; preuve d'officialisation conservant chaque correction avec son auteur et son motif (validation, étape 15), la conservation relevant de CS03 (memoire, étapes 2 et 9) ; boucle de correction tracée (validation, 14B vers 2).",
      securite: "Assurée par CS09.",
      controle_humain: "Correction humaine assistée en cas de confiance insuffisante (structuration, étape 11B) ; validation par l'opérateur habilité, revue de l'expert, décision de l'autorité (validation, étapes 8A, 9, 12) : le logigramme le plus dense du corpus en contrôle humain.",
    },
    conditions: [
      "La charge de correction humaine (indicateur CS02 · structuration) dépend directement de la qualité de capture en amont (CS01) : une saisie dégradée se paie en heures d'opérateur.",
      "Le seuil de confiance qui déclenche la correction humaine (structuration, décision 10) est un paramètre de doctrine : sa valeur n'est pas fixée dans le corpus.",
      "Deux niveaux de doublon coexistent : à l'entrée, entre informations reçues (CS01.5, qualification : étape 6), et entre objets métier, par le rapprochement des entités (CS03.2, memoire : étape 6) ; la frontière est tranchée au point 9 et doit être tenue dans les règles de qualification.",
    ],
  },

  CS03: {
    enonce: "CS03 constitue le patrimoine informationnel de l'institution : chaque information officiellement validée y entre avec sa source originale, ses preuves, ses métadonnées, ses entités liées et son historique, sous des règles de conservation, de déclassification et d'habilitation explicites. La mémoire n'est pas une archive passive : elle est indexée, versionnée et interrogeable, et sert de socle aux capacités de compréhension, de détection et de production. Elle est la seule capacité de type habilitante : elle ne produit pas d'effet opérationnel direct, mais aucune des autres ne dure sans elle.",
    apport: [
      "La connaissance devient indépendante des individus et des supports : le départ d'un officier ou la perte d'un dossier papier ne fait plus disparaître ce que l'institution savait.",
      "Une situation se reconstruit à partir de l'historique (événements, unités, lieux, personnes, équipements, décisions) au lieu d'être réassemblée de mémoire.",
      "Conservation, déclassification, restriction et destruction sont des règles communes, appliquées partout : la durée de vie de chaque information est gouvernée.",
      "Les enseignements, les besoins traités et les décisions prises viennent l'enrichir : la mémoire s'améliore avec l'usage (boucles depuis CS08 et CS10).",
    ],
    garanties: {
      souverainete: "Enregistrement souverain de l'information validée (memoire, service C01) ; conservation de la source originale sur moyens nationaux (étape 2).",
      confidentialite: "Application des habilitations à la mise à disposition (memoire, étape 10) ; compartimentation dynamique par mission, unité, fonction et niveau de sensibilité (service C10).",
      resilience: "Versionnement et conservation des preuves (memoire, étapes 5 et 8) ; sauvegarde du patrimoine, réplication souveraine et restauration par ordre de priorité (continuite, étapes 5 à 7 et 14) : la mémoire nationale survit à la perte du système qui la porte.",
      interoperabilite: "Modélisation en objets métier et entités reliées (memoire, étapes 3 et 6) : base d'échange interne ; échanges externes : " + ACONF + ".",
      auditabilite: "Historique complet, versions et preuves conservées (memoire, étapes 5 et 8) ; l'audit (CS09.3) s'appuie sur ce socle pour restituer la vie d'une information.",
      securite: "Règles de conservation, déclassification et destruction autorisée (memoire, étape 9).",
      controle_humain: "Non portée : aucune étape humaine dans le logigramme ; les décisions de déclassification et de destruction relèvent d'une autorité dont la désignation est " + ACONF + ".",
    },
    conditions: [
      "La qualité de la mémoire est bornée par celle de CS02 : elle n'archive que ce qui a été officialisé.",
      "Les règles de rétention (étape 9) supposent une politique institutionnelle de conservation et de déclassification qui n'est pas décrite dans le corpus.",
      "Le gestionnaire de la mémoire nationale (rôle, autorité, responsabilités) reste à désigner.",
    ],
  },

  CS04: {
    enonce: "CS04 répond à un besoin opérationnel, exprimé comme tel, par une lecture contextualisée des informations autorisées : cadrage du besoin et du périmètre, recherche fédérée dans documents, événements, rapports, alertes, décisions et actions, contextualisation historique et géographique, chronologie, mise en relation des faits et repérage des contradictions, puis qualification de ce qui est confirmé, supposé ou manquant avant restitution. Sa composante territoriale (reprise des lieux normalisés par CS02 et levée des ambiguïtés restantes, projection cartographique, analyse des concentrations, des corridors et des évolutions) en fait aussi la capacité de situation.",
    apport: [
      "Le temps de compréhension d'une situation passe de plusieurs heures à quelques secondes ; plusieurs silos autorisés se consultent en une seule recherche.",
      "La lecture territoriale devient une pratique courante : concentrations, corridors sensibles, zones sous tension et évolutions entre périodes apparaissent sur une carte commune à tous les échelons.",
      "Faits confirmés, hypothèses et lacunes sont distingués avant restitution : le commandement sait ce qu'il sait et ce qu'il ignore.",
      "Chaque résultat est justifié par ses sources et adapté à l'habilitation du destinataire.",
    ],
    garanties: {
      souverainete: "Recherche sur le fonds national, référentiel national des lieux (geospatial, service C04), fonds de carte institutionnels (geospatial, service C10).",
      confidentialite: "Périmètre autorisé défini avant toute recherche (recherche, étape 3) ; couches cartographiques filtrées par classification, zone de compétence et niveau hiérarchique (geospatial, étape 15).",
      resilience: "Mode dégradé de la cartographie sans connexion (geospatial, service C10) ; consultation hors ligne des cartes diffusées (service C18).",
      interoperabilite: "Conversion des systèmes de coordonnées et levée des ambiguïtés de lieux restantes (geospatial, étape 4), sur des lieux normalisés par la structuration (étape 6).",
      auditabilite: "Classement des résultats par pertinence, priorité et fraîcheur (recherche, service C05) ; statut, confiance et sources de chaque information (service C10) ; traçabilité de la source de position (geospatial, service C07) ; cartes datées, versionnées, à diffusion tracée (geospatial, étapes 14 et 16).",
      securite: "Assurée par CS09.",
      controle_humain: "Validation et restitution adaptée, après qualification des faits et incertitudes (recherche, étape 11) ; validation de la carte de situation par l'analyste (geospatial, étape 13).",
    },
    conditions: [
      "La pertinence dépend de la richesse et de l'indexation de CS03 ; une mémoire incomplète produit des situations incomplètes sans que l'utilisateur le voie : d'où l'importance de la qualification des lacunes (étape 10).",
      "La normalisation des toponymes suppose un référentiel national des lieux tenu à jour ; son propriétaire est " + ACONF + ".",
      "Le rôle d'analyste dans le logigramme de recherche n'est pas explicitement nommé : " + ACONF + ".",
    ],
  },

  CS05: {
    enonce: "CS05 installe une vigilance continue sur un périmètre de référence : collecte permanente des signaux, contrôle de leur qualité et de leur fraîcheur, analyses temporelle et géographique, détection des anomalies, des récurrences et des corrélations multi-source, construction d'hypothèses explicables et évaluation de la criticité. Lorsqu'un signal devient alerte, la capacité en assure le cycle complet : constitution du dossier, qualification, reprise de la gravité et de la confiance établies par la détection, confirmation humaine, notification ciblée, accusé, affectation, suivi des délais, escalade et clôture, jusqu'à la mesure des faux positifs.",
    apport: [
      "L'institution passe d'une posture réactive à l'anticipation : les dynamiques émergentes sont identifiées avant de produire leurs effets.",
      "Le délai entre le signal et la confirmation, puis entre la notification et l'accusé, est mesuré et réduit ; un dépassement déclenche l'escalade.",
      "Aucune alerte n'est confirmée ni clôturée automatiquement : la validation humaine encadre l'entrée et la sortie de la chaîne.",
      "Les fausses alertes sont comptées, analysées et servent à régler les seuils : la détection s'améliore avec l'usage.",
    ],
    garanties: {
      souverainete: "Surveillance sur les données nationales, situation de référence construite par l'institution (detection, étapes 2 et 3) ; typologie institutionnelle des alertes (alertes, service C03).",
      confidentialite: "Ciblage des destinataires par habilitation, besoin d'en connaître, zone de compétence et niveau hiérarchique (alertes, étape 11) ; version de notification conforme à l'habilitation (étape 12).",
      resilience: "Diffusion différée des alertes en mode hors ligne (alertes, service C10) ; réception des alertes à la mise à jour locale au retour du réseau (offline, service C09).",
      interoperabilite: ACONF + " : les signaux entrants proviennent des logigrammes amont ; les formats de capteurs techniques ne sont pas décrits.",
      auditabilite: "Numéro d'alerte unique, horodatage et autorité confirmante (alertes, étape 10A) ; accusés de réception tracés (étape 13) ; clôture officielle et historisée (étape 18) ; hypothèses explicables (detection, service C09).",
      securite: "Diffusion sécurisée et graduée, chiffrement de bout en bout (alertes, service C10).",
      controle_humain: "Validation humaine et orientation (detection, étape 11) ; notification immédiate du commandement en cas de danger immédiat (alertes, étape 3A) ; validation humaine de l'alerte et clôture (alertes, étapes 8 et 18) ; décision de suite à donner à trois issues (alertes, décision 9).",
    },
    conditions: [
      "La détection ne vaut que par la fraîcheur des données (detection, étape 4) : elle dépend directement des délais de CS01 et CS02.",
      "Les seuils de détection et les délais cibles par niveau de gravité sont des paramètres de doctrine non fixés dans le corpus.",
      "La frontière entre détection et coordination (alertes, étapes 11 à 18) reste un arbitrage ouvert (point 2).",
    ],
    hypothese: "Le logigramme de gestion des alertes est rattaché en totalité à CS05 ; ses étapes de notification, d'affectation et d'escalade contribuent à CS08 sans y être transférées.",
  },

  CS06: {
    enonce: "CS06 produit les documents par lesquels l'institution dit ce qu'elle sait : bulletins de renseignement quotidiens, notes, rapports, cartes, tableaux de bord, dossiers. Déclenchée par une échéance, un événement ou une demande, elle sélectionne le produit dans le catalogue institutionnel, en cadre le périmètre, consolide les informations autorisées, retient les faits significatifs, construit l'analyse et ses visualisations, génère un projet sourcé, en contrôle la cohérence et la vérifiabilité, puis le fait relire, valider hiérarchiquement, classifier et publier avec versionnement.",
    apport: [
      "La consolidation nationale se fait en quelques heures au lieu de plusieurs jours de recherche, de copie et de rapprochement manuels.",
      "Les produits sont standardisés (modèles, rubriques obligatoires, circuits de validation) d'une unité à l'autre.",
      "Chaque fait publié est sourcé et vérifiable ; les incohérences sont détectées avant relecture.",
      "La responsabilité éditoriale et la validation hiérarchique sont explicites et tracées.",
    ],
    garanties: {
      souverainete: "Catalogue institutionnel des produits et modèles normalisés (production, étape 2 ; brq, service C02) ; consolidation souveraine multi-source (brq, service C04).",
      confidentialite: "Périmètre du produit défini avant consolidation (production et brq, étape 3) ; classification et adaptation aux destinataires avant publication (production, étape 11 ; brq, étape 12).",
      resilience: "Assurée par CS09.6.",
      interoperabilite: "Modèles institutionnels et rubriques normalisées (brq, service C02) ; " + ACONF + " pour l'échange des produits avec des systèmes tiers.",
      auditabilite: "Citations et sources (production, étape 9) ; versionnement et archivage (production, étape 12 ; brq, étape 12) ; accusé de réception et historisation du BRQ.",
      securite: "Assurée par CS09.2 pour la diffusion.",
      controle_humain: "Relecture et validation hiérarchique (production, étape 10) ; relecture et enrichissement humain distincts du contrôle automatique (brq, étapes 9 et 10) ; validation hiérarchique et sécurité (brq, étape 11).",
    },
    conditions: [
      "La fiabilité du produit est celle de ses sources : CS06 dépend de CS03 pour le fonds et de CS04 et CS05 pour l'analyse.",
      "Production et BRQ partagent les mêmes sous-capacités : l'arbitrage « deux logigrammes ou un gabarit » (point 1) conditionne la fiche.",
    ],
    hypothese: "Production et BRQ sont maintenus comme deux logigrammes distincts réalisant CS06 ; le BRQ est traité comme la variante quotidienne à circuit de validation propre, ce que le diagnostic terrain vérifie avant le Gate 1 (point 1).",
  },

  CS07: {
    enonce: "CS07 prépare la décision de commandement sans la prendre. Elle reprend la situation consolidée par CS04, la complète des alertes, des produits d'intelligence, des cartes et de la situation des moyens, l'évalue selon des critères multiples, construit des scénarios comparables avec leurs conséquences et leurs risques, et assemble un dossier d'aide à la décision. Les trois étapes qui suivent (analyse par les responsables compétents, arbitrage du commandement, décision officielle) sont humaines : aucun service n'y décide. L'arbitrage n'a aucun service habilitant ; l'analyse est appuyée par un service d'assistance (decision, service C05) et la décision officielle par un service de traçabilité (service C06). La capacité s'achève lorsque la décision, justifiée, est diffusée et prête à être exécutée.",
    apport: [
      "La décision est plus rapide et mieux documentée : le commandement reçoit une situation consolidée et des options comparées, au lieu d'informations dispersées.",
      "L'incertitude est réduite : faits confirmés, contradictions et hypothèses sont distingués dans le dossier.",
      "L'autorité du commandement est préservée par construction : trois étapes humaines, où les services assistent et tracent sans décider.",
      "Les motifs de chaque décision sont tracés et versés à l'historique des décisions.",
    ],
    garanties: {
      souverainete: "Décision prise par l'autorité nationale, sur un dossier constitué par l'institution ; aucun service ne se substitue aux étapes 6 à 8.",
      confidentialite: "Diffusion contrôlée de la décision (decision, étape 9) : réalisée par CS09.2.",
      resilience: "Assurée par CS09.6.",
      interoperabilite: "Non portée ; " + ACONF + ".",
      auditabilite: "Traçabilité de la décision : historique des arbitrages, sources utilisées, justification des choix (decision, service C06) ; la décision officielle devient l'entrée tracée de CS08.",
      securite: "Assurée par CS09.",
      controle_humain: "Analyse par les responsables compétents, arbitrage du commandement, décision officielle (decision, étapes 6, 7, 8) : la plateforme prépare, elle ne tranche pas.",
    },
    conditions: [
      "La valeur du dossier dépend de CS04 (situation comprise), CS05 (menaces qualifiées) et CS06 (produits) : CS07 n'ajoute pas d'information, elle la met en forme pour décider.",
      "Les critères d'évaluation multicritère (étape 3) relèvent de la doctrine ; ils ne sont pas fixés dans le corpus.",
      "Les orientations et demandes issues de la décision (étape 8) sont reçues par l'orientation (CS01.1, orientation : étape 1) et, pour un besoin de compréhension, par la recherche et l'analyse territoriale (CS04, recherche : étape 1 ; geospatial : étape 1) ; ces passages sont nommés par le texte, leur tenue dans la pratique reste à observer.",
    ],
  },

  CS08: {
    enonce: "CS08 transforme une décision validée en exécution coordonnée : décomposition en actions, identification des unités compétentes, affectation des responsabilités, échéances, moyens et dépendances, transmission des ordres, accusé de prise en compte, suivi de l'avancement, contrôle de conformité et de délais, relance, escalade, validation du résultat, clôture, compte rendu et mise à jour de la situation. Elle porte aussi la disponibilité des moyens : tout événement logistique (besoin, panne, rupture) est évalué en impact opérationnel, priorisé, arbitré, traité par affectation, maintenance, approvisionnement ou substitution, suivi jusqu'au rétablissement et analysé en récurrence.",
    apport: [
      "Chaque action possède un responsable, une échéance et une preuve d'exécution ; aucune décision ne s'arrête à sa transmission.",
      "Les écarts (retard, absence de prise en compte, dépendance bloquée) sont détectés avant de devenir irréversibles et remontent au bon niveau avec leur contexte.",
      "La disponibilité des moyens est connue, anticipée et arbitrée à l'échelle nationale ; un même moyen n'est plus promis à deux unités.",
      "Le compte rendu d'exécution met à jour la situation : le commandement voit l'effet réel de ses décisions.",
    ],
    garanties: {
      souverainete: "Référentiel unique des moyens (logistique, service C02) ; vision consolidée multi-unités du parc national (logistique, étape 3).",
      confidentialite: "Ordre de tâche en version adaptée au destinataire, sur canal autorisé (execution, service C07) ; restrictions et habilitations dans le dossier d'exécution (service C09).",
      resilience: "Solutions de substitution et mesures palliatives (logistique, étape 8D) ; maintenance planifiée plutôt que subie (étape 8B).",
      interoperabilite: ACONF + " : les échanges avec les systèmes logistiques ou de commandement existants ne sont pas décrits.",
      auditabilite: "Accusé de prise en compte tracé (execution, étape 8) ; clôture officielle et historisée (étape 16A) ; preuve de livraison conservée (logistique, étape 14) ; continuité complète décision-exécution (execution, service C22).",
      securite: "Ordre de tâche numérique sécurisé (execution, étape 7 ; logistique, étape 10).",
      controle_humain: "Validation du résultat (execution, étape 14) ; validation de la réponse logistique par l'autorité, notamment lorsqu'un moyen est retiré à un autre emploi (logistique, étape 9) ; escalade hiérarchique (execution, 13C ; logistique, 13B).",
    },
    conditions: [
      "CS08 ne s'exécute que sur une décision validée (CS07) ; son suivi dépend de la remontée d'avancement par les unités (execution, étape 10), qui est un engagement organisationnel autant qu'un service.",
      "Le rattachement de la logistique à CS08.2 est un arbitrage (point 3) : la carte ne comporte pas de capacité « soutenir ».",
      "Les délais cibles par type d'action et par niveau de gravité sont des paramètres de doctrine.",
    ],
    hypothese: "La gestion logistique est rattachée à CS08.2 au motif que l'exécution dépend des moyens ; si l'institution retient une capacité de soutien distincte, cette sous-capacité en constituera le noyau.",
  },

  CS09: {
    enonce: "CS09 est la capacité transverse de gouvernance : elle s'applique à chaque étape de chaque capacité de mission. Elle gère identités, missions, habilitations et besoin d'en connaître ; applique classification, compartimentation et diffusion contrôlée ; journalise, audite et restitue la chaîne de responsabilité ; détecte, confine et traite les incidents de sécurité ; contrôle les usages de l'IA sous autorité humaine ; assure la disponibilité, la sauvegarde, la reprise et la souveraineté de l'hébergement ; et sécurise les données, les échanges et les secrets. Huit logigrammes la réalisent, dont trois écrits pour combler des manques identifiés à l'étape 1 : continuité et reprise de la plateforme, homologation des agents et des outils, cycle de vie des habilitations. Ses sept sous-capacités sont toutes couvertes ; CS09.7 reste diffuse et le dit.",
    apport: [
      "Chaque information n'est accessible qu'à ceux qui en ont le droit et le besoin, et à eux seuls : triple contrôle de classification, d'habilitation et de besoin d'en connaître avant toute diffusion.",
      "Aucune action n'est anonyme : acteur, objet, contexte, action et versions sont journalisés, immuables et restituables en chronologie complète.",
      "Un incident de sécurité est confiné avant d'être compris ; le périmètre exposé (quelles informations, à qui, pendant combien de temps) est reconstitué en minutes à partir du journal d'audit.",
      "L'IA ne voit jamais plus que l'utilisateur, ses résultats sont contrôlés avant affichage et validés par un humain avant tout usage opérationnel.",
    ],
    garanties: {
      souverainete: "Hébergement, sauvegarde et reprise souverains : réplication sur un second site national cloisonné et sans dépendance extérieure (continuite, étape 6) ; IA souveraine dont l'apprentissage est contrôlé (ia, service C07).",
      confidentialite: "Contrôle d'accès en six vérifications (acces, étapes 2 à 7) ; avant diffusion, classification confirmée (diffusion, étape 2) puis décision demandée au contrôle des accès pour chaque destinataire (diffusion, étapes 5 et 6) ; version par destinataire et masquage (diffusion, service C08).",
      resilience: "Rappel des versions diffusées, y compris sur les terminaux déconnectés, par le mécanisme de retrait des habilitations (incident, service C07 ; point 32) ; sauvegarde complète du patrimoine, réplication souveraine et contrôle de restaurabilité (continuite, étapes 5 à 7) ; exercice de reprise et mesure des écarts (continuite, étape 8) ; restauration ordonnée par priorité (continuite, étape 14).",
      interoperabilite: "Notification aux autorités et partenaires selon les obligations applicables (incident, étape 11A) ; échanges en coalition : " + ACONF + ".",
      auditabilite: "Journal d'audit complet, historique immuable, non-répudiation, restitution de la chaîne de décision (audit, étapes 5 à 10) ; journalisation systématique des accès, refus compris (acces, étape 10).",
      securite: "Confinement immédiat et révocation d'urgence (incident, étapes 6 et 7) ; chiffrement local et en transit (CS09.7, services de collecte, offline et diffusion) ; surveillance continue et révocation automatique (acces, étape 11).",
      controle_humain: "Décision de diffusion et demande d'approbation (diffusion, étapes 8A, 8B) ; validation du plan de remédiation et clôture de l'incident (incident, étapes 14 et 17) ; analyse humaine et validation de tout résultat IA (ia, étapes 7 et 9A) ; instruction et revue périodique des habilitations (habilitations, étapes 7 et 13) ; revue d'homologation et arbitrage de cycle de vie des agents (homologation, étapes 8 et 17) ; validation du plan de continuité, exercice de reprise et retour au service nominal (continuite, étapes 4, 8 et 17A).",
    },
    conditions: [
      "CS09.6 est portée par le logigramme continuite ; deux réserves demeurent, hors corpus : les durées d'interruption et pertes de données admissibles (continuite, étape 2) relèvent de la doctrine de l'institution, et l'exploitant de la plateforme n'est pas désigné (point 11). CS09.7 (sécurisation des secrets) reste diffuse : elle apparaît comme service habilitant sans constituer un processus.",
      "Le cycle de vie administratif des habilitations (arrivée, mutation, montée d'habilitation, départ) est couvert par le logigramme habilitations (point 7) ; les niveaux d'habilitation, les pièces exigées et les délais d'effet relèvent de la réglementation de l'institution, et l'articulation avec les systèmes de gestion du personnel reste à établir (point 10).",
      `CS09 concentre huit logigrammes, et ${GOUV_HORS_CS09} étapes de gouvernance ou de sécurité sont réparties dans les logigrammes des autres capacités : ses sous-capacités doivent rester fermement délimitées pour ne pas devenir un fourre-tout.`,
    ],
    hypothese: "Le logigramme d'assistance IA est rattaché à CS09.5 pour son volet de contrôle ; son volet d'assistance contribue à CS02, CS04 et CS06. Ce rattachement traduit l'intention de gouvernance et devra être expliqué pour ne pas laisser croire que l'IA n'est qu'une contrainte.",
  },

  CS10: {
    enonce: "CS10 fait progresser le dispositif à partir de ses résultats réels. Elle collecte les résultats de mission, les compare aux objectifs, analyse les causes, identifie les améliorations, les soumet à validation institutionnelle, puis fait évoluer référentiels, règles d'analyse, règles de détection, assistants IA et procédures, diffuse les enseignements et enrichit la mémoire nationale. Transverse, elle est alimentée par le retour d'expérience de chaque capacité (indicateurs de pilotage des vingt-cinq logigrammes, faux positifs des alertes, récurrences logistiques, incidents de sécurité, corrections humaines, satisfaction des besoins de renseignement) et restitue ses évolutions à CS02, CS05 et CS09.",
    apport: [
      "Aucun enseignement n'est perdu : chaque mission, chaque alerte, chaque incident laisse une trace exploitée.",
      "L'amélioration est continue et contrôlée : toute évolution des référentiels, des règles ou des modèles passe par une validation institutionnelle.",
      "La performance est mesurée sur des indicateurs rattachés à des étapes précises (délais, qualité, faux positifs, disponibilité) dont les cibles relèvent de la doctrine.",
      "L'IA progresse sans apprentissage incontrôlé : nouvelles connaissances, exemples, évaluations et prompts sont versionnés et testés avant mise en production.",
    ],
    garanties: {
      souverainete: "Apprentissage national et capitalisation (retex, service C10) ; amélioration des assistants IA sous contrôle institutionnel, sans apprentissage autonome (retex, service C08 ; ia, service C07).",
      confidentialite: "Assurée par CS09.2, que suivent les enseignements diffusés.",
      resilience: "Assurée par CS09.6.",
      interoperabilite: ACONF,
      auditabilite: "Versionnement des règles et des modèles, tests avant mise en production (retex, services C07 et C08) ; chaque évolution est rattachée à sa validation (étape 6).",
      securite: "Assurée par CS09.",
      controle_humain: "Validation institutionnelle de toute évolution (retex, étape 6) : aucune modification du système n'échappe au contrôle humain.",
    },
    conditions: [
      `CS10 ne mesure que ce qui est instrumenté : les ${COMPTES.indicateurs} indicateurs de pilotage n'ont pas de cible ; leur fixation est un préalable.`,
      "La boucle d'amélioration continue (retex, 11 vers 7) suppose une gouvernance des référentiels (propriétaires, fréquence de révision) qui n'est pas décrite.",
      "Les retours d'expérience intégrés aux autres logigrammes (alertes 19, incident 18, orientation 18, continuite 19 ; logistique 16, versé depuis l'étape 17) sont versés au logigramme RETEX par des passages nommés dans le texte (vers retex : étape 1) ; la façon de les consolider est " + ACONF + ".",
    ],
  },
};

const GARANTIES = [
  ['souverainete', 'Souveraineté'], ['confidentialite', 'Confidentialité'], ['resilience', 'Résilience'],
  ['interoperabilite', 'Interopérabilité'], ['auditabilite', 'Auditabilité'], ['securite', 'Sécurité'],
  ['controle_humain', 'Contrôle humain'],
];

// ---------------------------------------------------------------------------
// Niveaux de maturité — proposition à calibrer avec l'institution (ajout v1.1).
// Échelle commune aux dix capacités ; les descriptions sont propres à chacune et renvoient à ses
// sous-capacités. Le corpus de logigrammes et de services habilitants décrit une cible de niveau 4 ;
// le niveau 5 suppose la levée des points ouverts (rubrique .9). Le niveau de départ de
// l'institution n'est pas établi par le corpus.
const NIVEAUX = ['Fragmenté', 'Numérisé', 'Standardisé', 'Intégré', 'Automatisé et mesuré', 'Résilient et souverain'];

// La réserve portée par l'échelle (« proposition à calibrer ; le niveau atteint n'est pas établi »)
// est dans ../reserves.js, avec les autres réserves du corpus : une seule source pour le document,
// le graphe et l'écran.

const MATURITE = {
  CS01: [
    "Besoins transmis oralement ou par messagerie ; comptes rendus papier, téléphone et fichiers isolés ; l'origine d'une information est reconstituée après coup.",
    "Numérisation et saisie sur des outils épars ; aucun identifiant commun ; aucune continuité sans réseau.",
    "Formulaires, identifiant unique, horodatage et circuits de transmission définis ; besoins de renseignement enregistrés et décomposés selon un modèle commun.",
    "Orientation, capture multiformat, transmission suivie et qualification portées de bout en bout par la plateforme (CS01.1 à CS01.7) ; mode déconnecté opérationnel.",
    "Contrôles, doublons, routage, synchronisation et accusés automatisés ; couverture du plan de recherche, délais et pertes suivis par indicateurs.",
    "Collecte continue quelle que soit la connectivité, chiffrement de bout en bout sur moyens nationaux, import maîtrisé depuis les environnements isolés, effacement sécurisé d'un terminal compromis.",
  ],
  CS02: [
    "Ressaisie manuelle intégrale ; formats et vocabulaires propres à chaque unité ; validation informelle, sans trace.",
    "Numérisation et lecture assistée ponctuelles ; extraction manuelle ; aucun historique des corrections.",
    "Référentiels défense (toponymes, unités, désignations) et modèle d'objet métier définis ; circuit de validation formalisé.",
    "Lecture, extraction, normalisation et validation à trois niveaux portées par la plateforme (CS02.1 à CS02.6) ; niveau de confiance affiché.",
    "Prévalidation automatique au-dessus du seuil de confiance, correction humaine ciblée, incohérences détectées ; charge de correction et taux d'erreur résiduel suivis.",
    "Référentiels et règles d'extraction entretenus par l'institution elle-même (CS10), autorité humaine garantie par construction, historique complet et non répudiable de chaque officialisation.",
  ],
  CS03: [
    "Archives papier et fichiers dispersés ; la connaissance part avec les personnes.",
    "Dépôts numériques par service, sans lien entre eux ni règles de conservation.",
    "Modèle d'objets métier, métadonnées, règles de conservation, de déclassification et de destruction définies.",
    "Enregistrement souverain, mise en relation, versionnement et mise à disposition selon les droits portés par la plateforme (CS03.1 à CS03.5) ; mémoire sauvegardée et reprise sur moyens souverains (CS09.6).",
    "Liens entre entités et rapprochements automatisés ; rétention et déclassification appliquées par règle ; qualité de la mémoire mesurée.",
    "Mémoire nationale enrichie en continu par les retours d'exécution et d'expérience, règles de conservation et de déclassification arrêtées par l'institution, gestionnaire de la mémoire désigné.",
  ],
  CS04: [
    "Recherche manuelle dans des dossiers et des mémoires individuelles ; plusieurs heures pour reconstituer une situation.",
    "Recherche par mots-clés dans des bases distinctes ; aucune vue territoriale consolidée.",
    "Périmètres d'accès, sources autorisées et formats de restitution définis ; référentiels géographiques normalisés.",
    "Recherche multi-sources en langage naturel, contexte temporel, analyse territoriale et restitution qualifiée portées par la plateforme (CS04.1 à CS04.6).",
    "Relations, contradictions et évolutions détectées automatiquement ; temps de réponse et part de faits confirmés suivis.",
    "Compréhension en secondes sur l'ensemble du fonds autorisé, cartes de situation vivantes, assistance IA souveraine sous contrôle humain (CS09.5).",
  ],
  CS05: [
    "Vigilance dépendante des individus ; signaux traités après coup ; alertes par téléphone.",
    "Tableaux de suivi et alertes manuelles ; aucune situation de référence.",
    "Périmètres de veille, situation de référence, seuils, circuits d'alerte et rôles de permanence définis.",
    "Surveillance continue, détection, hypothèses, confirmation humaine et traitement des alertes portés par la plateforme (CS05.1 à CS05.6).",
    "Anomalies, récurrences et corrélations multi-source détectées automatiquement ; faux positifs mesurés, seuils réglés en conséquence.",
    "Vigilance nationale continue, règles de détection entretenues par le retour d'expérience (CS10), toute alerte confirmée par un humain avant engagement.",
  ],
  CS06: [
    "Produits rédigés à la main, formats variables selon les unités, consolidation en plusieurs jours.",
    "Modèles bureautiques partagés ; consolidation manuelle des sources.",
    "Catalogue institutionnel des produits, gabarits, circuit de validation et règles de classification définis.",
    "Déclenchement, consolidation, analyse, projet sourcé, contrôle et publication portés par la plateforme (CS06.1 à CS06.6).",
    "Génération assistée, contrôle automatique de la cohérence et des sources, publication dans les délais mesurée.",
    "Production nationale consolidée en quelques heures, chaque fait vérifiable jusqu'à sa source, responsabilité éditoriale et classification garanties.",
  ],
  CS07: [
    "Décisions prises sur briefings oraux et documents épars ; motifs non conservés.",
    "Dossiers de décision bureautiques, sans consolidation ni scénarios comparés.",
    "Format du dossier de décision, critères d'évaluation et chaîne d'arbitrage définis.",
    "Consolidation, évaluation multicritère, scénarios, dossier et diffusion de la décision portés par la plateforme (CS07.1 à CS07.6) ; décision humaine préservée.",
    "Situations consolidées automatiquement, scénarios comparés systématiquement, délai et complétude des dossiers suivis.",
    "Historique des décisions et de leurs motifs exploité pour les décisions suivantes ; la plateforme prépare et le commandement tranche.",
  ],
  CS08: [
    "Ordres transmis par téléphone ou messagerie ; suivi manuel ; disponibilité des moyens constatée au moment de l'action.",
    "Tableaux de suivi partagés ; comptes rendus bureautiques.",
    "Format des ordres de tâche, responsabilités, échéances, seuils d'escalade et référentiel des moyens définis.",
    "Décomposition, dotation, transmission, suivi, validation et compte rendu portés par la plateforme (CS08.1 à CS08.6).",
    "Écarts et blocages détectés automatiquement, disponibilité des moyens anticipée, délais tenus mesurés.",
    "Continuité complète de la décision à son effet, situation opérationnelle mise à jour au fil de l'exécution, pannes et ruptures anticipées par l'analyse des récurrences.",
  ],
  CS09: [
    "Droits gérés localement ; diffusion laissée à l'appréciation de chacun ; aucune trace exploitable.",
    "Comptes et mots de passe par application ; journaux partiels et dispersés.",
    "Politique de classification, habilitations, besoin d'en connaître, règles de journalisation et de traitement des incidents définies.",
    "Cycle de vie des habilitations, contrôle d'accès, diffusion contrôlée, audit, traitement des incidents, contrôle de l'IA et homologation des agents, continuité et reprise de la plateforme portés par la plateforme (CS09.1 à CS09.6).",
    "Décisions d'accès explicables et révocation automatique, périmètre exposé reconstitué en minutes, politiques vérifiées automatiquement.",
    "Chiffrement de bout en bout (CS09.7), prévention des fuites d'information, neutralisation d'un terminal compromis, durées d'interruption admissibles fixées par l'institution, chaîne de responsabilité immuable.",
  ],
  CS10: [
    "Enseignements oraux, perdus au changement de personnel.",
    "Rapports de fin de mission archivés, rarement exploités.",
    "Format du retour d'expérience, circuit de validation institutionnelle et indicateurs de pilotage définis.",
    "Collecte des résultats, analyse, validation, évolution des référentiels et diffusion portés par la plateforme (CS10.1 à CS10.6).",
    "Indicateurs des vingt-cinq logigrammes exploités systématiquement ; récurrences et faux positifs analysés ; améliorations déployées mesurées.",
    "Amélioration continue institutionnalisée : référentiels, règles et modèles nationaux entretenus par l'institution elle-même, sans automatisation incontrôlée.",
  ],
};

module.exports = { FICHES, GARANTIES, ACONF, NIVEAUX, MATURITE };
