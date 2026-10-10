/**
 * Requêtes pures sur l'index du graphe. Chaque fonction ne fait que suivre des arêtes typées :
 * l'application n'a jamais à « savoir » le corpus, elle le lit.
 */
import type {
  ArchitecturePoint, Capability, DecisionSheet, Deliverable, EdgeType, Gate, GraphEdge, GraphIndex, GraphNode, Guarantee, Indicator,
  NodeType, Programme, Service, Step, SubCapability, Workflow, Workstream,
} from './types';

const nodesOut = <T extends GraphNode>(ix: GraphIndex, id: string, type: EdgeType, want?: NodeType): T[] =>
  (ix.out.get(id) ?? []).filter(e => e.type === type).map(e => ix.byId.get(e.to)!).filter(n => n && (!want || n.type === want)) as T[];
const nodesIn = <T extends GraphNode>(ix: GraphIndex, id: string, type: EdgeType, want?: NodeType): T[] =>
  (ix.inn.get(id) ?? []).filter(e => e.type === type).map(e => ix.byId.get(e.from)!).filter(n => n && (!want || n.type === want)) as T[];

export const get = <T extends GraphNode = GraphNode>(ix: GraphIndex, id: string): T => {
  const n = ix.byId.get(id);
  if (!n) throw new Error(`nœud inconnu : ${id}`);
  return n as T;
};
export const ofType = <T extends GraphNode>(ix: GraphIndex, type: T['type']): T[] => (ix.byType.get(type) ?? []) as T[];

// ---- niveau 1 / 2 -------------------------------------------------------------------------
export const capabilities = (ix: GraphIndex): Capability[] => ofType<Capability>(ix, 'Capability');

/** Sous-capacités dans l'ordre de lecture retenu pour les documents de flux (sinon l'ordre du corpus). */
export function subCapabilities(ix: GraphIndex, csId: string): SubCapability[] {
  const cs = get<Capability>(ix, csId);
  const subs = nodesOut<SubCapability>(ix, csId, 'HAS_SUBCAPABILITY');
  const rank = new Map(cs.ordreLecture.map((id, i) => [id, i]));
  return subs.sort((a, b) => (rank.get(a.id) ?? 99) - (rank.get(b.id) ?? 99));
}

/** Dépendances sortantes d'une capacité (flux DEPS), avec la nature du lien. */
export const dependencies = (ix: GraphIndex, csId: string): { to: Capability; edge: GraphEdge }[] =>
  (ix.out.get(csId) ?? []).filter(e => e.type === 'DEPENDS_ON').map(e => ({ to: get<Capability>(ix, e.to), edge: e }));

// ---- niveau 3 -----------------------------------------------------------------------------
/** Workflows rattachés à titre principal à une capacité, dans l'ordre du corpus. */
export const workflowsOf = (ix: GraphIndex, csId: string): Workflow[] => nodesOut<Workflow>(ix, csId, 'REALIZED_BY');

/** Workflows qui réalisent une sous-capacité, avec la plage d'étapes lisible. */
export const workflowsOfSub = (ix: GraphIndex, subId: string): { wf: Workflow; spec: string; steps: string[] }[] =>
  (ix.out.get(subId) ?? []).filter(e => e.type === 'REALIZED_BY').map(e => ({ wf: get<Workflow>(ix, e.to), spec: e.spec ?? '', steps: e.steps ?? [] }));

export const stepsOf = (ix: GraphIndex, wfId: string): Step[] =>
  nodesOut<Step>(ix, wfId, 'HAS_STEP').sort((a, b) => a.order - b.order);

export const servicesOfWorkflow = (ix: GraphIndex, wfId: string): Service[] =>
  nodesOut<Service>(ix, wfId, 'HAS_SERVICE').sort((a, b) => a.ref.localeCompare(b.ref));

/** Services habilitants rattachés à une sous-capacité par leurs étapes (arête ENABLES). */
export const servicesOfSub = (ix: GraphIndex, subId: string): Service[] =>
  nodesIn<Service>(ix, subId, 'ENABLES').sort((a, b) => a.workflow.localeCompare(b.workflow) || a.ref.localeCompare(b.ref));

