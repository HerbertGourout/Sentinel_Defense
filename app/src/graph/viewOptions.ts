/**
 * Options d'affichage des schémas (direction, style de courbe, thème) et réorientation des mises en page.
 *
 * Couche pure, sans React : `orient()` est une fonction déterministe d'une mise en page vers une autre,
 * testée dans test/graph.test.ts au même titre que les mises en page elles-mêmes. Aucune donnée du corpus
 * n'est lue ni modifiée ici : une réorientation ne change que des coordonnées.
 */
import type { LEdge, LNode, Layout } from './layout';

/** Sens de lecture, mêmes intitulés que Mermaid : haut→bas, gauche→droite, droite→gauche, bas→haut. */
export type Direction = 'TB' | 'LR' | 'RL' | 'BT';

/** Style de tracé des liens, mêmes intitulés que Mermaid ; la correspondance React Flow est dans FlowCanvas. */
export type Curve = 'linear' | 'basis' | 'cardinal' | 'step';

/** Thème : la charte du corpus (couleurs des documents Word) ou sa variante sombre. */
export type ThemeMode = 'charte' | 'sombre';

/** `direction: null` = sens naturel de la vue (celui dans lequel elle a été dessinée, voir layout.ts). */
export interface ViewOptions { direction: Direction | null; curve: Curve; theme: ThemeMode }

/** Par défaut : sens naturel de la vue, tracé arrondi, et thème sombre — c'est là que la scène porte. */
// La charte claire est le theme par defaut : c'est celle des documents Word remis a l'institution,
// et c'est elle que porte `:root` — le premier rendu est donc deja le bon, sans transition visible.
export const DEFAULT_OPTIONS: ViewOptions = { direction: null, curve: 'basis', theme: 'charte' };

export const DIRECTIONS: { value: Direction; label: string }[] = [
  { value: 'TB', label: 'Haut → bas' }, { value: 'LR', label: 'Gauche → droite' },
  { value: 'RL', label: 'Droite → gauche' }, { value: 'BT', label: 'Bas → haut' },
];
export const CURVES: { value: Curve; label: string }[] = [
  { value: 'linear', label: 'Droit' }, { value: 'basis', label: 'Arrondi' },
  { value: 'cardinal', label: 'Courbe' }, { value: 'step', label: 'Angle droit' },
];
export const THEMES: { value: ThemeMode; label: string }[] = [
  { value: 'charte', label: 'Charte du corpus' }, { value: 'sombre', label: 'Sombre' },
];

export const isHorizontal = (d: Direction): boolean => d === 'LR' || d === 'RL';
const isReversed = (d: Direction): boolean => d === 'RL' || d === 'BT';

// Écarts appliqués lors d'une réorientation. Le sens naturel d'une vue n'est jamais recalculé
// (orient() le renvoie tel quel), donc ces valeurs ne changent pas l'aspect par défaut.
const GAP_FLOW = 64, GAP_LANE = 28;

const round = (v: number) => Math.round(v * 10) / 10;

/**
 * Lecture logique d'une mise en page : rangs (positions successives dans le sens de lecture) et voies
 * (positions perpendiculaires à l'intérieur d'un rang). Les bandes et les phases sont mises à part :
 * elles ne participent pas à la progression du flux.
 *
 * Utilisé par `orient()` pour replacer les nœuds et par `reveal.ts` pour dérouler le schéma étape par étape.
 */
export interface Ranks {
  /** nœuds par rang, dans le sens de lecture ; à l'intérieur d'un rang, triés par voie */
  ranks: LNode[][];
  /** position de chaque rang dans la mise en page d'origine (même ordre que `ranks`) */
  keys: number[];
  bands: LNode[];
  phases: LNode[];
  flowOf: (n: LNode) => number;
  laneOf: (n: LNode) => number;
  flowSizeOf: (n: LNode) => number;
  laneSizeOf: (n: LNode) => number;
}

export function ranksOf(layout: Layout): Ranks {
  const h = isHorizontal(layout.direction), rev = isReversed(layout.direction);
  const flowOf = (n: LNode) => (h ? (rev ? -(n.x + n.w) : n.x) : rev ? -(n.y + n.h) : n.y);
  const laneOf = (n: LNode) => (h ? n.y : n.x);
  const flowSizeOf = (n: LNode) => (h ? n.w : n.h);
  const laneSizeOf = (n: LNode) => (h ? n.h : n.w);

  const bands = layout.nodes.filter(n => n.kind === 'band');
  const phases = layout.nodes.filter(n => n.kind === 'phase');
  const byRank = new Map<number, LNode[]>();
  for (const n of layout.nodes) {
    if (n.kind === 'band' || n.kind === 'phase') continue;
    const key = round(flowOf(n));
    (byRank.get(key) ?? byRank.set(key, []).get(key)!).push(n);
  }
  const keys = [...byRank.keys()].sort((a, b) => a - b);
  const ranks = keys.map(k => byRank.get(k)!.slice().sort((a, b) => laneOf(a) - laneOf(b)));
  return { ranks, keys, bands, phases, flowOf, laneOf, flowSizeOf, laneSizeOf };
}

