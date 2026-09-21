/**
 * Rendu React Flow d'une mise en page calculée (graph/layout.ts). Les vues ne font que choisir la mise en page.
 * Les options d'affichage (sens de lecture, tracé des liens, thème) viennent de graph/viewOptions.ts et sont
 * pilotées par la barre d'outils du schéma, rendue au-dessus du canevas.
 */
import { useMemo, type MouseEvent } from 'react';
import { Background, Controls, MarkerType, MiniMap, ReactFlow, ReactFlowProvider, type Edge, type Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { LEdge, Layout } from '../graph/layout';
import type { Curve, ViewOptions } from '../graph/viewOptions';
import type { Revealed } from '../graph/reveal';
import type { PlaybackPrefs } from '../prefs';
import type { Playback } from '../usePlayback';
import { PALETTES, type Colors } from '../theme';
import { NODE_TYPES } from './nodes';
import { DiagramToolbar } from './DiagramToolbar';
import { PlaybackBar } from './PlaybackBar';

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
  /** intitulé de la vue, repris dans le fichier exporté */
  title: string;
  options: ViewOptions;
  onOptionsChange: (patch: Partial<ViewOptions>) => void;
  /** ce qui est visible à l'étape courante de la révélation progressive */
  revealed: Revealed;
  playback: Playback;
  playbackPrefs: PlaybackPrefs;
  onPlaybackPrefs: (patch: Partial<PlaybackPrefs>) => void;
}

function Canvas({ layout, selectedId, onSelect, viewKey, title, options, onOptionsChange, revealed, playback, playbackPrefs, onPlaybackPrefs }: FlowCanvasProps) {
  const colors = PALETTES[options.theme];
  const reversed = layout.direction === 'RL' || layout.direction === 'BT';

  // la révélation progressive joue sur l'opacité : les positions ne bougent pas, le schéma ne « saute » jamais
  const nodes = useMemo<Node[]>(() => layout.nodes.map(n => {
    const on = revealed.nodes.has(n.id);
    return {
      id: n.id, type: n.kind, position: { x: n.x, y: n.y }, data: n.data,
      style: { width: n.w, height: n.h, opacity: on ? 1 : 0, pointerEvents: on ? 'auto' : 'none' },
      selected: n.id === selectedId, draggable: n.kind !== 'phase', selectable: on && n.kind !== 'phase',
    };
  }), [layout, selectedId, revealed]);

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
      style: { ...(styled.style ?? {}), opacity: revealed.edges.has(e.id) ? 1 : 0 },
    };
  }), [layout, options.curve, colors, reversed, revealed]);

  return (
    <>
      <DiagramToolbar layout={layout} title={title} options={options} onChange={onOptionsChange} />
      <PlaybackBar playback={playback} prefs={playbackPrefs} onPrefs={onPlaybackPrefs} />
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
        <Background color={colors.line} gap={24} />
        <Controls showInteractive={false} />
        <MiniMap pannable zoomable nodeColor={() => colors.core.band} maskColor={options.theme === 'sombre' ? 'rgba(13,19,29,.7)' : 'rgba(243,245,248,.7)'} />
      </ReactFlow>
    </>
  );
}

export function FlowCanvas(props: FlowCanvasProps) {
  // le fournisseur donne à la barre d'outils l'accès au zoom du canevas (useReactFlow)
  return <ReactFlowProvider><Canvas {...props} /></ReactFlowProvider>;
}
