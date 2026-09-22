/**
 * Rendu React Flow d'une mise en page calculée (graph/layout.ts). Les vues ne font que choisir la mise en page.
 *
 * Le composant ne porte plus aucune commande : elles sont réunies dans CommandRail, au-dessus de la
 * scène. Le fournisseur React Flow est posé par App, de sorte que la barre de commandes accède au zoom.
 */
import { useMemo, type MouseEvent } from 'react';
import { Background, BackgroundVariant, Controls, MarkerType, MiniMap, ReactFlow, type Edge, type Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { LEdge, Layout } from '../graph/layout';
import type { Curve, ViewOptions } from '../graph/viewOptions';
import type { Revealed } from '../graph/reveal';
import type { PathSelection } from '../graph/paths';
import { PALETTES, type Colors } from '../theme';
import { NODE_TYPES } from './nodes';

/** Tracé des liens : intitulés Mermaid à gauche, types d'arête React Flow à droite. */
const EDGE_TYPE: Record<Curve, string> = { linear: 'straight', basis: 'smoothstep', cardinal: 'default', step: 'step' };

const edgeStyle = (e: LEdge, c: Colors): Partial<Edge> => {
  switch (e.style) {
    case 'produit': return { style: { stroke: c.core.stroke, strokeWidth: 1.8 } };
    case 'socle': return { style: { stroke: c.habil.stroke, strokeWidth: 1.6, strokeDasharray: '6 4' } };
    case 'retour': return { style: { stroke: c.learn.stroke, strokeWidth: 1.4, strokeDasharray: '2 4' } };
    case 'orientation': return { style: { stroke: c.link.stroke, strokeWidth: 1.4, strokeDasharray: '2 4' } };
    case 'transverse': return { style: { stroke: c.gov.stroke, strokeWidth: 1.2, strokeDasharray: '1 4' } };
    case 'flow': return { style: { stroke: c.ink2, strokeWidth: 1.8 } };
    case 'branch': return { style: { stroke: c.decision.stroke, strokeWidth: 1.6 } };
    case 'loop': return { style: { stroke: c.link.stroke, strokeWidth: 1.4, strokeDasharray: '5 4' }, animated: true };
    default: return { style: { stroke: c.muted2, strokeWidth: 1.2 } };
  }
};

export interface FlowCanvasProps {
  layout: Layout;
  selectedId?: string;
  onSelect: (id: string) => void;
  /** clé de remontage : un changement de vue réapplique fitView */
  viewKey: string;
  options: ViewOptions;
  /** ce qui est visible à l'étape courante de la révélation progressive */
  revealed: Revealed;
  /** chemin isolé : le reste du flux est atténué, jamais masqué (le contexte doit rester lisible) */
  path?: PathSelection;
  /** en mode présentation, mini-map et contrôles du canevas s'effacent */
  bare?: boolean;
}

/** Opacité d'un élément : d'abord la révélation, puis l'atténuation hors chemin. */
const DIMMED = 0.14;

export function FlowCanvas({ layout, selectedId, onSelect, viewKey, options, revealed, path, bare = false }: FlowCanvasProps) {
  const colors = PALETTES[options.theme];
  const reversed = layout.direction === 'RL' || layout.direction === 'BT';

  // la révélation progressive joue sur l'opacité : les positions ne bougent pas, le schéma ne « saute » jamais
  const nodes = useMemo<Node[]>(() => layout.nodes.map(n => {
    const on = revealed.nodes.has(n.id);
    const inPath = !path || path.nodes.has(n.id);
    return {
      id: n.id, type: n.kind, position: { x: n.x, y: n.y }, data: n.data,
      // dimensions portées par le nœud lui-même : React Flow en a besoin pour la mini-carte,
      // qui ne mesure pas le DOM. Le style les reprend pour le rendu.
      width: n.w, height: n.h,
      style: { width: n.w, height: n.h, opacity: on ? (inPath ? 1 : DIMMED) : 0, pointerEvents: on ? 'auto' : 'none' },
      selected: n.id === selectedId, draggable: n.kind !== 'phase', selectable: on && n.kind !== 'phase',
    };
  }), [layout, selectedId, revealed, path]);

  const edges = useMemo<Edge[]>(() => layout.edges.map(e => {
    const h = e.orientation === 'h';
    const styled = edgeStyle(e, colors);
    return {
      id: e.id, source: e.from, target: e.to, label: e.label,
      sourceHandle: h ? (reversed ? 'l' : 'r') : reversed ? 't' : 'b',
      targetHandle: h ? (reversed ? 'r' : 'l') : reversed ? 'b' : 't',
      type: EDGE_TYPE[options.curve],
      markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16, color: (styled.style as { stroke: string }).stroke },
      labelStyle: { fontSize: 10, fill: colors.ink2 }, labelBgStyle: { fill: colors.surface, fillOpacity: .9 }, labelBgPadding: [4, 2] as [number, number],
      ...styled,
      style: {
        ...(styled.style ?? {}),
        opacity: revealed.edges.has(e.id) ? (!path || path.edges.has(e.id) ? 1 : DIMMED) : 0,
      },
    };
  }), [layout, options.curve, colors, reversed, revealed, path]);

  return (
    <ReactFlow
      key={viewKey}
      nodes={nodes}
      edges={edges}
      nodeTypes={NODE_TYPES}
      fitView
      fitViewOptions={{ padding: 0.12, maxZoom: 1.2 }}
      minZoom={0.15}
      nodesConnectable={false}
      elementsSelectable
      onNodeClick={(_: MouseEvent, node: Node) => onSelect(node.id)}
      onPaneClick={() => onSelect('')}
      proOptions={{ hideAttribution: true }}
    >
      <Background variant={BackgroundVariant.Dots} color={colors.line} gap={22} size={1.4} />
      {!bare && <Controls showInteractive={false} />}
      {!bare && (
        <MiniMap
          pannable zoomable
          nodeColor={(n) => {
            const d = n.data as Record<string, unknown>;
            if (n.type === 'step') return d.decision ? colors.decision.stroke : d.governance ? colors.gov.stroke : d.human ? colors.human.stroke : colors.core.stroke;
            if (n.type === 'service') return colors.sentinel.stroke;
            return colors.core.stroke;
          }}
          maskColor={options.theme === 'sombre' ? 'rgba(8,12,19,.74)' : 'rgba(243,245,248,.74)'}
        />
      )}
    </ReactFlow>
  );
}
