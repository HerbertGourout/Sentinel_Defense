'use strict';
/**
 * SENTINEL DEFENSE — passages d'un logigramme à l'autre.
 *
 * Un logigramme décrit un processus du début à la fin ; il ne dit pas, en général, ce que devient sa
 * sortie. Les flux entre capacités (`DEPS`, content.js) le disent à l'échelle de la capacité, sans
 * préciser quel logigramme émet, à quelle étape, ni quel logigramme reçoit. Cette table descend à
 * l'étape : la sortie de `collecte` à l'étape 12 devient l'entrée de `qualification` à l'étape 1.
 *
 * Règle tenue : **un passage n'est retenu que si le texte d'une étape le nomme.** Chaque ligne porte une
 * citation (`cite`) qui doit figurer mot pour mot dans l'intitulé ou la description de l'étape de départ
 * ou de l'étape d'arrivée, telle que l'exporte `mermaid2docx.js --dump`. `build_graph.js` vérifie que les
 * deux étapes existent et que la citation s'y trouve : une ligne qui ne se justifie pas par le texte fait
 * échouer l'export. Un passage que le texte ne nomme pas n'est pas écrit ici, même s'il paraît évident ;
 * son absence reste visible (point d'architecture 23).
 *
 * Deux natures :
 *  - `suite` : la sortie de l'étape de départ est ce que l'étape d'arrivée reçoit ;
 *  - `appui` : l'étape d'arrivée puise dans ce que l'étape de départ produit ou met à disposition
 *    (le fonds de la mémoire nationale, le registre des habilitations, le journal d'audit).
 *
 * La capacité de chaque étape se lit dans les plages des sous-capacités (content.js `L2`) ; une étape
 * hors plage, ou comprise dans les plages de plusieurs capacités, relève de la capacité principale de son
 * logigramme (`MATRIX`). Un passage entre deux capacités est confronté aux flux déclarés : il est **hors
 * des flux déclarés** quand aucune ligne de `DEPS` ne relie ces deux capacités dans ce sens, sauf si l'une
 * des deux est la capacité de gouvernance transverse, qui « s'applique à chaque étape » (nature
 * `transverse`). Un tel passage n'est pas une erreur : c'est un écart entre la carte et les logigrammes,
 * que l'export publie tel quel.
 */
const CT = require('./content.js');
const { parseWf } = require('./map_services.js');