export const servicesOfStep = (ix: GraphIndex, stepId: string): Service[] => nodesIn<Service>(ix, stepId, 'SUPPORTS');
export const stepsOfService = (ix: GraphIndex, svcId: string): Step[] => nodesOut<Step>(ix, svcId, 'SUPPORTS');

/** Flux principal d'un workflow (étape → étape), puis boucles de retour. */
export const flowsOf = (ix: GraphIndex, wfId: string): { flow: GraphEdge[]; loops: GraphEdge[] } => {
  const steps = new Set(stepsOf(ix, wfId).map(s => s.id));
  const flow: GraphEdge[] = [], loops: GraphEdge[] = [];
  for (const id of steps) for (const e of ix.out.get(id) ?? []) {
    if (e.type === 'FLOWS_TO') flow.push(e);
    else if (e.type === 'LOOPS_TO') loops.push(e);
  }
  return { flow, loops };
};

export const indicatorsOf = (ix: GraphIndex, wfId: string): Indicator[] => nodesIn<Indicator>(ix, wfId, 'MEASURES');

/**
 * Cadre d'une capacité : ce qui la déclenche, et l'effet souverain qu'elle produit.
 *
 * Ce sont les deux nœuds qui ouvrent et ferment le schéma du document Word de capacité
 * (`corpus/archi/flows/build_capa_flows.js`). Le document y énonce ce que la capacité apporte — les
 * effets attendus — et les capacités qui l'alimentent ou qu'elle alimente. Tout vient du graphe :
 * `entree` et `effet` de la capacité, sa liste d'`effets`, et ses arêtes `DEPENDS_ON`.
 *
 * `lien` cite les capacités concernées ; `apports` dit, comme le nœud d'entrée ou d'effet du document,
 * ce que chacune fournit : « Reçoit de CS05 · CS07 - Orientation : … ». Les dépendances de même texte
 * sont regroupées, comme dans le document, qui les écrit par ligne de `DEPS`.
 */
export interface CapabilityFraming {
  entree: { titre: string; desc: string; lien: string; apports: string[] };
  effet: { titre: string; desc: string; lien: string; apports: string[] };
}
export function capabilityFraming(ix: GraphIndex, csId: string): CapabilityFraming {
  const cs = get<Capability>(ix, csId);
  const liste = (ids: string[]) => [...new Set(ids)].sort().join(' · ');
  /**
   * Les dépendances génériques (« toutes les capacités → CS10 », marquées `all` à l'export) sont
   * écartées, comme le fait le document : cet apport-là est porté par le cadre transverse, pas par
   * l'effet propre de la capacité. Les inclure faisait dire à CS01 « fournit à toutes les capacités »
   * là où le document dit « fournit à CS02 ».
   */
  const amont = (ix.inn.get(csId) ?? []).filter(e => e.type === 'DEPENDS_ON' && e.nature !== 'transverse' && !e.all);
  const aval = (ix.out.get(csId) ?? []).filter(e => e.type === 'DEPENDS_ON' && !e.all);
  const nomme = (es: typeof amont, bout: 'from' | 'to') => liste(es.map(e => e[bout]));
  const detaille = (es: typeof amont, bout: 'from' | 'to', verbe: string) => {
    const parQuoi = new Map<string, string[]>();
    for (const e of es) parQuoi.set(String(e.quoi ?? ''), [...(parQuoi.get(String(e.quoi ?? '')) ?? []), e[bout]]);
    return [...parQuoi].map(([quoi, ids]) => `${verbe} ${liste(ids)}${quoi ? ` - ${quoi}` : ''}`);
  };
  return {
    entree: {
      titre: cs.entree?.titre ?? '',
      desc: cs.entree?.desc ?? '',
      lien: amont.length ? `Reçoit de ${nomme(amont, 'from')}` : '',
      apports: detaille(amont, 'from', 'Reçoit de'),
    },
    effet: {
      titre: cs.effet?.titre ?? '',
      desc: cs.effets.join(' · '),
      lien: aval.length ? `Fournit à ${nomme(aval, 'to')}` : '',
      apports: detaille(aval, 'to', 'Fournit à'),
    },
  };
}

