'use strict';
/**
 * SENTINEL DEFENSE — réserves du corpus : ce qu'il dit de lui-même.
 *
 * Une **réserve** est ce qu'il faut lire en même temps qu'une valeur pour ne pas la sur-interpréter.
 * Elles étaient écrites en toutes lettres dans les générateurs Word, et nulle part ailleurs : les
 * documents les portaient, l'écran non — une échelle de maturité ou un sens d'indicateur s'y lisaient
 * donc comme une évaluation ou un engagement, ce qu'ils ne sont pas.
 *
 * Ce module est la source unique. Les générateurs Word et `graph/build_graph.js` la lisent ; le graphe
 * la publie dans `meta.notes`, indexée par nom de propriété, par type de nœud, par type d'arête ou par clé de graphe
 * (voir graph/schema.md). L'application affiche, elle ne rédige pas : une réserve qui manque à l'écran
 * manque ici.
 */

const notes = {
  // Capability.maturite — l'échelle est une proposition, le niveau atteint n'est pas établi
  maturite: "Échelle commune aux dix capacités. Le corpus de logigrammes et de services habilitants décrit la cible de niveau 4 (surlignée) ; le niveau 5 suppose la levée des points ouverts de la rubrique .9. Le niveau de départ de l'institution n'est pas établi par le corpus : cette échelle est une proposition, à calibrer avec elle.",

  // type Capability — clé de lecture des trois natures, et ce que le cadrage initial n'a pas retenu
  Capability: "Lecture des types : Cœur de mission : produit directement un effet opérationnel. Habilitante : conditionne la durée et la profondeur de toutes les autres. Transverse : s'applique à chaque étape de chaque capacité. Les notions « partage et continuité opérationnelle » et « disponibilité et résilience » sont portées en sous-capacités (CS01.3, CS09.2, CS09.6) plutôt qu'en capacités de niveau 1.",

  // type Indicator — le corpus donne un sens (à réduire, à augmenter), jamais une cible chiffrée
  Indicator: "Les cibles sont à fixer par l'institution : elles relèvent de la doctrine, non de l'outil.",

  // type DecisionSheet — pourquoi des manques de doctrine sont instruits et non écrits
  DecisionSheet: "Écrire un processus à la place de l'autorité compétente exposerait ce dossier à deux issues également mauvaises : être approuvé sans examen, ou être jugé hors périmètre. Ces questions sont posées pour être tranchées ailleurs.",

  // types Programme, Workstream, Gate — la Phase 0 est une proposition, pas la trajectoire
  Programme: "Proposition du cabinet HIDIYA, à valider par l'institution. La Phase 0 prépare la trajectoire, elle ne la fixe pas : la trajectoire se construit au ministère (couche vide « RoadmapItem »). Le budget de la proposition n'est pas repris ici.",
  Workstream: "Calendrier indicatif : les composantes se chevauchent. Le rattachement aux points d'architecture, aux logigrammes et aux indicateurs dit ce que la composante instruit ou met à l'épreuve : pas ce qu'elle livre.",
  Gate: "Le mois d'un jalon n'est pas fixé : il se déduit de la fin de la dernière composante qui produit ce que le jalon exige. Le franchissement d'un jalon est prononcé par l'institution.",

  // propriété dossier (Workstream, Gate) — le détail du dossier de projet : ce qu'il faut vérifier, non des engagements
  dossier: "Détail repris du dossier de projet. Les seuils, volumes et ordres de grandeur sont ceux que la Phase 0 doit vérifier ou mesurer, sans valeur d'engagement : ils s'arrêtent avec l'institution. La composition des instances et la désignation des personnes relèvent d'elle.",

  // arête PASSES_TO — un passage tient à ce que le texte nomme, pas à ce que l'institution pratique
  PASSES_TO: "Un passage d'un logigramme à l'autre n'est retenu que si le texte d'une étape le nomme. L'absence de passage dit seulement que le texte des logigrammes ne nomme pas l'échange ; les circuits réels se relèvent au diagnostic métier.",

  // apports des fiches de capacité (« Ce que l'État acquiert ») — les durées citées sont des objectifs (point 22)
  apport: "Les durées citées (« en quelques secondes », « en quelques heures », « en minutes ») sont des objectifs : elles se confirment par les lignes de base mesurées pendant la Phase 0 (point d'architecture 22).",

  // meta.emptyTypes — d'où viennent les couches que le ministère construira
  emptyTypes: "Ces quatre couches se construisent sur le gabarit du modèle de données remis (schema.md et modèle conceptuel de données), à partir des seuls textes officiels publiés ; un document transmis à titre privé n'y entre pas.",
};

/** Les quatre couches que le ministère seul peut construire, et les types du graphe qu'elles rempliront. */
const couchesMinistere = [
  { titre: "L'organisation réelle : quelles unités portent quelles sous-capacités, qui contribue à quels processus.", types: ["OrganizationUnit"] },
  { titre: "Le patrimoine de données réel : quelles bases, quels fonds et quels flux existent, sur le gabarit du modèle conceptuel de données remis (objets génériques, chacun rattaché à l'étape qui le crée).", types: ["DataAsset"] },
  { titre: "L'architecture logique et technique : quels services applicatifs réalisent les services habilitants, sur quelles technologies retenues ; le document Profils et outils n'en propose que des candidats, à valider en Phase 0.", types: ["LogicalService", "Technology"] },
  { titre: "La trajectoire : quelles sous-capacités sont livrées, dans quel ordre et à quelle échéance.", types: ["RoadmapItem"] },
];

module.exports = { notes, couchesMinistere };
