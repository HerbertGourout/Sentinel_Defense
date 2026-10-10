/**
 * Rendu React Flow d'une mise en page calculée (graph/layout.ts). Les vues ne font que choisir la mise en page.
 *
 * Le composant ne porte plus aucune commande : elles sont réunies dans CommandRail, au-dessus de la
 * scène. Le fournisseur React Flow est posé par App, de sorte que la barre de commandes accède au zoom.
 */
import { useEffect, useMemo, type MouseEvent } from 'react';
import { Background, BackgroundVariant, Controls, MarkerType, MiniMap, ReactFlow, useReactFlow, type Edge, type Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { LEdge, Layout } from '../graph/layout';
import type { Curve, ViewOptions } from '../graph/viewOptions';
import type { Revealed } from '../graph/reveal';
import type { PathSelection } from '../graph/paths';
import type { Bounds } from '../graph/phases';
import { PALETTES, csPalette, paletteByName, type Colors } from '../theme';
import { NODE_TYPES } from './nodes';

/** Tracé des liens : intitulés Mermaid à gauche, types d'arête React Flow à droite. */
const EDGE_TYPE: Record<Curve, string> = { linear: 'straight', basis: 'smoothstep', cardinal: 'default', step: 'step' };

const edgeStyle = (style: LEdge['style'], c: Colors): Partial<Edge> => {
  switch (style) {
    case 'produit': return { style: { stroke: c.core.stroke, strokeWidth: 1.8 } };
    case 'socle': return { style: { stroke: c.habil.stroke, strokeWidth: 1.6, strokeDasharray: '6 4' } };
    case 'retour': return { style: { stroke: c.learn.stroke, strokeWidth: 1.4, strokeDasharray: '2 4' } };
    case 'orientation': return { style: { stroke: c.link.stroke, strokeWidth: 1.4, strokeDasharray: '2 4' } };
    case 'transverse': return { style: { stroke: c.gov.stroke, strokeWidth: 1.2, strokeDasharray: '1 4' } };
    case 'flow': return { style: { stroke: c.ink2, strokeWidth: 1.8 } };
    case 'branch': return { style: { stroke: c.decision.stroke, strokeWidth: 1.6 } };
    case 'loop': return { style: { stroke: c.link.stroke, strokeWidth: 1.4, strokeDasharray: '5 4' }, animated: true };
    // passages d'un logigramme à l'autre : la teinte des services SENTINEL, pleine pour une suite,
    // tiretée pour un appui ; un passage hors des flux déclarés prend la teinte de gouvernance
    case 'passage': return { style: { stroke: c.sentinel.stroke, strokeWidth: 2.2 } };
    case 'appui': return { style: { stroke: c.sentinel.stroke, strokeWidth: 1.8, strokeDasharray: '6 3' } };
    case 'ecart': return { style: { stroke: c.gov.stroke, strokeWidth: 2, strokeDasharray: '3 3' } };
    case 'poursuite': return { style: { stroke: c.muted, strokeWidth: 1.6, strokeDasharray: '1 3' } };
    default: return { style: { stroke: c.muted2, strokeWidth: 1.2 } };
  }
};

/** Natures de dépendance de la carte. Elle remplace les libellés d'arête, illisibles au zoom d'ensemble ;
 *  le texte complet de chaque dépendance reste dans l'inspecteur, sur l'arête « Alimente ». */
const NATURES: { style: LEdge['style']; label: string }[] = [
  { style: 'produit', label: 'Produit consommé en aval' },
  { style: 'socle', label: 'Socle : la mémoire alimente' },
  { style: 'retour', label: 'Boucle de retour' },
  { style: 'orientation', label: 'Orientation' },
  { style: 'transverse', label: 'Gouvernance transverse' },
  { style: 'passage', label: "Passage : la sortie devient l'entrée" },
  { style: 'appui', label: "Appui : l'étape puise dans ce que l'autre met à disposition" },
  { style: 'ecart', label: 'Passage hors des flux déclarés entre capacités' },
  { style: 'poursuite', label: 'Le logigramme se poursuit dans une autre capacité' },
];

/** La légende ne s'affiche que si le schéma mêle au moins deux natures de liens. */
const legendeUtile = (present: Set<string>) => NATURES.filter(n => present.has(n.style)).length >= 2;

function Legend({ colors, present }: { colors: Colors; present: Set<string> }) {
  const shown = NATURES.filter(n => present.has(n.style));
  if (!legendeUtile(present)) return null;
  return (
    <div className="sd-legend">
      {shown.map(n => {
        const st = edgeStyle(n.style, colors).style as { stroke: string; strokeDasharray?: string };
        return (
          <span key={n.style} className="sd-legend-item">
            <svg width="26" height="8" aria-hidden="true">
              <line x1="0" y1="4" x2="26" y2="4" stroke={st.stroke} strokeWidth="2"
                strokeDasharray={st.strokeDasharray} />
            </svg>
            {n.label}
          </span>
        );
      })}
    </div>
  );
}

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
  /** chemin éclairé au survol d'une étape — atténuation plus légère que l'isolement, et transitoire */
  hoverPath?: PathSelection;
  /** signalé au survol d'une étape ; chaîne vide quand le pointeur quitte le nœud */
  onHover?: (stepId: string) => void;
  /** en mode présentation, mini-map et contrôles du canevas s'effacent */
  bare?: boolean;
  /** emprise à cadrer : la scène suit la lecture chapitre par chapitre (graph/phases.ts) */
  focus?: Bounds;
}

