/**
 * Orientations nationales que SENTINEL-DEFENSE sert, citées mot pour mot depuis des textes publics de la
 * République du Congo. Chaque extrait a été recopié du document officiel (PDF du Journal officiel ou du
 * Plan national de développement), consulté le 12 octobre 2026 ; la source dit où le retrouver.
 *
 * La diapositive « Vos orientations » (présentations 02 et 03) affiche `extrait` entre guillemets et
 * `reference` en dessous. Quatre extraits au plus tiennent sur la diapositive. Pour en retirer un ou en
 * ajouter un, modifier cette liste : aucun texte n'est écrit ailleurs.
 */
'use strict';

module.exports = [
  {
    extrait: "le renforcement du rôle de la force publique dans la défense de l'intégrité territoriale et la sécurisation des personnes et des biens",
    reference: 'Plan national de développement 2022-2026, chapitre 5 « Domaines d\'accompagnement », § 299, paix, sécurité et stabilité politique',
    source: 'https://gouvernement.cg/wp-content/uploads/2022/07/CSD-PND-2022-2026.pdf',
  },
  {
    extrait: 'informatiser toutes les administrations publiques',
    reference: 'Plan national de développement 2022-2026, chapitre 5, § 300, bonne gouvernance',
    source: 'https://gouvernement.cg/wp-content/uploads/2022/07/CSD-PND-2022-2026.pdf',
  },
  {
    extrait: "opérationnaliser l'agence nationale de sécurité des systèmes d'informations (ANSSI) ; construire des centres d'alerte et de riposte",
    reference: 'PND 2022-2026, programme pluriannuel des actions prioritaires, pilier « économie numérique », programme 1, sous-programme 2 « sécurisation des infrastructures », § 270',
    source: 'https://www.oarh.cg/wp-content/uploads/2022/08/Programme-Pluriannuel-des-Actions-Prioritaires-du-PND-2022-2026.pdf',
  },
  {
    extrait: "L'agence nationale de sécurité des systèmes d'information assure, pour le compte de l'Etat, le contrôle et le suivi des activités liées à la sécurité des systèmes d'information et des réseaux de communications électroniques. Elle garantit la protection du cyberespace national.",
    reference: "Loi n° 30-2019 du 10 octobre 2019 portant création de l'agence nationale de sécurité des systèmes d'information, article 2 (Journal officiel n° 42-2019)",
    source: 'https://www.sgg.cg/JO/2019/congo-jo-2019-42.pdf',
  },
];

/**
 * Textes qui encadrent spécifiquement les systèmes d'information de défense : cités dans les notes de
 * l'orateur de l'atelier technique, pour répondre sur le cadre légal applicable. Mêmes sources.
 */
module.exports.CADRE_DEFENSE = [
  "Loi n° 26-2020 du 5 juin 2020 relative à la cybersécurité, article 2 : sont exclus du champ de la loi « les systèmes d'information et les réseaux de communications électroniques utilisées en matière de défense et de sécurité nationale ».",
  "Même loi, article 12 : l'audit obligatoire et périodique des organismes publics s'applique « à l'exception des systèmes d'information et des réseaux de communications électroniques appartenant aux ministères en charge de la défense nationale et de la sécurité publique » ; article 19 : pour ces exceptions, « des procédures adéquates sont arrêtées en coordination avec les ministres de la défense nationale, de la sécurité et des technologies de l'information et de la communication ».",
  "Loi n° 29-2019 du 10 octobre 2019 portant protection des données à caractère personnel, article 40 : les traitements opérés pour le compte de l'État portant sur « la défense nationale et la sécurité publique » sont « décidés par acte réglementaire pris par le Président de la République, après avis motivé de la commission ».",
  "Loi n° 30-2019 du 10 octobre 2019, article premier : l'ANSSI « est placée sous la tutelle de la Présidence de la République ».",
];
