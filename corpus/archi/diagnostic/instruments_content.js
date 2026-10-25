'use strict';
/**
 * SENTINEL DEFENSE — Diagnostic terrain de la Phase 0 : instruments d'enquête.
 *
 * Source unique du questionnaire (Word et formulaire numérique XLSForm), des guides d'entretien, du guide du
 * groupe de discussion et de la grille d'observation directe. Chaque question renvoie à une ou plusieurs
 * hypothèses du registre (hyp). Aucune donnée nominative n'est recueillie : niveau, type de site, catégorie de
 * fonction et code de site anonyme seulement.
 */

// ------------------------------------------------------------------ listes de choix (questionnaire)
const CHOIX = {
  niveau: [['N1', 'Unité opérationnelle'], ['N2', 'Échelon intermédiaire'], ['N3', 'Analyse et renseignement'], ['N4', 'Ministère et état-major']],
  site: [['U', 'Urbain'], ['P', 'Périurbain'], ['R', 'Rural'], ['Z', 'Zone militaire'], ['C', 'Direction centrale et état-major']],
  fonction: [['redacteur', 'Rédacteur ou agent en unité'], ['chef', 'Chef de poste ou d\'unité'], ['transmission', 'Opérateur de transmission ou secrétariat'],
    ['cadre', 'Cadre d\'échelon ou responsable de cellule'], ['analyste', 'Analyste'], ['archiviste', 'Archiviste'], ['securite', 'Officier de sécurité ou responsable de la diffusion'],
    ['technique', 'Responsable informatique ou technique'], ['autorite', 'Autorité de l\'état-major ou du ministère'], ['autre', 'Autre']],
  anciennete: [['m1', 'Moins d\'un an'], ['a1_3', 'De 1 à 3 ans'], ['a3_10', 'De 3 à 10 ans'], ['p10', 'Plus de 10 ans']],
  frequence: [['toujours', 'Toujours'], ['souvent', 'Souvent'], ['parfois', 'Parfois'], ['rarement', 'Rarement'], ['jamais', 'Jamais'], ['nsp', 'Ne sait pas']],
  ouinon: [['oui', 'Oui'], ['non', 'Non'], ['nsp', 'Ne sait pas']],
  delai: [['h1', 'Moins d\'une heure'], ['h1_6', 'De 1 à 6 heures'], ['h6_24', 'De 6 à 24 heures'], ['j1_3', 'De 1 à 3 jours'], ['p3j', 'Plus de 3 jours'], ['nsp', 'Ne sait pas']],
  duree_tache: [['m15', 'Moins de 15 minutes'], ['m15_60', 'De 15 minutes à 1 heure'], ['h1_3', 'De 1 à 3 heures'], ['p3h', 'Plus de 3 heures'], ['nsp', 'Ne sait pas']],
  part: [['aucun', 'Aucun'], ['peu', 'Une petite partie'], ['moitie', 'Environ la moitié'], ['plupart', 'La plupart'], ['nsp', 'Ne sait pas']],
  support: [['manuscrit', 'Manuscrit sur papier'], ['imprime', 'Saisi puis imprimé'], ['numerique', 'Saisi et transmis sous forme numérique'], ['oral', 'Oral, sans écrit']],
  documents: [['bulletin', 'Bulletin quotidien'], ['cro', 'Compte rendu opérationnel'], ['incident', 'Rapport d\'incident'], ['pv', 'Procès-verbal ou note circonstanciée'],
    ['registre', 'Registre ou cahier de consigne'], ['synthese', 'Rapport de synthèse'], ['tableau', 'Tableau de situation'], ['autre', 'Autre']],
  declencheurs: [['incident', 'Incident'], ['observation', 'Observation'], ['logistique', 'Besoin logistique'], ['renseignement', 'Fait de renseignement'],
    ['ordre', 'Demande ou ordre de la hiérarchie'], ['periodique', 'Échéance périodique'], ['autre', 'Autre']],
  canaux: [['papier', 'Écrit sur papier'], ['telephone', 'Téléphone'], ['radio', 'Radio'], ['messagerie', 'SMS ou messagerie'], ['courriel', 'Courriel'],
    ['photo', 'Photo'], ['personne', 'De vive voix'], ['autre', 'Autre']],
  destinataires: [['chef', 'Chef de poste ou d\'unité'], ['echelon', 'Échelon intermédiaire'], ['analyse', 'Structure d\'analyse'], ['etatmajor', 'État-major'], ['autre', 'Autre']],
  valideurs: [['auteur', 'L\'auteur lui-même'], ['chef', 'Chef de poste ou d\'unité'], ['cadre', 'Cadre d\'échelon'], ['autorite', 'Autorité supérieure'], ['personne', 'Personne'], ['nsp', 'Ne sait pas']],
  causes_blocage: [['surcharge', 'Surcharge de travail'], ['moyens', 'Absence de moyens de transmission'], ['arbitrage', 'Décision de la hiérarchie'], ['lenteur', 'Lenteur du circuit'],
    ['interet', 'Intérêt jugé faible'], ['securite', 'Raison de sécurité'], ['autre', 'Autre']],
  conservation: [['bureau', 'Dans le bureau'], ['local', 'Local d\'archives'], ['numerique', 'Sur ordinateur ou disque'], ['autre_site', 'Sur un autre site'], ['nsp', 'Ne sait pas']],
  causes_perte: [['humidite', 'Humidité ou insectes'], ['perte', 'Perte'], ['destruction', 'Destruction'], ['demenagement', 'Déménagement'], ['classement', 'Mauvais classement'], ['autre', 'Autre']],
  demande: [['oral', 'Oralement'], ['note', 'Par note écrite'], ['message', 'Par message'], ['reunion', 'En réunion'], ['autre', 'Autre']],
  alerte: [['radio', 'Radio'], ['telephone', 'Téléphone'], ['messager', 'Messager'], ['ecrit', 'Compte rendu écrit'], ['autre', 'Autre']],
  cr_alerte: [['delai_ecrit', 'Oui, dans un délai fixé par écrit'], ['sans_delai', 'Oui, sans délai fixé'], ['non', 'Non'], ['nsp', 'Ne sait pas']],
  equipement: [['absent', 'Absent'], ['panne', 'Présent mais hors service'], ['partage', 'Présent et partagé'], ['individuel', 'Présent et individuel']],
  secours: [['groupe', 'Groupe électrogène'], ['onduleur', 'Onduleur'], ['solaire', 'Panneaux solaires'], ['aucun', 'Aucun'], ['autre', 'Autre']],
  sans_reseau: [['jamais', 'Jamais'], ['h6', 'Moins de 6 heures'], ['h6_24', 'De 6 à 24 heures'], ['j1_7', 'De 1 à 7 jours'], ['p7', 'Plus de 7 jours'], ['nsp', 'Ne sait pas']],
  hors_ligne: [['attente', 'On attend le retour du réseau'], ['papier', 'On consigne sur papier'], ['memoire', 'On retient de mémoire'], ['deplacement', 'Quelqu\'un se déplace'], ['autre', 'Autre']],
  outils: [['tableur', 'Tableur'], ['traitement', 'Traitement de texte'], ['messagerie', 'Messagerie'], ['logiciel_metier', 'Logiciel métier'], ['aucun', 'Aucun'], ['autre', 'Autre']],
  adoption: [['temps', 'Gain de temps'], ['simple', 'Simplicité'], ['hors_ligne', 'Fonctionne sans réseau'], ['securite', 'Sécurité des informations'], ['formation', 'Formation et assistance'], ['autre', 'Autre']],
  refus: [['lent', 'Lenteur'], ['complexe', 'Complexité'], ['reseau', 'Dépendance au réseau'], ['controle', 'Crainte d\'être contrôlé'], ['support', 'Absence d\'assistance'], ['autre', 'Autre']],
  tracabilite: [['protection', 'Plutôt une protection'], ['controle', 'Plutôt un contrôle'], ['deux', 'Les deux'], ['nsp', 'Ne sait pas']],
  aisance: [['1', 'Très peu à l\'aise'], ['2', 'Peu à l\'aise'], ['3', 'Moyennement à l\'aise'], ['4', 'À l\'aise'], ['5', 'Très à l\'aise']],
};