/**
 * Cadre la scène sur une emprise quand elle change, sans remonter le composant.
 *
 * `fitBounds` vient du contexte React Flow, dont le fournisseur est posé par App : ce petit composant
 * existe pour appeler le crochet sans le faire dans FlowCanvas, qui rend `<ReactFlow>` lui-même.
 *
 * Défaut mesuré que cet effet corrige : sortir de la présentation puis y revenir laissait le flux entier
 * à 0,26 de zoom — 82 px par étape contre 433 une fois cadré —, **et même une flèche ne le récupérait
 * pas** tant qu'on ne franchissait pas un chapitre. En soutenance, sortir une fois pour répondre à une
 * question perdait le cadrage pour de bon.
 *
 * Deux causes enchaînées. D'abord `active` : en présentation la scène quitte le `SplitPane` et change de
 * place dans l'arbre, donc React **remonte** `<ReactFlow>` ; l'emprise, elle, est la même qu'avant la
 * sortie, de sorte que sans `active` dans les dépendances l'effet ne se rejouait pas. Ensuite la course :
 * au remontage React Flow procède à son propre ajustement initial **après** avoir mesuré les nœuds, et
 * celui-ci écrase le nôtre sans laisser de trace. D'où la fenêtre de reprise ci-dessous — on repose le
 * cadrage à 250 ms puis à 700 ms. Les trois appels visent la même emprise et s'animent vers elle : à
 * l'œil, un seul mouvement. `useNodesInitialized` serait plus élégant, mais il ne passe jamais à vrai
 * ici (vérifié) et l'effet ne se déclenchait plus du tout.
 */
const REPRISES_MS = [250, 700];

function FocusOn({ box, active }: { box?: Bounds; active: boolean }) {
  const { fitBounds } = useReactFlow();
  const { x, y, width, height } = box ?? { x: 0, y: 0, width: 0, height: 0 };
  useEffect(() => {
    // l'emprise suffit à décider : App n'en fournit qu'en présentation, ou sur la Phase 0 lue jalon par jalon
    if (!width || !height) return;
    const cible = { x, y, width, height };
    const poser = () => fitBounds(cible, { padding: 0.16, duration: 420 });
    poser();
    const minuteries = REPRISES_MS.map(ms => setTimeout(poser, ms));
    return () => minuteries.forEach(clearTimeout);
  }, [fitBounds, active, x, y, width, height]);
  return null;
}

/** Opacité d'un élément : d'abord la révélation, puis l'atténuation hors chemin. */
const DIMMED = 0.14;
/** Le survol éclaire sans effacer : l'atténuation y est bien plus légère que l'isolement. */
const HOVER_DIMMED = 0.3;

