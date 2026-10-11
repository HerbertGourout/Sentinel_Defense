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

module.exports = { LIVRABLES };