// ------------------------------------------------------------------ questionnaire
// type : select_one | select_multiple | integer | text ; choix : clé de CHOIX ; niveaux : où la question est posée
const TOUS = ['N1', 'N2', 'N3', 'N4'];
const SECTIONS = [
  ['A', 'Identification (aucun nom)'], ['B', 'Production des documents'], ['C', 'Transmission et validation'], ['D', 'Réception, consolidation et qualité'],
  ['E', 'Archives'], ['F', 'Besoins de renseignement, produits et diffusion'], ['G', 'Alerte et danger immédiat'], ['H', 'Équipements, réseau et énergie'],
  ['I', 'Accès et sensibilité'], ['J', 'Outils et conditions d\'adoption'],
];
const Q = (id, section, texte, type, choix, niveaux, hyp, extra = {}) => ({ id, section, texte, type, choix, niveaux, hyp, ...extra });
const QUESTIONS = [
  Q('A1', 'A', 'À quel niveau travaillez-vous ?', 'select_one', 'niveau', TOUS, [], { requis: true }),
  Q('A2', 'A', 'Dans quel type de site ?', 'select_one', 'site', TOUS, [], { requis: true }),
  Q('A3', 'A', 'Quelle est votre fonction ?', 'select_one', 'fonction', TOUS, [], { requis: true }),
  Q('A4', 'A', 'Depuis combien de temps occupez-vous cette fonction ?', 'select_one', 'anciennete', TOUS, []),
  Q('A5', 'A', 'Code du site (attribué par l\'équipe d\'enquête)', 'text', null, TOUS, [], { requis: true }),

  Q('B1', 'B', 'Quels documents rédigez-vous ?', 'select_multiple', 'documents', ['N1', 'N2'], ['H02']),
  Q('B2', 'B', 'Sur quel support rédigez-vous le plus souvent un compte rendu ?', 'select_one', 'support', ['N1', 'N2'], ['H01']),
  Q('B3', 'B', 'Existe-t-il un format officiel pour vos comptes rendus ?', 'select_one', 'ouinon', ['N1', 'N2'], ['H02']),
  Q('B4', 'B', 'Ce format officiel est-il utilisé ?', 'select_one', 'frequence', ['N1', 'N2'], ['H02'], { si: "${B3} = 'oui'" }),
  Q('B5', 'B', 'Quels événements déclenchent la rédaction d\'un compte rendu ?', 'select_multiple', 'declencheurs', ['N1', 'N2'], ['H03']),
  Q('B6', 'B', 'Une consigne écrite précise-t-elle quand rédiger un compte rendu ?', 'select_one', 'ouinon', ['N1', 'N2'], ['H03']),
  Q('B7', 'B', 'Combien de temps s\'écoule habituellement entre un fait et la rédaction de son compte rendu ?', 'select_one', 'delai', ['N1'], ['H01', 'H09']),
  Q('B8', 'B', 'Combien de comptes rendus rédigez-vous par semaine, environ ?', 'integer', null, ['N1', 'N2'], ['H13']),
  Q('B9', 'B', 'Combien de temps vous faut-il pour rédiger un compte rendu ?', 'select_one', 'duree_tache', ['N1', 'N2'], ['H13']),
  Q('B10', 'B', 'Par quels canaux l\'information circule-t-elle dans votre travail ?', 'select_multiple', 'canaux', ['N1', 'N2'], ['H04']),
  Q('B11', 'B', 'Arrive-t-il qu\'une information transmise ne soit jamais écrite ?', 'select_one', 'frequence', ['N1', 'N2'], ['H04']),

  Q('C1', 'C', 'À qui transmettez-vous vos comptes rendus ?', 'select_multiple', 'destinataires', ['N1', 'N2'], ['H07']),
  Q('C2', 'C', 'Par quels moyens les transmettez-vous ?', 'select_multiple', 'canaux', ['N1', 'N2'], ['H07', 'H12']),
  Q('C3', 'C', 'Un compte rendu est-il recopié, résumé ou reformulé avant d\'être transmis ?', 'select_one', 'frequence', ['N1', 'N2', 'N3'], ['H05']),
  Q('C4', 'C', 'Combien de fois une même information est-elle réécrite avant d\'arriver à l\'échelon supérieur, environ ?', 'integer', null, ['N1', 'N2'], ['H05']),
  Q('C5', 'C', 'Recevez-vous une confirmation que votre compte rendu est bien arrivé ?', 'select_one', 'frequence', ['N1', 'N2'], ['H08']),
  Q('C6', 'C', 'Combien de temps faut-il habituellement pour qu\'un compte rendu arrive à l\'échelon supérieur ?', 'select_one', 'delai', ['N1', 'N2'], ['H09', 'H12']),
  Q('C7', 'C', 'Qui valide un compte rendu avant sa transmission ?', 'select_multiple', 'valideurs', ['N1', 'N2', 'N3'], ['H06']),
  Q('C8', 'C', 'Des critères écrits précisent-ils ce qui doit être vérifié avant validation ?', 'select_one', 'ouinon', ['N1', 'N2', 'N3'], ['H06']),
  Q('C9', 'C', 'Arrive-t-il que des documents restent sur place sans être transmis ?', 'select_one', 'frequence', ['N1', 'N2'], ['H11']),
  Q('C10', 'C', 'Pour quelles raisons ?', 'select_multiple', 'causes_blocage', ['N1', 'N2'], ['H11'], { si: "${C9} != 'jamais' and ${C9} != 'nsp'" }),
  Q('C11', 'C', 'Combien de temps attend-on habituellement une validation ou une signature ?', 'select_one', 'delai', ['N1', 'N2', 'N3'], ['H10']),

  Q('D1', 'D', 'Combien de documents recevez-vous par semaine, environ ?', 'integer', null, ['N2', 'N3'], ['H13']),
  Q('D2', 'D', 'Quelle part des documents reçus est incomplète (date, lieu, unité ou type d\'événement manquant) ?', 'select_one', 'part', ['N2', 'N3'], ['H14']),
  Q('D3', 'D', 'Recevez-vous le même fait de plusieurs sources ?', 'select_one', 'frequence', ['N2', 'N3'], ['H15']),
  Q('D4', 'D', 'Comment repérez-vous qu\'un fait a déjà été signalé ?', 'text', null, ['N2', 'N3'], ['H15']),
  Q('D5', 'D', 'Les abréviations ou les noms de lieux et d\'unités vous posent-ils des difficultés de compréhension ?', 'select_one', 'frequence', ['N2', 'N3'], ['H16']),
  Q('D6', 'D', 'Le volume de documents varie-t-il selon la saison ou les événements ?', 'select_one', 'ouinon', ['N2', 'N3'], ['H13']),

  Q('E1', 'E', 'Où les documents opérationnels sont-ils conservés ?', 'select_multiple', 'conservation', ['N2', 'N3'], ['H19']),
  Q('E2', 'E', 'Existe-t-il un plan de classement commun ?', 'select_one', 'ouinon', ['N2', 'N3'], ['H19']),
  Q('E3', 'E', 'Une règle écrite fixe-t-elle la durée de conservation des documents ?', 'select_one', 'ouinon', ['N2', 'N3'], ['H19']),
  Q('E4', 'E', 'Combien de temps faut-il pour retrouver un document de plus d\'un an ?', 'select_one', 'duree_tache', ['N2', 'N3'], ['H17']),
  Q('E5', 'E', 'Arrive-t-il qu\'un document recherché soit introuvable ou illisible ?', 'select_one', 'frequence', ['N2', 'N3'], ['H18']),
  Q('E6', 'E', 'Pour quelles raisons ?', 'select_multiple', 'causes_perte', ['N2', 'N3'], ['H18'], { si: "${E5} != 'jamais' and ${E5} != 'nsp'" }),

  Q('F1', 'F', 'Comment les demandes de renseignement vous parviennent-elles ?', 'select_multiple', 'demande', ['N3', 'N4'], ['H20']),
  Q('F2', 'F', 'Les demandes sont-elles enregistrées dans un registre ?', 'select_one', 'ouinon', ['N3', 'N4'], ['H20']),
  Q('F3', 'F', 'Avant de lancer une recherche, vérifie-t-on ce que l\'on sait déjà ?', 'select_one', 'frequence', ['N3'], ['H21']),
  Q('F4', 'F', 'Une demande est-elle formellement close quand la réponse est remise ?', 'select_one', 'ouinon', ['N3', 'N4'], ['H22']),
  Q('F5', 'F', 'Participez-vous à la rédaction du bulletin quotidien ?', 'select_one', 'ouinon', ['N2', 'N3'], ['H24']),
  Q('F6', 'F', 'Combien de temps y consacrez-vous par édition ?', 'select_one', 'duree_tache', ['N2', 'N3'], ['H24'], { si: "${F5} = 'oui'" }),
  Q('F7', 'F', 'L\'heure de remise du bulletin est-elle tenue ?', 'select_one', 'frequence', ['N2', 'N3'], ['H24'], { si: "${F5} = 'oui'" }),
  Q('F8', 'F', 'La liste des destinataires d\'un document est-elle revue à chaque diffusion ?', 'select_one', 'ouinon', ['N3', 'N4'], ['H25']),
  Q('F9', 'F', 'Peut-on savoir qui a consulté un document diffusé ?', 'select_one', 'ouinon', ['N3', 'N4'], ['H26']),
  Q('F10', 'F', 'Le bulletin passe-t-il par une validation de sécurité distincte de sa relecture ?', 'select_one', 'ouinon', ['N2', 'N3'], ['H43'], { si: "${F5} = 'oui'" }),

  Q('G1', 'G', 'Face à un danger immédiat, par quel moyen prévenez-vous d\'abord ?', 'select_one', 'alerte', ['N1', 'N2'], ['H28']),
  Q('G2', 'G', 'Un compte rendu écrit suit-il l\'alerte ?', 'select_one', 'cr_alerte', ['N1', 'N2'], ['H28']),
  Q('G3', 'G', 'L\'ordre des personnes à prévenir est-il écrit ?', 'select_one', 'ouinon', ['N1', 'N2'], ['H29']),

  Q('H1', 'H', 'Ordinateur', 'select_one', 'equipement', ['N1', 'N2'], ['H31'], { groupe: 'Quels équipements sont disponibles pour votre travail ?' }),
  Q('H2', 'H', 'Imprimante', 'select_one', 'equipement', ['N1', 'N2'], ['H31'], { groupe: 'Quels équipements sont disponibles pour votre travail ?' }),
  Q('H3', 'H', 'Scanner', 'select_one', 'equipement', ['N1', 'N2'], ['H31'], { groupe: 'Quels équipements sont disponibles pour votre travail ?' }),
  Q('H4', 'H', 'Smartphone ou tablette', 'select_one', 'equipement', ['N1', 'N2'], ['H31'], { groupe: 'Quels équipements sont disponibles pour votre travail ?' }),
  Q('H5', 'H', 'Combien d\'heures par jour l\'électricité est-elle disponible, en moyenne ?', 'integer', null, ['N1', 'N2'], ['H32'], { contrainte: '. >= 0 and . <= 24' }),
  Q('H6', 'H', 'Quels moyens de secours existent ?', 'select_multiple', 'secours', ['N1', 'N2'], ['H32']),
  Q('H7', 'H', 'Le réseau mobile est-il disponible sur le site ?', 'select_one', 'frequence', ['N1', 'N2'], ['H33']),
  Q('H8', 'H', 'Le site dispose-t-il d\'un accès Internet fixe ?', 'select_one', 'ouinon', ['N1', 'N2'], ['H33']),
  Q('H9', 'H', 'Le mois dernier, combien de temps au plus êtes-vous resté sans réseau ?', 'select_one', 'sans_reseau', ['N1'], ['H34']),
  Q('H10', 'H', 'Que faites-vous de l\'information quand il n\'y a pas de réseau ?', 'select_multiple', 'hors_ligne', ['N1'], ['H34']),

  Q('I1', 'I', 'Une règle écrite précise-t-elle qui peut consulter quels documents ?', 'select_one', 'ouinon', ['N2', 'N3', 'N4'], ['H35']),
  Q('I2', 'I', 'Les documents portent-ils une mention de classification ?', 'select_one', 'frequence', ['N1', 'N2', 'N3'], ['H37']),
  Q('I3', 'I', 'La fiabilité d\'une source est-elle appréciée selon une méthode écrite ?', 'select_one', 'ouinon', ['N2', 'N3'], ['H38']),

  Q('J1', 'J', 'Quels outils numériques utilisez-vous dans votre travail ?', 'select_multiple', 'outils', TOUS, ['H40']),
  Q('J2', 'J', 'Avez-vous connu un outil numérique abandonné dans votre service ?', 'select_one', 'ouinon', TOUS, ['H40']),
  Q('J3', 'J', 'Qu\'est-ce qui vous ferait adopter un nouvel outil ? (trois choix au plus)', 'select_multiple', 'adoption', ['N1', 'N2', 'N3'], ['H39'], { contrainte: 'count-selected(.) <= 3' }),
  Q('J4', 'J', 'Qu\'est-ce qui vous le ferait refuser ? (trois choix au plus)', 'select_multiple', 'refus', ['N1', 'N2', 'N3'], ['H39'], { contrainte: 'count-selected(.) <= 3' }),
  Q('J5', 'J', 'Une trace de chaque action enregistrée par un outil serait pour vous :', 'select_one', 'tracabilite', ['N1', 'N2'], ['H41']),
  Q('J6', 'J', 'Comment évaluez-vous votre aisance avec les outils numériques ?', 'select_one', 'aisance', ['N1', 'N2', 'N3'], ['H42']),
];