export function FlowCanvas({ layout, selectedId, onSelect, viewKey, options, revealed, path, hoverPath, onHover, bare = false, focus }: FlowCanvasProps) {
  const colors = PALETTES[options.theme];
  const reversed = layout.direction === 'RL' || layout.direction === 'BT';
  const stylesPresents = useMemo(() => new Set<string>(layout.edges.map(e => e.style)), [layout]);
  const legendeVisible = !bare && legendeUtile(stylesPresents);

  // la révélation progressive joue sur l'opacité : les positions ne bougent pas, le schéma ne « saute » jamais
  const nodes = useMemo<Node[]>(() => layout.nodes.map(n => {
    const on = revealed.nodes.has(n.id);
    const dim = path ? (path.nodes.has(n.id) ? 1 : DIMMED)
      : hoverPath ? (hoverPath.nodes.has(n.id) ? 1 : HOVER_DIMMED)
      : 1;
    return {
      id: n.id, type: n.kind, position: { x: n.x, y: n.y }, data: n.data,
      // dimensions portées par le nœud lui-même : React Flow en a besoin pour la mini-carte,
      // qui ne mesure pas le DOM. Le style les reprend pour le rendu.
      width: n.w, height: n.h,
      style: { width: n.w, height: n.h, opacity: on ? dim : 0, pointerEvents: on ? 'auto' : 'none' },
      selected: n.id === selectedId, draggable: n.kind !== 'phase', selectable: on && n.kind !== 'phase',
    };
  }), [layout, selectedId, revealed, path, hoverPath]);

  const edges = useMemo<Edge[]>(() => layout.edges.map(e => {
    const h = e.orientation === 'h';
    const styled = edgeStyle(e.style, colors);
    // React Flow n'applique `style` qu'au tracé : le libellé d'une arête garde son opacité propre.
    // Sans le lui passer aussi, les « Oui » et « Non » d'une décision flottaient sur un schéma encore
    // vide pendant la révélation — du texte avant le graphe.
    const op = revealed.edges.has(e.id)
      ? (path ? (path.edges.has(e.id) ? 1 : DIMMED) : hoverPath ? (hoverPath.edges.has(e.id) ? 1 : HOVER_DIMMED) : 1)
      : 0;
    return {
      id: e.id, source: e.from, target: e.to, label: e.label,
      sourceHandle: h ? (reversed ? 'l' : 'r') : reversed ? 't' : 'b',
      targetHandle: h ? (reversed ? 'r' : 'l') : reversed ? 'b' : 't',
      type: EDGE_TYPE[options.curve],
      markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16, color: (styled.style as { stroke: string }).stroke },
      labelStyle: { fontSize: 10, fill: colors.ink2, opacity: op },
      labelBgStyle: { fill: colors.surface, fillOpacity: op * 0.9 },
      labelBgPadding: [4, 2] as [number, number],
      ...styled,
      style: {
        ...(styled.style ?? {}),
        opacity: op,
        // le chemin survolé s'épaissit légèrement : l'œil le suit sans que rien ne disparaisse
        ...(hoverPath?.edges.has(e.id) ? { strokeWidth: 2.6 } : {}),
      },
    };
  }), [layout, options.curve, colors, reversed, revealed, path, hoverPath]);

  return (
    <ReactFlow
      key={viewKey}
      nodes={nodes}
      edges={edges}
      nodeTypes={NODE_TYPES}
      fitView
      // Marge haute en pixels réels : le bandeau de titre est posé en surimpression au-dessus de la
      // scène et masquait le premier rang des vues dont le contenu touche le haut du cadre (registre).
      // En présentation il n'y a pas de bandeau, et le schéma doit occuper tout ce qu'il peut : la
      // borne de zoom y est relevée, sans quoi un schéma peu dense reste petit sur un écran de salle.
      // Même logique en bas quand une légende est affichée : posée en surimpression dans le coin, elle
      // masquait le début de la dernière bande de la carte (CS10) au cadrage initial. Elle est posée au-dessus
      // des contrôles du canevas : son bord haut est à environ 212 px du bas (mesuré), d'où 225 px.
      fitViewOptions={bare
        ? { padding: '2%', maxZoom: 2.2 }
        : { padding: { top: '62px', right: '2%', bottom: legendeVisible ? '225px' : '2%', left: '2%' }, maxZoom: 1.35 }}
      minZoom={0.15}
      // React Flow recadre la vue sur le nœud qui prend le focus : un clic près du bord faisait
      // glisser tout le schéma. On ne déplace la vue que lorsque le lecteur le demande.
      autoPanOnNodeFocus={false}
      nodesConnectable={false}
      elementsSelectable
      onNodeClick={(_: MouseEvent, node: Node) => onSelect(node.id)}
      onNodeMouseEnter={(_: MouseEvent, node: Node) => onHover?.(node.type === 'step' ? node.id : '')}
      onNodeMouseLeave={() => onHover?.('')}
      onPaneClick={() => { onSelect(''); onHover?.(''); }}
      proOptions={{ hideAttribution: true }}
    >
      <FocusOn box={focus} active={bare} />
      <Background variant={BackgroundVariant.Dots} color={colors.line} gap={22} size={1.4} />
      {!bare && <Legend colors={colors} present={stylesPresents} />}
      {!bare && <Controls showInteractive={false} />}
      {/* pas de mini-carte quand la scène est cadrée chapitre par chapitre : elle couvrait le bas du chapitre */}
      {!bare && !focus && (
        <MiniMap
          pannable zoomable
          nodeColor={(n) => {
            // la mini-carte doit se lire comme une miniature du schéma : mêmes teintes métier
            const d = n.data as Record<string, unknown>;
            if (n.type === 'step' || n.type === 'station') return d.decision ? colors.decision.stroke : d.governance ? colors.gov.stroke : d.human ? colors.human.stroke : colors.core.stroke;
            if (n.type === 'service') return colors.sentinel.stroke;
            if (n.type === 'portal') return d.hors ? colors.gov.stroke : d.vide ? colors.muted2 : csPalette(String(d.cs ?? ''), colors).stroke;
            if (n.type === 'point' || n.type === 'workstream' || n.type === 'gate' || n.type === 'deliverable') return paletteByName(String(d.palette ?? ''), colors).stroke;
            if (n.type === 'capability' || n.type === 'band') return csPalette(n.id, colors).stroke;
            if (n.type === 'sub') return csPalette(String(d.sub ?? ''), colors).stroke;
            if (n.type === 'phase') return colors.muted2;
            return colors.core.stroke;
          }}
          maskColor={options.theme === 'sombre' ? 'rgba(8,12,19,.74)' : 'rgba(243,245,248,.74)'}
        />
      )}
    </ReactFlow>
  );
}