// ---- passages entre logigrammes, parcours d'une capacité ------------------------------------
/** Un passage d'un logigramme à un autre (`PASSES_TO`), avec ses deux étapes. */
export interface Passage { edge: GraphEdge; from: Step; to: Step }
const passage = (ix: GraphIndex, e: GraphEdge): Passage => ({ edge: e, from: get<Step>(ix, e.from), to: get<Step>(ix, e.to) });
const parOrdre = (a: Passage, b: Passage) => (a.edge.order ?? 0) - (b.edge.order ?? 0);
/** Passages qui partent d'une étape vers un autre logigramme. */
export const passagesFrom = (ix: GraphIndex, stepId: string): Passage[] =>
  (ix.out.get(stepId) ?? []).filter(e => e.type === 'PASSES_TO').map(e => passage(ix, e)).sort(parOrdre);
/** Passages qui arrivent à une étape depuis un autre logigramme. */
export const passagesTo = (ix: GraphIndex, stepId: string): Passage[] =>
  (ix.inn.get(stepId) ?? []).filter(e => e.type === 'PASSES_TO').map(e => passage(ix, e)).sort(parOrdre);

/**
 * Le parcours d'une capacité, du début à la fin : les logigrammes qui la portent, ce qui passe de l'un à
 * l'autre, ce qui entre depuis d'autres capacités et ce qui en sort, vers quelle capacité et quel
 * logigramme.
 *
 * Tout est lu dans le graphe. La capacité d'une étape est calculée à l'export (`Step.capability`) ; un
 * passage (`PASSES_TO`) n'existe que si le texte d'une étape le nomme. Deux choses restent visibles au
 * lieu d'être comblées : un logigramme qui se poursuit dans une autre capacité (son propre flux franchit
 * la frontière, `continuations`), et un flux déclaré entre capacités qu'aucun passage n'établit
 * (`sansPassage`, arêtes `DEPENDS_ON` dont `passages` vaut 0 ; les flux génériques « toutes » et la
 * gouvernance transverse en sont exclus, comme du cadre de la capacité).
 */
export interface Parcours {
  capability: Capability;
  /** logigrammes qui portent au moins une étape de la capacité, dans l'ordre de lecture de ses sous-capacités */
  lanes: { wf: Workflow; steps: Step[]; total: number; principal: boolean }[];
  internes: Passage[];
  entrees: Passage[];
  sorties: Passage[];
  continuations: { edge: GraphEdge; from: Step; to: Step; sens: 'entree' | 'sortie' }[];
  sansPassage: { edge: GraphEdge; autre: Capability; sens: 'entree' | 'sortie' }[];
}

export function parcoursOf(ix: GraphIndex, csId: string): Parcours {
  const cs = get<Capability>(ix, csId);
  const dans = (s: Step) => s.capability === csId;
  const ordre: Workflow[] = [];
  const ajoute = (w: Workflow) => { if (!ordre.some(x => x.id === w.id)) ordre.push(w); };
  for (const s of subCapabilities(ix, csId)) for (const { wf } of workflowsOfSub(ix, s.id)) ajoute(wf);
  for (const w of ofType<Workflow>(ix, 'Workflow')) ajoute(w);
  const lanes = ordre
    .map(wf => { const all = stepsOf(ix, wf.id); return { wf, steps: all.filter(dans), total: all.length, principal: wf.capability === csId }; })
    .filter(l => l.steps.length > 0);
  const ici = lanes.flatMap(l => l.steps);
  const internes: Passage[] = [], entrees: Passage[] = [], sorties: Passage[] = [];
  const continuations: Parcours['continuations'] = [];
  for (const s of ici) {
    for (const p of passagesFrom(ix, s.id)) (dans(p.to) ? internes : sorties).push(p);
    for (const p of passagesTo(ix, s.id)) if (!dans(p.from)) entrees.push(p);
    for (const e of ix.out.get(s.id) ?? []) {
      if (e.type !== 'FLOWS_TO') continue;
      const t = get<Step>(ix, e.to);
      if (!dans(t)) continuations.push({ edge: e, from: s, to: t, sens: 'sortie' });
    }
    for (const e of ix.inn.get(s.id) ?? []) {
      if (e.type !== 'FLOWS_TO') continue;
      const f = get<Step>(ix, e.from);
      if (!dans(f)) continuations.push({ edge: e, from: f, to: s, sens: 'entree' });
    }
  }
  const nu = (e: GraphEdge) => e.type === 'DEPENDS_ON' && !e.all && e.nature !== 'transverse' && e.passages === 0;
  const sansPassage: Parcours['sansPassage'] = [
    ...(ix.inn.get(csId) ?? []).filter(nu).map(e => ({ edge: e, autre: get<Capability>(ix, e.from), sens: 'entree' as const })),
    ...(ix.out.get(csId) ?? []).filter(nu).map(e => ({ edge: e, autre: get<Capability>(ix, e.to), sens: 'sortie' as const })),
  ];
  return { capability: cs, lanes, internes: internes.sort(parOrdre), entrees: entrees.sort(parOrdre), sorties: sorties.sort(parOrdre), continuations, sansPassage };
}