// ------------------------------------------------------------------ guides d'entretien
const INTRO_ENTRETIEN = [
  'Présentation de l\'enquêteur et du mandat de l\'institution ; objet de l\'entretien : comprendre les pratiques réelles pour concevoir un outil adapté.',
  'Anonymat : aucun nom ne sera noté ; les propos sont rapportés par fonction. Droit de ne pas répondre ou d\'interrompre.',
  'Aucune information classifiée n\'est demandée : on parle de la façon de travailler ; le contenu des documents n\'est pas demandé.',
];
const T = (titre, questions) => ({ titre, questions });
const q = (texte, hyp, relances = []) => ({ texte, hyp, relances });
const GUIDES = [
  { id: 'E1', population: 'Chefs de poste et chefs d\'unité', niveaux: ['N1'], themes: [
    T('Naissance des comptes rendus', [q('Racontez-moi le dernier compte rendu rédigé dans votre unité : qu\'est-ce qui l\'a déclenché, qui l\'a rédigé, sur quel support ?', ['H01', 'H03'], ['Y a-t-il un modèle ?', 'Que se passe-t-il quand le rédacteur habituel est absent ?']),
      q('Utilisez-vous un format officiel ? D\'où vient-il ?', ['H02'], ['Les unités voisines utilisent-elles le même ?']),
      q('Quelles informations passent par téléphone, radio ou messagerie sans jamais être écrites ?', ['H04'], ['Que deviennent-elles ensuite ?'])]),
    T('Transmission et validation', [q('Que devient le compte rendu une fois rédigé, jusqu\'à l\'échelon supérieur ?', ['H05', 'H07'], ['Est-il recopié ou résumé ?', 'Que perd-il en route ?']),
      q('Qui valide, et sur quoi porte la vérification ?', ['H06']), q('Savez-vous si votre compte rendu est bien arrivé ?', ['H08']),
      q('Des documents restent-ils dans l\'unité sans être transmis ? Pourquoi ?', ['H11'])]),
    T('Danger immédiat', [q('Racontez la dernière situation de danger immédiat : qui avez-vous prévenu, comment, dans quel ordre ?', ['H28', 'H29'], ['Un écrit a-t-il suivi ? Dans quel délai ?'])]),
    T('Moyens', [q('Avec quels équipements travaillez-vous, et que se passe-t-il quand l\'électricité ou le réseau manque ?', ['H31', 'H34'])]),
    T('Outils', [q('Quels outils ont déjà été essayés dans votre unité, et qu\'en est-il resté ?', ['H40']), q('Qu\'attendriez-vous d\'un nouvel outil ? Qu\'est-ce qui vous inquiéterait ?', ['H39', 'H41'])]),
  ] },
  { id: 'E2', population: 'Cadres d\'échelon intermédiaire et responsables de cellule', niveaux: ['N2'], themes: [
    T('Réception et consolidation', [q('Décrivez comment vous recevez et consolidez les comptes rendus des unités.', ['H05', 'H07', 'H13'], ['Combien en recevez-vous ?', 'Que recopiez-vous ?']),
      q('Quelles informations manquent le plus souvent ?', ['H14']), q('Comment repérez-vous qu\'un même fait vous arrive de plusieurs sources ?', ['H15']),
      q('Quels noms de lieux ou abréviations posent problème ?', ['H16'])]),
    T('Validation et délais', [q('Qui valide à votre niveau, et combien de temps prend une validation ?', ['H06', 'H10']), q('Où se trouvent les principaux retards entre le fait et la décision ?', ['H09', 'H12'])]),
    T('Bulletin et produits', [q('Comment le bulletin est-il produit à votre niveau ? Combien de temps cela prend-il ?', ['H24'])]),
    T('Alerte', [q('Qui est de permanence, et comment sait-on qui prévenir ?', ['H29']), q('Que devient une alerte qui se révèle fausse ?', ['H30'])]),
    T('Sources et accès', [q('Comment jugez-vous de la fiabilité d\'une source ou d\'une unité ?', ['H38']), q('Qui peut consulter quoi, et la règle est-elle écrite ?', ['H35'])]),
    T('Outils et changement', [q('Quels outils ont été essayés, et pourquoi ont-ils été gardés ou abandonnés ?', ['H40']), q('Comment vos équipes percevraient-elles une trace de chaque action ?', ['H41'])]),
  ] },
  { id: 'E3', population: 'Analystes et rédacteurs des produits', niveaux: ['N3'], themes: [
    T('Matière première', [q('Avec quels documents travaillez-vous, et dans quel état vous arrivent-ils ?', ['H13', 'H14', 'H16']), q('Comment repérez-vous les doublons et les contradictions ?', ['H15'])]),
    T('Analyse', [q('Quelles questions aimeriez-vous poser aux archives et ne pouvez pas aujourd\'hui ?', ['H23'], ['Un signal faible manqué vous revient-il ?']),
      q('Comment jugez-vous de la fiabilité d\'une source ?', ['H38'])]),
    T('Production', [q('Décrivez la production du dernier bulletin ou produit : étapes, contributeurs, temps passé.', ['H24']), q('Comment la validation se passe-t-elle ?', ['H06', 'H10']), q('Le bulletin quotidien est-il relu et validé comme les autres produits ? Qui valide la sécurité, et avant quelle heure ?', ['H43'])]),
    T('Archives', [q('Comment retrouvez-vous un document ancien ? Combien de temps cela prend-il ?', ['H17', 'H18'])]),
    T('Outils', [q('Qu\'attendez-vous d\'un outil d\'aide à l\'analyse, et quelles garanties exigeriez-vous ?', ['H39', 'H40'])]),
  ] },
  { id: 'E4', population: 'Cellule d\'orientation et demandeurs de renseignement', niveaux: ['N3', 'N4'], themes: [
    T('Expression des besoins', [q('Comment une demande de renseignement vous parvient-elle, et comment est-elle enregistrée ?', ['H20'])]),
    T('Traitement', [q('Avant d\'ordonner une recherche, comment vérifiez-vous ce que l\'on sait déjà ?', ['H21']), q('Comment décomposez-vous un besoin en questions ?', ['H21'])]),
    T('Suivi et clôture', [q('Comment savez-vous qu\'un besoin est satisfait, et qui le constate ?', ['H22']), q('Qu\'arrive-t-il aux demandes restées sans réponse ?', ['H22'])]),
    T('Analyse', [q('Quelles questions restent aujourd\'hui sans moyen d\'y répondre ?', ['H23'])]),
  ] },
  { id: 'E5', population: 'Archivistes', niveaux: ['N2', 'N3'], themes: [
    T('Conservation', [q('Comment les documents arrivent-ils aux archives, et comment sont-ils classés ?', ['H19']), q('Une règle fixe-t-elle leur durée de conservation et leur sort final ?', ['H19'])]),
    T('Recherche', [q('Décrivez la dernière recherche qu\'on vous a demandée : combien de temps, quel résultat ?', ['H17']), q('Quels documents sont introuvables ou dégradés, et pourquoi ?', ['H18'])]),
    T('Conditions', [q('Dans quelles conditions matérielles les archives sont-elles conservées ?', ['H18', 'H31'])]),
  ] },
  { id: 'E6', population: 'Officiers de sécurité et responsables de la diffusion', niveaux: ['N3', 'N4'], themes: [
    T('Accès', [q('Qui peut consulter quels documents ? La règle est-elle écrite, et appliquée ?', ['H35']), q('Comment les mentions de classification sont-elles portées ?', ['H37'])]),
    T('Diffusion', [q('Comment choisit-on les destinataires d\'un document, et que vérifie-t-on avant l\'envoi ?', ['H25']), q('Peut-on savoir qui a consulté un document, et le retirer ?', ['H26'])]),
    T('Acteurs', [q('Comment s\'appellent exactement les services et fonctions qui interviennent dans la chaîne ?', ['H36'])]),
    T('Partenaires', [q('Avec quels types de partenaires extérieurs des informations sont-elles échangées, et selon quelles règles ?', ['H27'])]),
    T('Sources', [q('Comment la fiabilité des sources est-elle appréciée, et qui en a connaissance ?', ['H38'])]),
  ] },
  { id: 'E7', population: 'Responsables informatiques et techniques', niveaux: ['N2', 'N3', 'N4'], themes: [
    T('Parc et réseaux', [q('Quel est l\'état des équipements sur les sites, et comment sont-ils entretenus ?', ['H31']), q('Quelle connectivité et quelle énergie sur chaque type de site ?', ['H32', 'H33'])]),
    T('Expérience', [q('Quels projets numériques ont été menés, et qu\'en reste-t-il ?', ['H40'])]),
    T('Acteurs', [q('Quelles fonctions administrent aujourd\'hui les outils et les accès ?', ['H36'])]),
  ] },
  { id: 'E8', population: 'Autorités de l\'état-major et du ministère', niveaux: ['N4'], themes: [
    T('Vision', [q('Quels sont les besoins prioritaires d\'information pour le commandement ?', ['H20', 'H23'])]),
    T('Délais', [q('Du fait sur le terrain à votre décision, où le temps se perd-il ?', ['H09'])]),
    T('Alerte', [q('Comment l\'institution définit-elle le danger immédiat, le délai du compte rendu et l\'autorité de permanence ?', ['H28', 'H29'])]),
    T('Gouvernance', [q('Quelles règles d\'accès et de diffusion souhaitez-vous voir appliquer ?', ['H35', 'H25']), q('Quel périmètre pour les échanges avec des partenaires extérieurs ?', ['H27'])]),
    T('Changement', [q('Quelles conditions faut-il réunir pour que l\'outil soit adopté par les unités ?', ['H39', 'H41'])]),
  ] },
];

