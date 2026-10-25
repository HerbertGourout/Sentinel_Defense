/**
 * SENTINEL-DEFENSE — les six livrables de l'étape préalable (le cadre d'architecture de capacités).
 *
 * Source unique pour la proposition financière (07, colonnes livrable et contenu) et la séance restreinte
 * (présentation 06, colonne « ce qu'il apporte à la Phase 0 » en plus), telles que le dossier de projet v3
 * les présente à la page de l'étape préalable.
 */
'use strict';

const LIVRABLES = [
  ['Carte des capacités', "Les capacités souveraines et leurs sous-capacités, leurs dépendances, le registre des points d'architecture à trancher.",
    "Point de départ de l'architecture métier ; à confronter à l'organisation réelle du ministère."],
  ['Fiches de capacité', "Pour chaque capacité : énoncé, apports, garanties, contrôles, indicateurs, conditions de réussite, échelle de maturité.",
    'Base des ateliers de validation : énoncés, garanties et conditions à confirmer avec chaque direction.'],
  ['Logigrammes de référence', "Chaque processus décrit pas à pas : décisions, contrôles humains, verrous de gouvernance, boucles de retour, indicateurs.",
    "Hypothèses de flux d'information, de matrice d'accès et de gouvernance que le diagnostic terrain valide, corrige ou complète."],
  ['Architecture analytique', "Chaîne de mesure, tableaux de bord et indicateurs de bout en bout candidats ; aucun chiffre de gain sans ligne de base mesurée.",
    'Indicateurs et tableaux de bord candidats ; leurs cibles se mesurent en Phase 0.'],
  ['Fiches de décision', "Les questions de doctrine de sécurité que le cadre ne tranche pas seul, instruites avec leurs options.",
    "Questions formulées à l'avance, à instruire avec l'autorité de sécurité."],
  ['Explorateur interactif', "Application autonome, présentable hors ligne ; support de démonstration dès le lancement de la Phase 0.",
    'Support de démonstration disponible dès le lancement de la Phase 0.'],
];

// Travaux de la Phase 0 déjà réalisés (option retenue le 22 octobre 2026). Ils sont distincts de l'étape préalable,
// qui est facturée à part (LIVRABLES) ; eux ne s'ajoutent pas au prix : ils sont compris dans le budget de la
// Phase 0, dans la composante qu'ils font progresser, et permettent de démarrer sans délai. Ils se présentent, ils ne se remettent qu'après engagement. [travail, contenu, composante, effet]
const DEJA_PRETS = [
  ['Kit du diagnostic terrain', "Registre des hypothèses, note méthodologique et plan d'échantillonnage, questionnaire numérique, guides d'entretien et grille d'observation, cadre administratif et éthique, plan d'analyse et gabarits de restitution.",
    'c2', "Le diagnostic démarre dès le lancement ; les instruments se discutent avec les responsables au lieu d'être conçus."],
  ['Modèle conceptuel de données', "Les objets de données que les logigrammes créent et font évoluer, leurs états, les référentiels partagés et les formes de stockage.",
    'c3', "La grille de l'évaluation des données est prête : les bases du ministère s'y confrontent objet par objet."],
  ['Bilan des tableaux de bord', "Les tableaux de bord indispensables, opérationnels et techniques, leur lecteur, la décision qu'ils servent et leur rang de mise en place.",
    'c6', "Les tableaux du pilote et leurs lignes de base sont désignés à l'avance."],
  ['Profils, outils et composants communs', "Pour chaque logigramme : profils, rôles, outils candidats à poids ouverts ; composants communs réalisés une fois ; fiches de poste.",
    'c4', "Le recrutement et l'équipement du laboratoire peuvent être lancés dès la signature."],
  ['Programme de formation', "Programme modulaire, des fondations de l'intelligence artificielle à l'application à la Défense, avec ateliers et livrables par direction.",
    'c8', "La formation des équipes commence sans délai de conception."],
];

module.exports = { LIVRABLES, DEJA_PRETS };
