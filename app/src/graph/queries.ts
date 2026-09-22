/**
 * Requêtes pures sur l'index du graphe. Chaque fonction ne fait que suivre des arêtes typées :
 * l'application n'a jamais à « savoir » le corpus, elle le lit.
 */
import type {
  ArchitecturePoint, Capability, DecisionSheet, EdgeType, GraphEdge, GraphIndex, GraphNode, Indicator,
  NodeType, Service, Step, SubCapability, Workflow,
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

// ---- registre des points d'architecture ----------------------------------------------------
export const pointsConcerning = (ix: GraphIndex, id: string): ArchitecturePoint[] =>
  nodesIn<ArchitecturePoint>(ix, id, 'CONCERNS').sort((a, b) => a.order - b.order);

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

/** La fiche qui instruit un point, s'il en a une (les points de doctrine encore ouverts en ont une). */
export const sheetOf = (ix: GraphIndex, pointId: string): DecisionSheet | undefined =>
  nodesIn<DecisionSheet>(ix, pointId, 'INSTRUCTS')[0];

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

/** Recherche plein texte simple (libellé, référence, identifiant) — sans index externe. */
export function search(ix: GraphIndex, q: string, limit = 30): GraphNode[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const hits: GraphNode[] = [];
  for (const n of ix.graph.nodes) {
    const hay = `${n.id} ${n.label} ${'ref' in n ? n.ref : ''} ${'num' in n ? n.num : ''}`.toLowerCase();
    if (hay.includes(s)) { hits.push(n); if (hits.length >= limit) break; }
  }
  return hits;
}