// ------------------------------------------------------------------ groupe de discussion
const GROUPE = {
  regles: ['Groupe de même niveau, sans supérieur hiérarchique présent.', 'Anonymat : rien n\'est attribué à une personne.', 'Un animateur et un rapporteur ; aucun enregistrement sans accord du groupe.'],
  sequences: [
    { titre: 'Tour de table', contenu: 'Chacun dit sa fonction et le document qu\'il manipule le plus.', hyp: [] },
    { titre: 'Le parcours d\'un compte rendu', contenu: 'Reconstituer ensemble, au tableau, le chemin d\'un compte rendu récent : qui le rédige, qui le recopie, où il attend, où il se perd.', hyp: ['H05', 'H11'] },
    { titre: 'Ce qui ne s\'écrit pas', contenu: 'Quelles informations circulent sans écrit, et pourquoi ?', hyp: ['H03', 'H04'] },
    { titre: 'Les irritants', contenu: 'Chacun cite ce qui lui fait perdre le plus de temps ; le groupe classe les trois principaux.', hyp: ['H11', 'H39'] },
    { titre: 'Le danger immédiat', contenu: 'Comment le groupe réagit-il, et que faudrait-il pour réagir plus vite ?', hyp: ['H28'] },
    { titre: 'Analyse (groupes de niveau 3)', contenu: 'Quelles questions le groupe aimerait-il poser aux archives et ne peut pas ?', hyp: ['H23'] },
    { titre: 'L\'outil souhaité', contenu: 'Ce qui le ferait adopter, ce qui le ferait refuser, les outils déjà essayés.', hyp: ['H39', 'H40'] },
    { titre: 'La trace des actions', contenu: 'Une trace de chaque action : protection ou contrôle ? À quelles conditions serait-elle acceptée ?', hyp: ['H41'] },
  ],
};

