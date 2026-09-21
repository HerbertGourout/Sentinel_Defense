import type { Graph, GraphEdge, GraphIndex, GraphNode, NodeType } from './types';

/** Construit l'index du graphe (pur, sans dépendance à React). */
export function buildIndex(graph: Graph): GraphIndex {
  const byId = new Map<string, GraphNode>();
  const byType = new Map<NodeType, GraphNode[]>();
  const out = new Map<string, GraphEdge[]>();
  const inn = new Map<string, GraphEdge[]>();
  for (const n of graph.nodes) {
    byId.set(n.id, n);
    const list = byType.get(n.type) ?? [];
    list.push(n);
    byType.set(n.type, list);
  }
  for (const e of graph.edges) {
    (out.get(e.from) ?? out.set(e.from, []).get(e.from)!).push(e);
    (inn.get(e.to) ?? inn.set(e.to, []).get(e.to)!).push(e);
  }
  return { graph, byId, byType, out, inn };
}

/** Vérifie que le fichier chargé a bien la forme attendue (garde-fou au démarrage). */
export function assertGraph(g: unknown): Graph {
  const x = g as Graph;
  if (!x || !Array.isArray(x.nodes) || !Array.isArray(x.edges) || !x.meta) throw new Error('graph.json : structure inattendue');
  if (x.meta.version !== '1.0') throw new Error(`graph.json : version ${x.meta.version} non prise en charge (attendu 1.0)`);
  return x;
}
