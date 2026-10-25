'use strict';
/**
 * SENTINEL DEFENSE — Diagnostic terrain de la Phase 0 : cadre administratif et éthique.
 * Modèles à compléter (champs entre crochets) : aucun nom, aucun lieu, aucune unité réelle.
 */

const LETTRE = {
  titre: 'Lettre d\'introduction de l\'équipe d\'enquête',
  usage: 'Signée par l\'autorité qui mandate le diagnostic ; remise au chef de chaque site avant la visite.',
  texte: [
    '[Institution], [Direction ou service mandant]',
    'À l\'attention du chef de [Code ou désignation du site]',
    'Objet : diagnostic des pratiques documentaires, Phase 0 du programme SENTINEL DEFENSE',
    'Dans le cadre de la Phase 0 du programme SENTINEL DEFENSE, l\'institution conduit un diagnostic des pratiques de production, de transmission, de validation et d\'archivage des documents opérationnels. Ce diagnostic vise à concevoir des outils adaptés aux conditions réelles du terrain.',
    'L\'équipe d\'enquête conduite par [Fonction du responsable du diagnostic] se présentera le [Date] pour une visite de [Durée]. Elle souhaite rencontrer les personnels concernés, observer le parcours d\'un document et, avec votre accord, numériser un échantillon de documents selon les règles de confidentialité de l\'institution.',
    'Les échanges sont anonymes : aucun nom n\'est relevé, les propos sont rapportés par fonction. Aucune information classifiée n\'est demandée. Les documents numérisés restent sous la garde de l\'institution.',
    'Je vous remercie de désigner un point focal et de faciliter le travail de l\'équipe.',
    '[Fonction du signataire], [Date], [Signature et cachet]',
  ],
};

const NOTE_INFO = {
  titre: 'Note d\'information des participants',
  usage: 'Lue ou remise à chaque participant avant un questionnaire, un entretien, un groupe ou une observation.',
  texte: [
    'Pourquoi cette enquête ? L\'institution prépare des outils numériques pour la production et la circulation des documents opérationnels. Pour qu\'ils soient utiles, elle a besoin de comprendre comment vous travaillez réellement.',
    'Ce que l\'on vous demande : répondre à des questions sur votre façon de travailler, ou nous laisser observer le parcours d\'un document. On ne vous demande pas le contenu des documents.',
    'Votre participation est volontaire. Vous pouvez refuser de répondre à une question, ou arrêter à tout moment, sans aucune conséquence.',
    'Anonymat : votre nom n\'est noté nulle part. Vos réponses sont rapportées par fonction et regroupées avec celles des autres participants. Aucun résultat ne permettra de vous identifier.',
    'Vos données sont traitées conformément à [référence du texte national sur la protection des données à caractère personnel], conservées le temps de la Phase 0 et accessibles à la seule équipe d\'enquête.',
    'Pour toute question : [Fonction et contact du responsable du diagnostic].',
  ],
  consentement: ['Le participant a reçu l\'information ci-dessus.', 'Il accepte de participer.', 'Il accepte une prise de notes (et, pour un groupe, un enregistrement audio si le groupe l\'accepte).',
    'Enregistré par l\'enquêteur [Code enquêteur], le [Date], sur le site [Code du site] : consentement oral, sans nom.'],
};

const ENGAGEMENT = {
  titre: 'Engagement de confidentialité de l\'enquêteur',
  usage: 'Signé par chaque membre de l\'équipe avant la formation.',
  texte: [
    'Je soussigné(e), [Nom de l\'enquêteur], membre de l\'équipe du diagnostic terrain de la Phase 0 du programme SENTINEL DEFENSE, m\'engage à :',
    'garder secrète toute information dont j\'aurai connaissance pendant l\'enquête, y compris après sa fin ;',
    'ne relever aucun nom de participant et ne rapporter les propos que par fonction ;',
    'ne copier, photographier ni emporter aucun document en dehors de la procédure de numérisation autorisée ;',
    'conserver les données d\'enquête uniquement sur les équipements fournis, chiffrés, et les remettre à la fin de chaque mission ;',
    'signaler sans délai toute perte d\'équipement, de document ou de données au responsable du diagnostic ;',
    'respecter les consignes de sécurité des sites visités.',
    'Fait à [Lieu], le [Date]. Signature.',
  ],
};

