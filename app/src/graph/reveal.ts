/**
 * Révélation progressive d'un schéma : découpe une mise en page en étapes successives.
 *
 * Couche pure, sans React ni minuterie — la lecture du temps est dans usePlayback.ts. L'ordre suit le
 * flux du schéma : les rangs de la mise en page (viewOptions.ranksOf) sont l'ordre de lecture du corpus,
 * pas un ordre inventé ici. Pour un workflow, un rang est une étape (8A, 8B et 8C apparaissent ensemble
 * parce que ce sont les branches d'une même décision) ; pour la carte, c'est un maillon de la chaîne.
 *
 * Chaque rang donne deux étapes : les nœuds, puis les liens qui les rejoignent — « d'abord ce qui agit,
 * ensuite ce qui relie ». Les bandes transverses (CS03, CS09, CS10) viennent en dernier : elles couvrent
 * tout le reste.
 */
import type { LNode, Layout } from './layout';
import { ranksOf } from './viewOptions';

export type RevealKind = 'nodes' | 'edges' | 'bands';

export interface RevealStep {
  kind: RevealKind;
  /** intitulé court affiché sous le compteur (ce que l'étape fait apparaître) */
  label: string;
  nodes: string[];
  edges: string[];
}

/** Ce qui est visible après `index` étapes ; `index < 0` = schéma vide, `index >= steps.length - 1` = tout. */
export interface Revealed { nodes: Set<string>; edges: Set<string> }

const numOf = (n: LNode): string => {
  const d = n.data as Record<string, unknown>;
  if (typeof d.num === 'string') return d.num;
  if (typeof d.sub === 'string') return d.sub;
  if (typeof d.ref === 'string') return `${String(d.workflow ?? '')} ${d.ref}`.trim();
  return n.id;
};

const listLabel = (nodes: LNode[]): string => {
  const names = nodes.map(numOf);
  return names.length <= 3 ? names.join(' · ') : `${names.slice(0, 3).join(' · ')} +${names.length - 3}`;
};

/** Découpe une mise en page en étapes de révélation, dans l'ordre de lecture du schéma. */
export function buildRevealSteps(layout: Layout): RevealStep[] {
  // découpe explicite (Phase 0 : un pas par jalon, avec ses mois, ses composantes et ses livrables)
  if (layout.chapters?.length) {
    return layout.chapters.map(c => ({ kind: 'nodes' as const, label: c.label, nodes: c.nodes, edges: [] }));
  }
  const { ranks, keys, bands, phases, flowOf } = ranksOf(layout);
  const steps: RevealStep[] = [];
  const seenNodes = new Set<string>();
  const seenEdges = new Set<string>();

  const round = (v: number) => Math.round(v * 10) / 10;
  // chaque phase apparaît avec le rang qu'elle annonce
  const phaseAt = (key: number) => phases.filter(p => round(flowOf(p)) === key);

  ranks.forEach((rank, i) => {
    const withPhases = [...phaseAt(keys[i]), ...rank];
    for (const n of withPhases) seenNodes.add(n.id);
    steps.push({ kind: 'nodes', label: listLabel(rank), nodes: withPhases.map(n => n.id), edges: [] });

    // les liens dont les deux extrémités sont désormais visibles (y compris les boucles de retour)
    const ready = layout.edges.filter(e => !seenEdges.has(e.id) && seenNodes.has(e.from) && seenNodes.has(e.to));
    if (ready.length) {
      for (const e of ready) seenEdges.add(e.id);
      steps.push({ kind: 'edges', label: `${ready.length} lien${ready.length > 1 ? 's' : ''}`, nodes: [], edges: ready.map(e => e.id) });
    }
  });

  if (bands.length) {
    for (const b of bands) seenNodes.add(b.id);
    const ready = layout.edges.filter(e => !seenEdges.has(e.id) && seenNodes.has(e.from) && seenNodes.has(e.to));
    for (const e of ready) seenEdges.add(e.id);
    steps.push({ kind: 'bands', label: `${listLabel(bands)} (transverses)`, nodes: bands.map(b => b.id), edges: ready.map(e => e.id) });
  }

  // garde-fou : rien ne doit rester invisible à la fin (liens dont une extrémité manque, cas non prévu)
  const rest = layout.edges.filter(e => !seenEdges.has(e.id));
  const missing = layout.nodes.filter(n => !seenNodes.has(n.id));
  if (rest.length || missing.length) {
    steps.push({ kind: 'edges', label: 'reste du schéma', nodes: missing.map(n => n.id), edges: rest.map(e => e.id) });
  }
  return steps;
}

/** Cumul des étapes 0 à `index` inclus. */
export function revealedAt(steps: RevealStep[], index: number): Revealed {
  const nodes = new Set<string>(), edges = new Set<string>();
  for (let i = 0; i <= Math.min(index, steps.length - 1); i++) {
    for (const id of steps[i].nodes) nodes.add(id);
    for (const id of steps[i].edges) edges.add(id);
  }
  return { nodes, edges };
}

/** Tout le schéma visible — utilisé par le mode « tout afficher ». */
export function revealAll(layout: Layout): Revealed {
  return { nodes: new Set(layout.nodes.map(n => n.id)), edges: new Set(layout.edges.map(e => e.id)) };
}

/**
 * Intitulés de ce qui vient d'apparaître — légende du mode présentation.
 *
 * Le libellé d'une `RevealStep` ne porte que des numéros (« 11A · 11B ») : utile sous un compteur,
 * muet pour une salle. On relit donc les nœuds dans la mise en page pour en donner les intitulés du
 * corpus, sans rien reformuler.
 *
 * Une étape sur deux ne fait apparaître que des liens : on remonte alors à la dernière qui a fait
 * apparaître des nœuds, sinon la légende clignoterait à chaque pas. C'est une fonction du seul index,
 * pas d'un état mémorisé — deux appels au même index donnent le même texte.
 */
export function revealedLabels(layout: Layout, steps: RevealStep[], index: number): string[] {
  const byId = new Map(layout.nodes.map(n => [n.id, n]));
  for (let i = Math.min(index, steps.length - 1); i >= 0; i--) {
    const labels = steps[i].nodes
      .map(id => byId.get(id))
      .filter((n): n is LNode => !!n && n.kind !== 'phase' && n.kind !== 'band')
      .map(n => String((n.data as { label?: unknown }).label ?? ''))
      .filter(Boolean);
    if (labels.length) return labels;
  }
  return [];
}
