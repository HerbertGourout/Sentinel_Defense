'use strict';
/**
 * SENTINEL DEFENSE — Diagnostic terrain de la Phase 0 : plan d'analyse et gabarits de restitution.
 * Les définitions des indicateurs de bout en bout sont lues dans le graphe ; les lignes de base viennent du dossier.
 */

const TRAITEMENTS = [
  ['Questionnaire', 'Contrôle de cohérence ; fréquences et répartitions par niveau et par type de site ; médianes pour les nombres ; croisements avec la fonction et l\'ancienneté.', 'Tableaux par hypothèse ; écarts entre types de sites.'],
  ['Entretiens et groupes', 'Codage thématique des notes : chaque passage est rattaché à une ou plusieurs hypothèses ; double codage d\'une partie des entretiens ; repérage des convergences et des divergences.', 'Synthèse par hypothèse et par population, avec citations reformulées.'],
  ['Observation directe', 'Chronologie horodatée de chaque flux ; durée de chaque étape ; part d\'attente ; nombre de recopies ; rapprochement avec les étapes du logigramme.', 'Délais par maillon ; matrice des écarts.'],
  ['Collecte documentaire', 'Mesure des champs présents, incomplets ou ambigus ; qualité de l\'écriture et lisibilité ; formats et abréviations relevés.', 'Ligne de base 1 ; lexique ; répartition des types de documents.'],
  ['Inventaire du site', 'Consolidation des équipements, de l\'énergie et de la connectivité par type de site.', 'Données d\'entrée de l\'évaluation d\'infrastructure.'],
];

// lignes de base : formule et source de la mesure (indicateurs de bout en bout : définition lue dans le graphe)
const LIGNES_BASE = [
  { nom: 'Ligne de base 1 : taux de champs incomplets', formule: 'Champs utiles absents ou ambigus ÷ champs utiles attendus, sur l\'échantillon documentaire, par champ (date, lieu, unité, type d\'événement) et par type de site.', source: 'Collecte documentaire', hyp: 'H14' },
  { nom: 'Ligne de base 2 : temps de recherche manuelle en archives', formule: 'Médiane des durées des demandes test, de la demande à la remise du document ou au constat d\'échec.', source: 'Observation (demandes test)', hyp: 'H17' },
  { nom: 'Ligne de base 3 : documents introuvables ou dégradés', formule: '(Documents introuvables + documents illisibles) ÷ demandes test.', source: 'Observation (demandes test)', hyp: 'H18' },
  { e2e: 1, formule: 'Médiane, par maillon, de l\'écart entre l\'horodatage du fait et celui de l\'étape suivante, jusqu\'à la décision.', source: 'Observation et dossiers passés', hyp: 'H09' },
  { e2e: 2, formule: 'Somme des attentes d\'une action humaine ÷ délai total du flux, pour chaque flux observé.', source: 'Observation', hyp: 'H10' },
  { e2e: 5, formule: 'Unités sans remontée sur la période où une remontée était attendue ÷ unités attendues.', source: 'Collecte documentaire et entretiens', hyp: 'H11' },
  { e2e: 6, formule: 'Informations saisies plus d\'une fois entre la source et l\'exploitation ÷ informations suivies.', source: 'Observation et collecte documentaire', hyp: 'H05' },
];

const VERDICTS = [
  ['Confirmée', 'Les instruments prévus pour l\'hypothèse concordent avec elle, dont la mesure directe quand elle existe.'],
  ['Nuancée', 'L\'hypothèse se vérifie pour certains niveaux ou types de sites seulement, ou les instruments divergent en partie.'],
  ['Infirmée', 'Les mesures ou la majorité des témoignages contredisent l\'hypothèse.'],
  ['Non établie', 'Les données sont insuffisantes pour conclure ; on dit lesquelles manquent.'],
];
const PREUVE = ['Mesure directe (observation, documents, inventaire)', 'Questionnaire (déclaratif, à l\'échelle)', 'Entretien ou groupe (déclaratif, qualitatif)'];

const RAPPORT_SITE = [
  ['Identification', 'Code du site, type, niveau, dates de visite, équipe (par fonction).'],
  ['Déroulé', 'Activités réalisées : questionnaires, entretiens, groupe, observation, numérisation, inventaire ; écarts avec le programme.'],
  ['Pratiques observées', 'Naissance, circulation, validation, archivage des documents ; ce qui ne s\'écrit pas.'],
  ['Mesures', 'Délais observés, recopies, attentes ; équipements, énergie, connectivité.'],
  ['Écarts avec les logigrammes', 'Extrait de la matrice des écarts pour les flux observés.'],
  ['Premières lectures des hypothèses', 'Hypothèses concernées par le site et tendance observée (sans verdict définitif).'],
  ['Irritants et attentes', 'Synthèse du groupe de discussion.'],
  ['Incidents et limites', 'Difficultés rencontrées, refus, données manquantes.'],
];

const RAPPORT_D1 = [
  ['Synthèse', 'Ce que le terrain confirme, nuance et infirme ; les lignes de base mesurées ; les conséquences pour le cadre ; le verdict de H43, remis pour l\'arbitrage entre production et BRQ (point 1) au Gate 1.'],
  ['Méthode et échantillon réalisé', 'Sites, populations, effectifs réalisés au regard du plan ; limites.'],
  ['Pratiques réelles', 'Par thème du registre.'],
  ['Contraintes du terrain', 'Équipements, réseaux, énergie, sécurité, charge.'],
  ['Lignes de base', 'Valeurs mesurées, avec leur formule et leur source.'],
  ['Verdict des hypothèses', 'Tableau de toutes les hypothèses du registre : verdict, niveau de preuve, effet sur le cadre.'],
  ['Écarts avec les logigrammes', 'Matrice consolidée et ajustements proposés.'],
  ['Conditions d\'adoption', 'Ce qui fera adopter ou refuser les outils ; conséquences pour la conduite du changement.'],
  ['Recommandations pour la suite de la Phase 0', 'Prototypes, pilote, formation, points d\'architecture à instruire.'],
];

module.exports = { TRAITEMENTS, LIGNES_BASE, VERDICTS, PREUVE, RAPPORT_SITE, RAPPORT_D1 };
