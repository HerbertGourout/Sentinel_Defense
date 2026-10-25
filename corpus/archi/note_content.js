'use strict';
/**
 * SENTINEL DEFENSE — Note d'accompagnement du dossier.
 *
 * Seules les parties rédigées figurent ici. Tout ce qui est dénombrable — documents, capacités,
 * logigrammes, services, indicateurs, points du registre, questions ouvertes — est **calculé** par
 * build_note_docx.js à partir du corpus. Une note dont les chiffres se recopient à la main devient
 * fausse au premier ajout ; celle-ci suit le dossier qu'elle accompagne.
 */

const OBJET = [
  "Le présent dossier décrit une architecture de capacités pour une plateforme d'intelligence de défense. Il répond à une question de décideur : quelles capacités souveraines l'État acquiert-il ? La mise en œuvre vient ensuite : les processus opérationnels y figurent au titre de réalisations qui supportent ces capacités.",
  "Il est remis pour être instruit, corrigé et complété par l'institution. Il n'a pas vocation à être approuvé en l'état : il comporte des questions explicitement laissées ouvertes, énumérées plus loin, dont plusieurs ne peuvent être tranchées que par l'autorité de sécurité ou par le commandement.",
];

const PERIMETRE = [
  "Ce dossier est **générique et non classifié**. Il ne contient aucune unité réelle, aucun nom de personne, aucun système en service, aucune donnée opérationnelle. Les acteurs y sont désignés par leur fonction (autorité de sécurité, commandement, cellule de qualification) ; leur dénomination institutionnelle reste à établir.",
  "Quatre couches indispensables à une architecture d'entreprise en sont **volontairement absentes** : l'organisation réelle, le patrimoine de données, l'architecture logique et technique, et la trajectoire de réalisation. Elles sont prévues dans le modèle de données (les types correspondants existent et sont déclarés vides) et se construisent au ministère, dans un environnement qu'il contrôle, à partir des textes officiels publiés. Aucune de ces couches ne doit être alimentée depuis ce dépôt.",
  "Une règle a été tenue d'un bout à l'autre : **aucun chiffre n'est inventé**. Pas de pourcentage de gain, pas de score de probabilité, pas de délai cible, pas de dimensionnement. Une information que le corpus ne permet pas d'établir porte la mention « non renseigné dans le corpus » ou « à confirmer avec les parties prenantes ». Les gains attendus de la plateforme ne sont présentés qu'en regard d'une mesure de départ à établir avec l'institution : jusque-là, ce sont des objectifs.",
];

const LECTURE = [
  { qui: "Décideur, direction générale, état-major",
    quoi: "La carte des capacités, les effets attendus, les dépendances entre capacités, puis les questions ouvertes.",
    ordre: "Étape 1 (Capability Architecture), puis Fiches de décision, puis synthèse des fiches de capacité." },
  { qui: "Autorité de sécurité",
    quoi: "Les questions qui lui reviennent, instruites dans les fiches de décision ou encore ouvertes au registre (point 35), puis les processus de gouvernance et de sécurité qui les entourent.",
    ordre: "Fiches de décision, puis logigrammes contrôle d'accès, habilitations, diffusion, audit, incident, continuité, assistance IA, homologation." },
  { qui: "Architecte d'entreprise",
    quoi: "Le schéma du graphe (schema.md), l'export du graphe, la traçabilité de la capacité jusqu'au service, en passant par la sous-capacité et le logigramme, puis les objets de données que chaque étape crée ou fait évoluer.",
    ordre: "schema.md, puis graph.json, puis fiches de capacité (rubriques de traçabilité), puis Modèle conceptuel de données et Architecture analytique." },
  { qui: "Maîtrise d'ouvrage et exploitant",
    quoi: "Les processus eux-mêmes, étape par étape, avec leurs contrôles humains, leurs verrous de gouvernance et leurs indicateurs ; les tableaux de bord qui les suivent ; qui intervient et avec quels outils.",
    ordre: "Les documents de logigramme, puis les flux par capacité, puis Tableaux de bord indispensables et Profils et outils (dont les composants communs)." },
  { qui: "Équipe de la Phase 0 et référents de l'institution",
    quoi: "Ce que le diagnostic terrain confirme, nuance ou infirme, et les instruments pour le mesurer.",
    ordre: "Kit du diagnostic : registre des hypothèses, note méthodologique, instruments d'enquête, cadre administratif et éthique, analyse et restitution." },
];