// ---- garanties transverses -------------------------------------------------------------------
/**
 * État d'une garantie pour une capacité, tel que le corpus l'écrit — trois cas, lus dans le texte
 * de l'arête `GUARANTEES` et non décidés ici :
 *  — `portee`     : la capacité porte la garantie en propre, et cite l'étape ou le service qui la tient ;
 *  — `deleguee`   : « — », la capacité ne la porte pas en propre (elle est assurée ailleurs, le plus
 *                   souvent par CS09) ; le texte dit par qui ;
 *  — `aconfirmer` : le corpus ne permet pas encore de l'établir, en tout ou en partie.
 *
 * Aucun quatrième cas n'est inventé : un texte qui ne dit rien de tout cela est compté « portée »,
 * puisque c'est ce que le corpus affirme en l'écrivant.
 */
export type GuaranteeStatus = 'portee' | 'deleguee' | 'aconfirmer';
export const guaranteeStatus = (text: string): GuaranteeStatus =>
  /^(Assurée par|Non portée)/.test(text.trim()) ? 'deleguee' : /À confirmer/.test(text) ? 'aconfirmer' : 'portee';

export interface GuaranteeCell { guarantee: Guarantee; text: string; status: GuaranteeStatus }

/** Les garanties d'une capacité, dans l'ordre des sept du cadrage. */
export function guaranteesOf(ix: GraphIndex, csId: string): GuaranteeCell[] {
  const ordre = ofType<Guarantee>(ix, 'Guarantee');
  const par = new Map<string, string>();
  for (const e of ix.out.get(csId) ?? []) if (e.type === 'GUARANTEES') par.set(e.to, e.text ?? '');
  return ordre
    .filter(g => par.has(g.id))
    .map(g => ({ guarantee: g, text: par.get(g.id)!, status: guaranteeStatus(par.get(g.id)!) }));
}

// ---- registre des points d'architecture ----------------------------------------------------
/**
 * Points d'architecture qui concernent un objet.
 *
 * Le filtre de type n'est pas décoratif : `CONCERNS` part **aussi** des fiches de décision (52 arêtes
 * sur 149). Sans lui, une fiche était rendue parmi les points — et comptée comme un point ouvert,
 * puisqu'elle ne porte pas de nature.
 */
export const pointsConcerning = (ix: GraphIndex, id: string): ArchitecturePoint[] =>
  nodesIn<ArchitecturePoint>(ix, id, 'CONCERNS', 'ArchitecturePoint').sort((a, b) => a.order - b.order);

/** Fiches de décision qui concernent un objet — l'autre origine de `CONCERNS`. */
export const sheetsConcerning = (ix: GraphIndex, id: string): DecisionSheet[] =>
  nodesIn<DecisionSheet>(ix, id, 'CONCERNS', 'DecisionSheet').sort((a, b) => a.order - b.order);

/** Tous les points, dans l'ordre du corpus. */
export const architecturePoints = (ix: GraphIndex): ArchitecturePoint[] =>
  ofType<ArchitecturePoint>(ix, 'ArchitecturePoint').slice().sort((a, b) => a.order - b.order);