/**
 * Réoriente une mise en page vers un autre sens de lecture.
 *
 * Le rang (position dans le sens de lecture) et la voie (position perpendiculaire) de chaque nœud sont
 * relus dans la mise en page d'origine, puis reposés avec les écarts du nouveau sens : les tailles des
 * boîtes étant conservées, les espacements sont recalculés et aucun chevauchement n'est introduit.
 * Les bandes (capacité habilitante et transverses) gardent leur position relative et s'empilent après
 * les voies ; les phases restent en marge du rang qu'elles annoncent.
 */
export function orient(layout: Layout, target: Direction): Layout {
  if (target === layout.direction) return layout;

  const newH = isHorizontal(target), newRev = isReversed(target);

  // 1. lecture logique de la mise en page d'origine : rangs (CS04/CS05 empilées, branches 8A/8B/8C), voies, bandes, phases
  const { ranks, keys: rankKeys, bands, phases, flowOf: natFlow, laneOf: natLane, flowSizeOf: natFlowSize, laneSizeOf: natLaneSize } = ranksOf(layout);
  const flowNodes = layout.nodes.filter(n => n.kind !== 'band' && n.kind !== 'phase');
  // tailles dans le nouveau sens : les boîtes ne tournent pas, seules les positions changent
  const newFlowSize = (n: LNode) => (newH ? n.w : n.h);
  const newLaneSize = (n: LNode) => (newH ? n.h : n.w);

  // 2. positions dans le nouveau sens de lecture
  const rankAt: number[] = [];
  let cursor = 0;
  for (const rank of ranks) {
    rankAt.push(cursor);
    cursor += Math.max(...rank.map(newFlowSize)) + GAP_FLOW;
  }
  const flowExtent = Math.max(0, cursor - GAP_FLOW);
  const laneSpan = (rank: LNode[]) => rank.reduce((t, n) => t + newLaneSize(n), 0) + GAP_LANE * (rank.length - 1);
  const laneExtent = ranks.length ? Math.max(...ranks.map(laneSpan)) : 0;

  const place = (n: LNode, flow: number, lane: number, w: number, h: number): LNode => ({
    ...n, w, h,
    x: newH ? (newRev ? flowExtent - flow - w : flow) : lane,
    y: newH ? lane : newRev ? flowExtent - flow - h : flow,
  });

  const nodes: LNode[] = [];
  const laneStartOf = new Map<number, number>();
  ranks.forEach((rank, ri) => {
    let lane = (laneExtent - laneSpan(rank)) / 2;
    laneStartOf.set(ri, lane);
    for (const n of rank) {
      nodes.push(place(n, rankAt[ri], lane, n.w, n.h));
      lane += newLaneSize(n) + GAP_LANE;
    }
  });

  // 3. bandes : elles couvrent le sens de lecture et s'empilent après les voies, en gardant leurs proportions
  if (bands.length) {
    const natFlowExtent = Math.max(1, ...flowNodes.map(n => natFlow(n) + natFlowSize(n))) - Math.min(0, ...flowNodes.map(natFlow));
    const natFlowMin = Math.min(...flowNodes.map(natFlow));
    const rows = [...new Set(bands.map(b => round(natLane(b))))].sort((a, b) => a - b);
    let lane = laneExtent + GAP_LANE;
    for (const row of rows) {
      const inRow = bands.filter(b => round(natLane(b)) === row).sort((a, b) => natFlow(a) - natFlow(b));
      const thickness = Math.max(...inRow.map(natLaneSize));
      for (const b of inRow) {
        const flow = ((natFlow(b) - natFlowMin) / natFlowExtent) * flowExtent;
        const size = (natFlowSize(b) / natFlowExtent) * flowExtent;
        nodes.push(place(b, flow, lane, newH ? size : thickness, newH ? thickness : size));
      }
      lane += thickness + GAP_LANE / 2;
    }
  }

  // 4. phases : étiquette en marge, sur le rang de l'étape qui les ancre
  for (const ph of phases) {
    const key = round(natFlow(ph));
    let ri = rankKeys.indexOf(key);
    if (ri < 0) ri = rankKeys.reduce((best, k, i) => (Math.abs(k - key) < Math.abs(rankKeys[best] - key) ? i : best), 0);
    const margin = (laneStartOf.get(ri) ?? 0) - newLaneSize(ph) - GAP_LANE;
    nodes.push(place(ph, rankAt[ri], margin, ph.w, ph.h));
  }

  // Une arête garde son rapport au sens de lecture : celles qui suivaient le flux le suivent encore,
  // celles qui lui étaient perpendiculaires le restent. La vue capacité en dépend — sa chaîne de
  // sous-capacités suit le sens choisi, et ses liens vers les segments de workflow le traversent.
  const axeNaturel: LEdge['orientation'] = isHorizontal(layout.direction) ? 'h' : 'v';
  const edges: LEdge[] = layout.edges.map(e => {
    const suitLeFlux = e.orientation === axeNaturel;
    return { ...e, orientation: (suitLeFlux === newH ? 'h' : 'v') as LEdge['orientation'] };
  });
  return { nodes, edges, direction: target };
}