const PASSAGES = [
  // CS01 : orienter, acquérir, protéger
  { de: 'collecte 8B', vers: 'offline 7B', nature: 'suite', cite: "Travail hors ligne" },
  { de: 'collecte 12', vers: 'qualification 1', nature: 'suite', cite: "Prête pour qualification" },
  { de: 'orientation 10', vers: 'collecte 1', nature: 'suite', cite: "ordre de recherche reçu" },
  { de: 'collecte 12', vers: 'orientation 13', nature: 'suite', cite: "Chaque information reçue" },
  { de: 'orientation 16A', vers: 'production 1', nature: 'suite', cite: "question qui appelle une analyse" },
  { de: 'production 12', vers: 'orientation 16A', nature: 'suite', cite: "dont le produit validé entre dans la réponse" },
  { de: 'collecte 5', vers: 'alertes 1', nature: 'suite', cite: "compte rendu immédiat qui déclenche l'alerte" },
  { de: 'collecte 12', vers: 'orientation 12', nature: 'appui', cite: "Suivi de la collecte" },
  { de: 'qualification 12', vers: 'structuration 1', nature: 'suite', cite: "Prête à être structurée" },
  { de: 'orientation 18', vers: 'retex 1', nature: 'suite', cite: "versés au retour d'expérience" },
  { de: 'validation 16', vers: 'orientation 14', nature: 'suite', cite: "information officielle" },
  { de: 'orientation 8A', vers: 'detection 1', nature: 'suite', cite: "périmètre de surveillance" },
  { de: 'offline 9', vers: 'collecte 10', nature: 'suite', cite: "Synchronisation différée" },

  // CS02 : transformer en connaissance officielle
  { de: 'structuration 14', vers: 'validation 1', nature: 'suite', cite: "Disponible pour validation finale" },
  { de: 'validation 16', vers: 'memoire 1', nature: 'suite', cite: "Intégration dans la mémoire nationale" },

  // CS03 : la mémoire nationale met son fonds à disposition
  { de: 'memoire 11', vers: 'recherche 4', nature: 'appui', cite: "Recherche, consultation, analyse et réutilisation autorisée" },
  { de: 'memoire 11', vers: 'orientation 5', nature: 'appui', cite: "Ce que la mémoire nationale contient déjà" },

  // CS04 : comprendre la situation
  { de: 'recherche 12', vers: 'decision 1', nature: 'suite', cite: "Situation opérationnelle à traiter" },
  { de: 'geospatial 14', vers: 'brq 7', nature: 'appui', cite: "Carte de situation" },
  { de: 'geospatial 16', vers: 'diffusion 1', nature: 'suite', cite: "Diffusion de la carte de situation" },
  { de: 'geospatial 17', vers: 'recherche 7', nature: 'appui', cite: "situation territoriale partagée" },
  { de: 'recherche 7', vers: 'geospatial 1', nature: 'suite', cite: "approfondissement d'une recherche de situation" },

  // CS05 : détecter
  { de: 'detection 11', vers: 'alertes 1', nature: 'suite', cite: "collecte, alerte, synthèse" },
  { de: 'detection 11', vers: 'orientation 1', nature: 'suite', cite: "orientation issue d'une analyse" },
  { de: 'detection 12', vers: 'decision 1', nature: 'suite', cite: "menace, vulnérabilité" },
  { de: 'alertes 10A', vers: 'production 1', nature: 'suite', cite: "événement critique, alerte" },
  { de: 'alertes 10A', vers: 'brq 1', nature: 'suite', cite: "demande hiérarchique, alerte" },
  { de: 'alertes 3A', vers: 'decision 1', nature: 'suite', cite: "alerte immédiate" },
  { de: 'alertes 10A', vers: 'orientation 1', nature: 'suite', cite: "incident ou alerte confirmée" },
  { de: 'alertes 10B', vers: 'collecte 1', nature: 'suite', cite: "vérification ou collecte complémentaire" },
  { de: 'alertes 19', vers: 'retex 1', nature: 'suite', cite: "Retour d'expérience sur l'alerte" },

  // CS06 : produire le renseignement
  { de: 'production 12', vers: 'diffusion 1', nature: 'suite', cite: "BRQ, rapport, carte" },
  { de: 'brq 12', vers: 'diffusion 1', nature: 'suite', cite: "Adaptation, diffusion et archivage" },

  // CS07 : aide à la décision
  { de: 'decision 8', vers: 'orientation 1', nature: 'suite', cite: "Demande du commandement" },
  { de: 'decision 9', vers: 'diffusion 1', nature: 'suite', cite: "Diffusion contrôlée" },
  { de: 'decision 10', vers: 'execution 1', nature: 'suite', cite: "Décision prête à être exécutée" },

  // CS08 : suivi d'exécution
  { de: 'execution 6', vers: 'logistique 1', nature: 'suite', cite: "autorisation, logistique et actions préalables" },
  { de: 'execution 17', vers: 'retex 2', nature: 'appui', cite: "compte rendu" },
  { de: 'execution 19', vers: 'retex 1', nature: 'suite', cite: "décision exécutée" },
  { de: 'logistique 17', vers: 'retex 1', nature: 'suite', cite: "action logistique" },

  // CS09 : gouverner, sécuriser, partager
  { de: 'habilitations 12', vers: 'acces 4', nature: 'appui', cite: "Vérification des habilitations" },
  { de: 'habilitations 12', vers: 'diffusion 5', nature: 'appui', cite: "Vérification des habilitations" },
  { de: 'acces 11', vers: 'incident 1', nature: 'suite', cite: "Accès anormal détecté" },
  { de: 'audit 8', vers: 'incident 8', nature: 'appui', cite: "À partir du journal d'audit" },
  { de: 'diffusion 13', vers: 'incident 1', nature: 'suite', cite: "anomalie de diffusion" },
  { de: 'incident 18', vers: 'retex 1', nature: 'suite', cite: "Retour d'expérience de sécurité" },
  { de: 'continuite 12C', vers: 'offline 1', nature: 'suite', cite: "bascule des unités sur le mode déconnecté" },
  { de: 'continuite 19', vers: 'retex 1', nature: 'suite', cite: "Retour d'expérience de continuité" },
  { de: 'homologation 18', vers: 'memoire 1', nature: 'suite', cite: "dans la mémoire nationale" },
  { de: 'homologation 11', vers: 'ia 2', nature: 'appui', cite: "registre des agents et des outils" },
  { de: 'habilitations 12', vers: 'ia 2', nature: 'appui', cite: "habilitation" },
  { de: 'ia 9B', vers: 'homologation 13', nature: 'appui', cite: "relevées dans l'assistance IA" },
  { de: 'audit 8', vers: 'continuite 5', nature: 'appui', cite: "journaux d'audit" },
  { de: 'habilitations 12', vers: 'continuite 5', nature: 'appui', cite: "habilitations" },
  { de: 'audit 8', vers: 'continuite 15', nature: 'appui', cite: "continuité du journal d'audit" },

  // CS10 : apprendre et améliorer
  { de: 'retex 8', vers: 'detection 7', nature: 'suite', cite: "Règles d'analyse, détection et recommandations" },
  { de: 'retex 9', vers: 'ia 4', nature: 'suite', cite: "Mise à jour des assistants IA" },
  { de: 'retex 11', vers: 'memoire 1', nature: 'suite', cite: "mémoire nationale est enrichie" },
  { de: 'retex 7', vers: 'structuration 6', nature: 'appui', cite: "Mise à jour des référentiels" },
  { de: 'memoire 11', vers: 'detection 2', nature: 'appui', cite: "mémoire nationale" },
  { de: 'memoire 11', vers: 'production 4', nature: 'appui', cite: "mémoire nationale" },
  { de: 'memoire 11', vers: 'brq 4', nature: 'appui', cite: "mémoire nationale" },
  { de: 'production 12', vers: 'decision 2', nature: 'appui', cite: "produits d'intelligence" },
  { de: 'brq 13', vers: 'decision 2', nature: 'appui', cite: "produits d'intelligence" },
  { de: 'execution 17', vers: 'memoire 1', nature: 'suite', cite: "Compte rendu d'exécution" },
  { de: 'decision 8', vers: 'recherche 1', nature: 'suite', cite: "Demande du commandement" },
  { de: 'decision 8', vers: 'geospatial 1', nature: 'suite', cite: "demande du commandement" },
  // chevauchements résolus (17 octobre 2026) : le logigramme qui refaisait le travail d'un autre y renvoie
  { de: 'diffusion 5', vers: 'acces 1', nature: 'suite', cite: "contrôle des accès" },
  { de: 'memoire 11', vers: 'geospatial 3', nature: 'appui', cite: "mémoire nationale" },
  { de: 'geospatial 14', vers: 'production 7', nature: 'appui', cite: "analyse géospatiale" },
  { de: 'incident 7', vers: 'habilitations 2', nature: 'suite', cite: "registre des habilitations" },
  { de: 'incident 6', vers: 'continuite 9', nature: 'suite', cite: "signalée à la continuité" },
  { de: 'continuite 10', vers: 'incident 1', nature: 'suite', cite: "signalée comme incident" },
];