/** Ce qu'un point concerne — capacités, sous-capacités, workflows, services — dans l'ordre du graphe. */
export const concernedBy = (ix: GraphIndex, pointId: string): GraphNode[] =>
  nodesOut<GraphNode>(ix, pointId, 'CONCERNS');

/**
 * Dénombrement par type de ce qu'un point concerne. C'est un **comptage d'arêtes**, pas une mesure
 * d'importance : le corpus ne porte ni criticité, ni score d'impact, et on n'en fabrique pas. Un point
 * qui concerne beaucoup d'objets est un point étendu, ce qui n'est pas la même chose qu'un point grave.
 */
export function concernCounts(ix: GraphIndex, pointId: string): { type: NodeType; n: number }[] {
  const by = new Map<NodeType, number>();
  for (const n of concernedBy(ix, pointId)) by.set(n.type, (by.get(n.type) ?? 0) + 1);
  return [...by.entries()].map(([type, n]) => ({ type, n })).sort((a, b) => b.n - a.n);
}

/**
 * Empreinte structurelle d'une capacité : des **dénombrements d'arêtes**, rien d'autre.
 *
 * Le corpus ne porte ni criticité, ni score de confiance, ni indice d'impact, et l'écran n'en fabrique
 * pas. Ce qu'on peut dire sans rien inventer, c'est ce que la capacité porte — et le dire hiérarchise
 * déjà la lecture. Une capacité étendue n'est pas une capacité critique : le lecteur en juge.
 *
 * `workflows` ne compte que les workflows **propres** à la capacité (arête `REALIZED_BY` partant d'elle),
 * `external` ceux d'une autre capacité appelés par une de ses sous-capacités — la même distinction que
 * la vue focus, qui les marque « autre capacité ». Les deux comptes se partitionnent : la somme des
 * workflows propres fait les 25 du corpus, celle des services les 390.
 */
export interface CapabilityCounts {
  subs: number; workflows: number; external: number; services: number; points: number; open: number;
}
export function capabilityCounts(ix: GraphIndex, csId: string): CapabilityCounts {
  const subs = nodesOut<SubCapability>(ix, csId, 'HAS_SUBCAPABILITY');
  const own = workflowsOf(ix, csId);
  const ownIds = new Set(own.map(w => w.id));
  const external = new Set<string>();
  for (const s of subs) for (const { wf } of workflowsOfSub(ix, s.id)) if (!ownIds.has(wf.id)) external.add(wf.id);
  const services = own.reduce((n, w) => n + servicesOfWorkflow(ix, w.id).length, 0);
  const pts = pointsConcerning(ix, csId);
  return {
    subs: subs.length, workflows: own.length, external: external.size, services,
    points: pts.length, open: pts.filter(p => p.kind !== 'Décision prise').length,
  };
}

/** Empreinte d'un workflow : étapes, services habilitants, points d'architecture qui le concernent. */
export const workflowCounts = (ix: GraphIndex, wfId: string): { steps: number; services: number; points: number } => ({
  steps: stepsOf(ix, wfId).length,
  services: servicesOfWorkflow(ix, wfId).length,
  points: pointsConcerning(ix, wfId).length,
});

/** La fiche qui instruit un point, s'il en a une (les points de doctrine encore ouverts en ont une). */
export const sheetOf = (ix: GraphIndex, pointId: string): DecisionSheet | undefined =>
  nodesIn<DecisionSheet>(ix, pointId, 'INSTRUCTS')[0];

// ---- Phase 0 : composantes, livrables, jalons ----------------------------------------------
/** Le programme de la Phase 0, s'il est dans le graphe. */
export const programme = (ix: GraphIndex): Programme | undefined => ofType<Programme>(ix, 'Programme')[0];
export const workstreams = (ix: GraphIndex): Workstream[] =>
  ofType<Workstream>(ix, 'Workstream').slice().sort((a, b) => a.order - b.order);