// ------------------------------------------------------------------ observation directe
// pour chaque flux : logigrammes de référence (étapes lues dans le graphe), hypothèses, ce que l'on relève
const COLONNES_OBS = ['N°', 'Heure début', 'Heure fin', 'Étape observée', 'Étape du logigramme', 'Acteur (fonction)', 'Support', 'Attente (motif)', 'Recopie', 'Perte ou ajout d\'information', 'Écart avec le logigramme'];
const FLUX = [
  { id: 'F1', titre: 'Un compte rendu, de l\'unité à l\'échelon', logigrammes: ['collecte', 'qualification', 'structuration', 'validation'], niveaux: ['N1', 'N2'],
    hyp: ['H01', 'H04', 'H05', 'H06', 'H07', 'H08', 'H09', 'H10', 'H12'], consigne: 'Suivre un compte rendu réel du fait à sa réception et à sa validation à l\'échelon ; noter chaque attente et chaque recopie. Une demi-journée au niveau 1.' },
  { id: 'F2', titre: 'Un incident ou une alerte', logigrammes: ['collecte', 'alertes'], niveaux: ['N1', 'N2'],
    hyp: ['H09', 'H10', 'H28'], consigne: 'Reconstituer, sur dossier ou à chaud, le délai de chaque étape d\'un incident signalé, du compte rendu immédiat de l\'unité jusqu\'à la notification du commandement ; noter le canal de l\'alerte et le délai du compte rendu écrit.' },
  { id: 'F3', titre: 'La production d\'un bulletin', logigrammes: ['brq', 'production'], niveaux: ['N2', 'N3'],
    hyp: ['H10', 'H24', 'H43'], consigne: 'Suivre une édition du bulletin, de la consolidation à la remise ; noter les contributeurs, le temps passé, l\'heure de remise, qui relit et qui valide la sécurité ; comparer avec la validation d\'un autre produit d\'intelligence.' },
  { id: 'F4', titre: 'Une recherche en archives', logigrammes: ['memoire'], niveaux: ['N2', 'N3'],
    hyp: ['H17', 'H18'], consigne: 'Demandes test préparées avec l\'archiviste : chronométrer chaque recherche, noter le résultat (trouvé, introuvable, dégradé).' },
  { id: 'F5', titre: 'Une demande de renseignement', logigrammes: ['orientation'], niveaux: ['N3', 'N4'],
    hyp: ['H21'], consigne: 'Reconstituer sur dossier le parcours d\'une demande récente : expression, consultation du fonds, ordres, réponse, clôture.' },
  { id: 'F6', titre: 'Une diffusion', logigrammes: ['diffusion'], niveaux: ['N3', 'N4'],
    hyp: ['H25'], consigne: 'Observer la diffusion d\'un document : choix des destinataires, vérifications, transmission, accusé de réception.' },
];
const RELEVES_SITE = [
  { texte: 'Relevé de connectivité et d\'énergie pendant la visite (heures de disponibilité, coupures, latence mesurée).', hyp: ['H32', 'H33'] },
];

module.exports = { CHOIX, SECTIONS, QUESTIONS, INTRO_ENTRETIEN, GUIDES, GROUPE, COLONNES_OBS, FLUX, RELEVES_SITE };