const NATURES = ['suite', 'appui'];

/** « collecte 12 » → { k: 'collecte', num: '12' } */
const lire = (ref) => {
  const m = String(ref).match(/^([a-z]+)\s+(\d+[A-Z]?)$/);
  return m ? { k: m[1], num: m[2] } : null;
};

/**
 * Capacité d'une étape : celle de la sous-capacité dont la plage la comprend, si elle est unique ;
 * sinon (hors plage, ou plages de plusieurs capacités) la capacité principale du logigramme.
 */
function capacites() {
  const parEtape = {};
  for (const cs of CT.L1) for (const sub of CT.L2[cs.id]) for (const seg of parseWf(sub.wf)) {
    for (const num of seg.steps) (parEtape[`${seg.k} ${num}`] = parEtape[`${seg.k} ${num}`] || new Set()).add(cs.id);
  }
  const principale = Object.fromEntries(CT.MATRIX.map(m => [m.wf, m.cs]));
  return (k, num) => {
    const s = parEtape[`${k} ${num}`];
    return s && s.size === 1 ? [...s][0] : principale[k] || '';
  };
}

/**
 * Flux déclarés entre capacités (`DEPS`), dans le sens de la déclaration : `CS01>CS02`. « toutes »
 * désigne les dix capacités ; la nature est retenue pour reconnaître la gouvernance transverse.
 */