export const gates = (ix: GraphIndex): Gate[] => ofType<Gate>(ix, 'Gate').slice().sort((a, b) => a.order - b.order);
/** Ce qu'un jalon exige : des livrables, ou pour le lancement une composante. */
export const requiredBy = (ix: GraphIndex, gateId: string): (Deliverable | Workstream)[] =>
  nodesOut<Deliverable | Workstream>(ix, gateId, 'REQUIRES');
export const producersOf = (ix: GraphIndex, delivId: string): Workstream[] => nodesIn<Workstream>(ix, delivId, 'PRODUCES');
/** Composantes dont le travail est exigé par un jalon — directement, ou par un livrable qu'elles produisent. */
export function feedersOf(ix: GraphIndex, gateId: string): Workstream[] {
  const out = new Map<string, Workstream>();
  for (const x of requiredBy(ix, gateId)) {
    if (x.type === 'Workstream') out.set(x.id, x);
    else for (const w of producersOf(ix, x.id)) out.set(w.id, w);
  }
  return [...out.values()].sort((a, b) => a.order - b.order);
}

/**
 * La Phase 0 découpée en fenêtres, une par jalon : du mois qui suit le jalon précédent au mois du
 * jalon. Chaque fenêtre porte le jalon, les livrables qu'il exige et les composantes qui s'y
 * **engagent** (dont le premier mois tombe dans la fenêtre). Source unique de la mise en page et des
 * chapitres : les deux découpent la Phase 0 de la même façon.
 */
export interface GateWindow { gate: Gate; debut: number; fin: number; engagees: Workstream[]; livrables: Deliverable[] }
export function gateWindows(ix: GraphIndex): GateWindow[] {
  const ws = workstreams(ix);
  let avant = 0;
  return gates(ix).map(gate => {
    const w: GateWindow = {
      gate, debut: avant + 1, fin: gate.mois,
      engagees: ws.filter(x => x.debut > avant && x.debut <= gate.mois),
      livrables: requiredBy(ix, gate.id).filter((d): d is Deliverable => d.type === 'Deliverable'),
    };
    avant = gate.mois;
    return w;
  });
}

/**
 * Portée d'une composante sur le cadre d'architecture : ce qu'elle instruit ou met à l'épreuve.
 * Des dénombrements d'arêtes (`ADDRESSES`, `EXERCISES`, `BASELINES`), par type de cible — jamais une note.
 */
export function reachCounts(ix: GraphIndex, wsId: string): { type: NodeType; n: number }[] {
  const by = new Map<NodeType, number>();
  for (const e of ix.out.get(wsId) ?? []) {
    if (e.type !== 'ADDRESSES' && e.type !== 'EXERCISES' && e.type !== 'BASELINES') continue;
    const n = ix.byId.get(e.to);
    if (n) by.set(n.type, (by.get(n.type) ?? 0) + 1);
  }
  const ordre: NodeType[] = ['ArchitecturePoint', 'Workflow', 'SubCapability', 'E2EIndicator'];
  return ordre.filter(t => by.has(t)).map(type => ({ type, n: by.get(type)! }));
}

// ---- voisinage générique (panneau de détail) -----------------------------------------------
export interface Neighbour { edge: GraphEdge; node: GraphNode; direction: 'out' | 'in' }
export function neighbours(ix: GraphIndex, id: string): Neighbour[] {
  const res: Neighbour[] = [];
  for (const e of ix.out.get(id) ?? []) res.push({ edge: e, node: get(ix, e.to), direction: 'out' });
  for (const e of ix.inn.get(id) ?? []) res.push({ edge: e, node: get(ix, e.from), direction: 'in' });
  return res;
}

/** Regroupe le voisinage par (type d'arête, sens) pour un affichage lisible. */
export function neighboursGrouped(ix: GraphIndex, id: string): { key: string; edge: EdgeType; direction: 'out' | 'in'; items: Neighbour[] }[] {
  const groups = new Map<string, Neighbour[]>();
  for (const n of neighbours(ix, id)) {
    const key = `${n.edge.type}:${n.direction}`;
    (groups.get(key) ?? groups.set(key, []).get(key)!).push(n);
  }
  return [...groups.entries()].map(([key, items]) => ({ key, edge: items[0].edge.type, direction: items[0].direction, items }));
}