const PROTOCOLE = [
  ['Données recueillies', 'Questionnaires anonymes (niveau, type de site, fonction, réponses) ; notes d\'entretien et de groupe sans nom ; chronologies d\'observation ; images des documents authentiques et leurs métadonnées ; fiches d\'inventaire.'],
  ['Données exclues', 'Noms, matricules, contacts, photographies de personnes, contenu classifié non autorisé.'],
  ['Anonymisation', 'Chaque site reçoit un code ; chaque participant est décrit par sa fonction ; les citations sont reformulées si elles permettent d\'identifier une personne.'],
  ['Documents authentiques', 'Numérisation sur place avec l\'accord de l\'autorité compétente ; registre de l\'échantillon (code, type, date, site) ; bordereau de chaîne de garde à chaque transfert ; originaux jamais emportés.'],
  ['Stockage', 'Terminaux et supports chiffrés ; serveur de l\'institution ou du Lab souverain ; aucune donnée sur un service extérieur.'],
  ['Accès', 'Équipe d\'enquête nommément autorisée ; images des documents authentiques réservées aux personnes habilitées.'],
  ['Durée de conservation', 'Données d\'enquête : durée de la Phase 0, puis destruction ou versement selon la décision de l\'institution. Corpus documentaire : selon les règles de l\'institution.'],
  ['Incident', 'Perte ou fuite signalée sans délai au responsable du diagnostic et à l\'autorité de sécurité ; procès-verbal ; mesures conservatoires.'],
  ['Validation', 'Protocole validé par l\'autorité de sécurité avant la première visite.'],
];

const MANUEL = [
  { titre: 'Votre rôle', points: ['Recueillir des faits sur les pratiques réelles, sans juger ni conseiller.', 'Respecter l\'anonymat, la confidentialité et les consignes du site.', 'Rapporter chaque jour au responsable du diagnostic.'] },
  { titre: 'Avant la visite', points: ['Vérifier le mandat, la lettre d\'introduction et le contact du point focal.', 'Charger le formulaire numérique sur le terminal, tester la saisie hors ligne.', 'Préparer les guides, les grilles d\'observation, les fiches de collecte et d\'inventaire, le registre de l\'échantillon.', 'Vérifier batteries, chargeurs, supports chiffrés.'] },
  { titre: 'À l\'arrivée', points: ['Se présenter au chef du site avec la lettre ; convenir du programme avec le point focal.', 'Rappeler l\'objet, l\'anonymat et le caractère volontaire.', 'Repérer le flux à observer et les personnes à rencontrer.'] },
  { titre: 'Le questionnaire', points: ['Lire la note d\'information ; noter le consentement oral sans nom.', 'Lire les questions telles qu\'écrites ; ne pas suggérer de réponse.', '« Ne sait pas » est une réponse valable.', 'Saisir le code du site attribué par l\'équipe.'] },
  { titre: 'L\'entretien', points: ['Suivre le guide de la population concernée, dans l\'ordre de la conversation.', 'Demander toujours un exemple récent et précis.', 'Utiliser les relances quand la réponse reste générale.', 'Noter les propos par fonction ; relire ses notes le soir même.'] },
  { titre: 'Le groupe de discussion', points: ['Aucun supérieur hiérarchique présent.', 'Un animateur, un rapporteur ; enregistrement seulement si le groupe l\'accepte.', 'Faire parler chacun ; ne pas trancher les désaccords.'] },
  { titre: 'L\'observation', points: ['Ne pas intervenir dans le travail observé.', 'Noter l\'heure de chaque étape, l\'acteur par sa fonction, le support, les attentes et leur motif, les recopies, les pertes d\'information.', 'Rapprocher chaque étape de celle du logigramme de référence et noter l\'écart.'] },
  { titre: 'La collecte documentaire', points: ['Numériser seulement avec l\'accord du chef du site et selon l\'autorisation.', 'Renseigner les métadonnées : type, date, qualité de l\'écriture, complétude, lisibilité, niveau de structuration.', 'Inscrire chaque document au registre ; remplir le bordereau de chaîne de garde.', 'Ne jamais emporter un original.'] },
  { titre: 'L\'inventaire du site', points: ['Relever équipements (présent, partagé, hors service), énergie et secours, connectivité mesurée et coupures pendant la visite.'] },
  { titre: 'En fin de journée', points: ['Synchroniser le formulaire numérique dès qu\'un réseau autorisé est disponible.', 'Contrôler les saisies du jour ; compléter les notes.', 'Transmettre le compte rendu de journée au responsable du diagnostic.'] },
  { titre: 'Incidents', points: ['Refus, tension ou incident de sécurité : interrompre, se retirer, prévenir le point focal et le responsable.', 'Perte d\'équipement ou de document : signalement immédiat (protocole de traitement des données).'] },
];

module.exports = { LETTRE, NOTE_INFO, ENGAGEMENT, PROTOCOLE, MANUEL };