function fluxDeclares() {
  const all = CT.L1.map(c => c.id);
  const liste = (t) => /\btoutes\b/i.test(t) ? all : [...new Set(t.match(/\bCS\d\d\b/g) || [])];
  const flux = new Map();
  for (const d of CT.DEPS) for (const a of liste(d.de)) for (const b of liste(d.vers)) {
    if (a !== b) flux.set(`${a}>${b}`, d.nature);
  }
  return flux;
}

/**
 * Résout la table contre les exports des logigrammes : étapes, citation, capacités, écart aux flux
 * déclarés. Rend les passages enrichis et la liste des problèmes (vide si la table est conforme).
 */
function resoudre(dumps) {
  const problems = [];
  const capDe = capacites();
  const flux = fluxDeclares();
  const transverse = new Set(CT.DEPS.filter(d => d.nature === 'transverse').flatMap(d => d.de.match(/\bCS\d\d\b/g) || []));
  const vus = new Set();
  const etape = (r, ou) => {
    const p = lire(r);
    if (!p) { problems.push(`passage ${ou} : référence illisible « ${r} » (attendu « <clé> <étape> »)`); return null; }
    if (!dumps[p.k]) { problems.push(`passage ${ou} : logigramme inconnu ${p.k}`); return null; }
    const s = dumps[p.k].steps.find(x => x.num === p.num);
    if (!s) { problems.push(`passage ${ou} : étape inconnue ${p.k} ${p.num}`); return null; }
    return { ...p, texte: `${s.title} : ${s.desc || ''}` };
  };
  const out = [];
  PASSAGES.forEach((p, i) => {
    const ou = `${i + 1} (${p.de} vers ${p.vers})`;
    if (!NATURES.includes(p.nature)) problems.push(`passage ${ou} : nature inconnue « ${p.nature} »`);
    const a = etape(p.de, ou), b = etape(p.vers, ou);
    if (!a || !b) return;
    if (a.k === b.k) problems.push(`passage ${ou} : les deux étapes sont dans le même logigramme ; c'est un flux, pas un passage`);
    const cle = `${p.de}>${p.vers}`;
    if (vus.has(cle)) problems.push(`passage ${ou} : déclaré deux fois`);
    vus.add(cle);
    const cote = !p.cite ? '' : a.texte.includes(p.cite) ? 'de' : b.texte.includes(p.cite) ? 'vers' : '';
    if (!cote) problems.push(`passage ${ou} : la citation « ${p.cite} » ne figure ni dans ${p.de} ni dans ${p.vers}`);
    const csA = capDe(a.k, a.num), csB = capDe(b.k, b.num);
    const hors = csA !== csB && !flux.has(`${csA}>${csB}`) && !transverse.has(csA) && !transverse.has(csB);
    out.push({ ...p, n: i + 1, from: a, to: b, cote, csDe: csA, csVers: csB, hors });
  });
  return { passages: out, problems, capaciteEtape: capDe, fluxDeclares: flux };
}

module.exports = { PASSAGES, resoudre };