/** Minuscules sans accents : « detection » retrouve « Détection ». */
export const fold = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const haystack = (n: GraphNode): string =>
  fold(`${n.id} ${n.label} ${'ref' in n ? n.ref : ''} ${'num' in n ? n.num : ''}`);

/** Nœuds correspondant à la requête : tous les termes doivent figurer, sans tenir compte des accents ni de la casse. */
function matches(ix: GraphIndex, q: string): GraphNode[] {
  const terms = fold(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return ix.graph.nodes.filter(n => { const hay = haystack(n); return terms.every(t => hay.includes(t)); });
}

/**
 * Recherche plein texte (libellé, référence, identifiant), sans index externe.
 * Un identifiant ou un libellé qui commence par la requête passe avant les autres ; `types` restreint
 * les résultats à certains types de nœuds.
 */
export function search(ix: GraphIndex, q: string, limit = 30, types?: readonly NodeType[]): GraphNode[] {
  const s = fold(q.trim());
  const rank = (n: GraphNode): number => (fold(n.id).startsWith(s) || fold(n.label).startsWith(s) ? 0 : 1);
  const found = matches(ix, q).filter(n => !types || types.includes(n.type));
  return found.map((n, i) => ({ n, i, r: rank(n) })).sort((a, b) => a.r - b.r || a.i - b.i).slice(0, limit).map(x => x.n);
}

/** Types des nœuds trouvés par la requête et leur nombre, du plus fréquent au moins fréquent. */
export function searchFacets(ix: GraphIndex, q: string): { type: NodeType; n: number }[] {
  const counts = new Map<NodeType, number>();
  for (const n of matches(ix, q)) counts.set(n.type, (counts.get(n.type) ?? 0) + 1);
  return [...counts.entries()].map(([type, n]) => ({ type, n })).sort((a, b) => b.n - a.n || a.type.localeCompare(b.type));
}

// ---- comparaison de deux capacités ---------------------------------------------------------
export interface CapabilityComparison {
  a: Capability;
  b: Capability;
  countsA: CapabilityCounts;
  countsB: CapabilityCounts;
  /** logigrammes mobilisés par les deux capacités (les leurs, et ceux que leurs sous-capacités appellent) */
  sharedWorkflows: Workflow[];
  /** liens de dépendance entre les deux capacités, dans un sens ou dans l'autre */
  links: { from: Capability; to: Capability; edge: GraphEdge }[];
  /** garanties : état de chaque garantie pour chacune des deux capacités */
  guarantees: { guarantee: Guarantee; a: GuaranteeCell; b: GuaranteeCell }[];
}

/** Rapproche deux capacités à partir des seules arêtes du graphe : dénombrements, logigrammes communs, dépendances, garanties. */
export function compareCapabilities(ix: GraphIndex, aId: string, bId: string): CapabilityComparison {
  const a = get<Capability>(ix, aId);
  const b = get<Capability>(ix, bId);
  const mobilised = (id: string): Workflow[] => {
    const seen = new Map<string, Workflow>(workflowsOf(ix, id).map(w => [w.id, w]));
    for (const s of subCapabilities(ix, id)) for (const { wf } of workflowsOfSub(ix, s.id)) seen.set(wf.id, wf);
    return [...seen.values()];
  };
  const idsB = new Set(mobilised(bId).map(w => w.id));
  const links = [[a, b], [b, a]].flatMap(([from, to]) =>
    dependencies(ix, from.id).filter(d => d.to.id === to.id).map(d => ({ from, to, edge: d.edge })));
  const cellsB = new Map(guaranteesOf(ix, bId).map(c => [c.guarantee.id, c]));
  return {
    a, b,
    countsA: capabilityCounts(ix, aId),
    countsB: capabilityCounts(ix, bId),
    sharedWorkflows: mobilised(aId).filter(w => idsB.has(w.id)),
    links,
    guarantees: guaranteesOf(ix, aId).flatMap(cell => {
      const other = cellsB.get(cell.guarantee.id);
      return other ? [{ guarantee: cell.guarantee, a: cell, b: other }] : [];
    }),
  };
}
