// Chargement du graphe : un import statique de corpus/graph/graph.json (alias @graph dans vite.config.ts).
// Le fichier est dérivé du corpus par build_graph.js ; l'application ne le modifie jamais.
import raw from '@graph';
import { assertGraph, buildIndex } from './index';
import type { GraphIndex } from './types';

export const GRAPH: GraphIndex = buildIndex(assertGraph(raw));