const DEMANDE = [
  "Ce dossier demande quatre choses à l'institution, par ordre de conséquence :",
];

const DEMANDES = [
  { titre: "Trancher les questions instruites",
    detail: "Cinq points du registre ne peuvent pas être fermés par ce dossier : quatre relèvent de la doctrine de sécurité, le cinquième (alerte réflexe) de la conduite des opérations. Chacun fait l'objet d'une fiche qui établit ce que le corpus couvre, ce qu'il ne couvre pas, les options et leurs conséquences. Aucune option n'est recommandée. Le point 35 (incident de sécurité et continuité) reste lui aussi ouvert : l'arbitrage entre conservation des preuves et rétablissement du service, et l'autorité qui le rend, relèvent de l'autorité de sécurité." },
  { titre: "Confirmer ou infirmer les hypothèses et les rattachements",
    detail: "Les points marqués « À confirmer » portent sur des informations que les processus ne permettent pas d'établir : dénominations institutionnelles des acteurs, bénéficiaires extérieurs, échanges en coalition. Les points marqués « Arbitrage » portent sur des choix de découpage défendables dans les deux sens, pour lesquels ce dossier a retenu une option en la documentant ; pour production et BRQ (point 1), l'arbitrage se tranche au Gate 1 de la Phase 0, sur le verdict du diagnostic terrain (hypothèse H43)." },
  { titre: "Établir les lignes de base",
    detail: "Les indicateurs de pilotage du corpus n'ont pas de cible, et c'est volontaire : une cible relève de la doctrine de l'institution. Tant qu'une mesure de départ n'a pas été établie sur ces mêmes indicateurs, aucun gain ne peut être présenté comme un résultat. La Phase 0 le prévoit : le diagnostic terrain (composante c2, avec son kit d'enquête) établit les lignes de base, et le pilote (composante c6) mesure les indicateurs de bout en bout qui n'en ont pas." },
  { titre: "Désigner les autorités",
    detail: "Plusieurs mécanismes décrits supposent une autorité qui n'existe pas encore dans l'organisation décrite : autorité d'homologation des agents et des outils, responsable habilité à suspendre un agent en service, propriétaire des référentiels nationaux. Leur désignation conditionne la réalisation ; elle ne modifie pas la carte." },
];

const CONSTRUIRE = [
  "Les couches absentes de ce dossier le sont délibérément : ce sont celles qu'un prestataire ne doit pas produire. Le modèle de données les prévoit, avec les relations qui les rattacheront à l'existant, de sorte qu'elles puissent être construites sans rien redéfinir.",
];

const TRACABILITE = [
  "Tout ce qui figure dans ce dossier est dérivé mécaniquement d'une source unique. Les documents, les schémas et l'export du graphe sont régénérés par une seule commande ; aucun visuel n'est un fichier déposé à la main, aucun chiffre n'est recopié. Les contrôles automatiques refusent l'export si une référence de service citée dans un texte n'existe pas dans le processus correspondant.",
  "Chaque décision d'architecture, chaque ajout et chaque écart connu sont consignés dans un journal daté. Un lecteur qui reprendra ce dossier pourra établir ce qui a été décidé et pourquoi, et revenir sur une décision en connaissance de cause.",
];

module.exports = { OBJET, PERIMETRE, LECTURE, DEMANDE, DEMANDES, CONSTRUIRE, TRACABILITE };
