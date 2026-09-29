/**
 * Chemin d'une étape dans un flux — couche pure, testée dans test/ui.test.ts.
 *
 * « Isoler le chemin » répond à une question du corpus, pas à un effet d'interface : *par où passe-t-on
 * pour arriver à cette étape, et qu'est-ce qui en découle ?* Le parcours ne suit que des arêtes du
 * graphe (`FLOWS_TO` en amont et en aval) ; les boucles de retour (`LOOPS_TO`) sont ajoutées lorsque
 * leurs deux extrémités appartiennent déjà au chemin, jamais pour l'étendre.
 */
import type { GraphIndex, Step } from './types';

export interface PathSelection {
  /** étape d'origine */
  from: string;
  nodes: Set<string>;
  edges: Set<string>;
  /** nombre d'étapes en amont et en aval, pour l'affichage */
  upstream: number;
  downstream: number;
}

const walk = (ix: GraphIndex, start: string, direction: 'out' | 'inn'): Set<string> => {
  const seen = new Set<string>();
  const queue = [start];
  while (queue.length) {
    const id = queue.shift()!;
    for (const e of (direction === 'out' ? ix.out : ix.inn).get(id) ?? []) {
      if (e.type !== 'FLOWS_TO') continue;
      const next = direction === 'out' ? e.to : e.from;
      if (next === start || seen.has(next)) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  return seen;
};

/** Amont, étape et aval d'une étape, avec les liens et les phases traversées. */
export function isolatePath(ix: GraphIndex, stepId: string): PathSelection {
  const step = ix.byId.get(stepId);
  if (!step || step.type !== 'Step') return { from: stepId, nodes: new Set(), edges: new Set(), upstream: 0, downstream: 0 };
  const up = walk(ix, stepId, 'inn');
  const down = walk(ix, stepId, 'out');
  const nodes = new Set<string>([stepId, ...up, ...down]);

  // les phases traversées restent visibles : ce sont les chapitres du chemin
  for (const id of [...nodes]) {
    const n = ix.byId.get(id);
    if (n && n.type === 'Step' && n.zone) nodes.add(n.zone);
  }

  const edges = new Set<string>();
  for (const id of nodes) {
    for (const e of ix.out.get(id) ?? []) {
      if ((e.type === 'FLOWS_TO' || e.type === 'LOOPS_TO') && nodes.has(e.to)) edges.add(`${e.from}>${e.to}`);
    }
  }
  // les boucles portent un identifiant préfixé dans les mises en page (layout.ts)
  for (const id of nodes) {
    for (const e of ix.out.get(id) ?? []) {
      if (e.type === 'LOOPS_TO' && nodes.has(e.to)) edges.add(`loop:${e.from}>${e.to}`);
    }
  }
  return { from: stepId, nodes, edges, upstream: up.size, downstream: down.size };
}

/**
 * Voisinage immédiat d'une étape : elle-même, ce qui y entre et ce qui en sort, à un pas.
 *
 * C'est la lecture du survol, et elle est volontairement différente de l'isolement. Sur un flux
 * linéaire — la majorité des vingt-cinq — l'amont et l'aval d'une étape forment le flux entier :
 * éclairer « le chemin » n'y distingue rien. Le voisinage répond à une question qui a toujours une
 * réponse : *d'où vient cette étape, et où va-t-elle ?* Les boucles de retour comptent comme des
 * liens, puisqu'elles sont un chemin réel du corpus.
 */
export function stepNeighbourhood(ix: GraphIndex, stepId: string): PathSelection {
  const step = ix.byId.get(stepId);
  if (!step || step.type !== 'Step') return { from: stepId, nodes: new Set(), edges: new Set(), upstream: 0, downstream: 0 };

  const nodes = new Set<string>([stepId]);
  const edges = new Set<string>();
  const link = (e: { type: string; from: string; to: string }) => {
    if (e.type !== 'FLOWS_TO' && e.type !== 'LOOPS_TO') return false;
    edges.add(`${e.from}>${e.to}`);
    if (e.type === 'LOOPS_TO') edges.add(`loop:${e.from}>${e.to}`);
    return true;
  };

  let upstream = 0, downstream = 0;
  for (const e of ix.inn.get(stepId) ?? []) if (link(e)) { if (!nodes.has(e.from)) upstream++; nodes.add(e.from); }
  for (const e of ix.out.get(stepId) ?? []) if (link(e)) { if (!nodes.has(e.to)) downstream++; nodes.add(e.to); }

  // la phase de l'étape reste lisible : c'est le chapitre dans lequel on se trouve
  if (step.zone) nodes.add(step.zone);
  return { from: stepId, nodes, edges, upstream, downstream };
}

/** Intitulé lisible du chemin isolé, pour le panneau et la barre. */
export const pathLabel = (ix: GraphIndex, p: PathSelection): string => {
  const s = ix.byId.get(p.from) as Step | undefined;
  return s ? `étape ${s.num} : ${p.upstream} en amont, ${p.downstream} en aval` : '';
};
