/**
 * Nœuds React Flow de l'explorateur. Chaque composant reçoit les données calculées par graph/layout.ts.
 * Les poignées (handles) existent dans les deux orientations : gauche→droite (carte, focus) et haut→bas (flux).
 */
import type { CSSProperties } from 'react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { issuesLabel } from '../graph/layout';
import { C, csPalette, type Palette } from '../theme';

const Handles = () => (
  <>
    <Handle id="l" type="target" position={Position.Left} className="sd-handle" />
    <Handle id="t" type="target" position={Position.Top} className="sd-handle" />
    <Handle id="r" type="source" position={Position.Right} className="sd-handle" />
    <Handle id="b" type="source" position={Position.Bottom} className="sd-handle" />
  </>
);

const box = (pal: Palette, selected: boolean | undefined, extra: CSSProperties = {}): CSSProperties => ({
  background: pal.fill, border: `1.5px solid ${pal.stroke}`, borderRadius: 6, padding: '8px 10px',
  boxShadow: selected ? `0 0 0 3px ${C.accent}55` : '0 1px 2px rgba(11,18,32,.08)', width: '100%', height: '100%', boxSizing: 'border-box',
  fontFamily: 'Calibri, Carlito, "Segoe UI", Arial, sans-serif', color: C.ink2, overflow: 'hidden', ...extra,
});
const Badge = ({ text, pal }: { text: string; pal: Palette }) => (
  <span style={{ background: pal.badge, color: C.white, fontSize: 10.5, fontWeight: 700, borderRadius: 3, padding: '1px 6px', letterSpacing: .3 }}>{text}</span>
);

// ---- capacité (carte, focus) ----------------------------------------------------------------
export type CapabilityData = { label: string; kind: string; objectif: string; nSub: number };
export type CapabilityNode = Node<CapabilityData, 'capability'>;
export function CapabilityNodeView({ id, data, selected }: NodeProps<CapabilityNode>) {
  const pal = csPalette(id);
  return (
    <div style={box(pal, selected)}>
      <Handles />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <Badge text={id} pal={pal} />
        <span style={{ fontSize: 10, color: C.muted }}>{data.kind} · {data.nSub} sous-capacités</span>
      </div>
      <div style={{ fontSize: 12.5, fontWeight: 700, color: C.ink, lineHeight: 1.25 }}>{data.label}</div>
    </div>
  );
}

// ---- bande pleine largeur (habilitante, transverse) ------------------------------------------
export type BandNode = Node<CapabilityData, 'band'>;
export function BandNodeView({ id, data, selected }: NodeProps<BandNode>) {
  const pal = csPalette(id);
  return (
    <div style={box(pal, selected, { background: pal.band, display: 'flex', alignItems: 'center', gap: 12 })}>
      <Handles />
      <Badge text={id} pal={pal} />
      <div>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: C.ink }}>{data.label}</div>
        <div style={{ fontSize: 10.5, color: C.muted }}>{data.kind} · {data.nSub} sous-capacités</div>
      </div>
    </div>
  );
}

// ---- sous-capacité (focus) -------------------------------------------------------------------
export type SubData = { label: string; sub: string; selected: boolean };
export type SubNode = Node<SubData, 'sub'>;
export function SubNodeView({ data, selected }: NodeProps<SubNode>) {
  const pal = csPalette(data.sub);
  return (
    <div style={box(pal, selected, { background: data.selected ? C.surface : pal.fill, borderWidth: data.selected ? 2.5 : 1.5 })}>
      <Handles />
      <Badge text={data.sub} pal={pal} />
      <div style={{ fontSize: 11.5, marginTop: 4, lineHeight: 1.25, color: C.ink }}>{data.label}</div>
    </div>
  );
}

// ---- workflow (focus) ------------------------------------------------------------------------
export type WorkflowData = { label: string; key: string; nSteps: number; nServices: number; external: boolean };
export type WorkflowNode = Node<WorkflowData, 'workflow'>;
export function WorkflowNodeView({ data, selected }: NodeProps<WorkflowNode>) {
  const pal = data.external ? C.link : C.core;
  return (
    <div style={box(pal, selected, { background: C.surface })}>
      <Handles />
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Badge text={data.external ? 'workflow · autre capacité' : 'workflow'} pal={pal} />
        <span style={{ fontSize: 10, color: C.muted }}>{data.nSteps} ét. · {data.nServices} serv.</span>
      </div>
      <div style={{ fontSize: 12, fontWeight: 700, marginTop: 4, color: C.ink }}>{data.label}</div>
    </div>
  );
}

// ---- service habilitant (focus) --------------------------------------------------------------
export type ServiceData = { label: string; ref: string; workflow: string; valeur: string };
export type ServiceNode = Node<ServiceData, 'service'>;
export function ServiceNodeView({ data, selected }: NodeProps<ServiceNode>) {
  return (
    <div style={box(C.sentinel, selected)}>
      <Handles />
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <Badge text={`${data.workflow} ${data.ref}`} pal={C.sentinel} />
      </div>
      <div style={{ fontSize: 11.5, marginTop: 3, lineHeight: 1.2, color: C.ink }}>{data.label}</div>
    </div>
  );
}

// ---- étape (flux d'un workflow) --------------------------------------------------------------
// Une décision porte le glyphe ◆ et la liste de ses issues, comme la cellule de décision des
// documents Word (mermaid2docx.js) : l'écran et le document disent la même chose.
export type StepData = {
  num: string; label: string; desc: string; decision: boolean; governance: boolean; human: boolean; nature: string;
  issues: { label: string; to: string }[];
};
export type StepNode = Node<StepData, 'step'>;
export function StepNodeView({ data, selected }: NodeProps<StepNode>) {
  const pal = data.decision ? C.decision : data.governance ? C.gov : data.human ? C.human : C.core;
  return (
    <div style={box(pal, selected, { background: data.decision ? pal.fill : C.surface, borderStyle: data.decision ? 'dashed' : 'solid' })}>
      <Handles />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Badge text={data.decision ? `◆ Décision ${data.num}` : `Étape ${data.num}`} pal={pal} />
        {data.nature !== 'Étape métier' && !data.decision && <span style={{ fontSize: 10, color: pal.stroke, fontWeight: 700 }}>{data.nature}</span>}
      </div>
      <div style={{ fontSize: 12, fontWeight: 700, marginTop: 3, color: C.ink, lineHeight: 1.2 }}>{data.label}</div>
      {data.decision && data.issues.length > 0
        ? <div style={{ fontSize: 10.5, color: pal.stroke, marginTop: 3, fontWeight: 700, lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{issuesLabel(data.issues)}</div>
        : data.desc && <div style={{ fontSize: 10.5, color: C.muted, marginTop: 2, lineHeight: 1.2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{data.desc}</div>}
    </div>
  );
}

// ---- phase (étiquette de zone, flux) ---------------------------------------------------------
export type PhaseData = { label: string; palette: string };
export type PhaseNode = Node<PhaseData, 'phase'>;
export function PhaseNodeView({ data }: NodeProps<PhaseNode>) {
  const pal = data.palette === 'governance' || data.palette === 'security' ? C.gov : data.palette === 'human' ? C.human : data.palette === 'decision' ? C.decision : C.core;
  return (
    <div style={{ ...box(pal, false, { background: pal.band, borderStyle: 'none', borderLeft: `4px solid ${pal.stroke}`, borderRadius: 3 }), fontSize: 11, color: C.ink2, lineHeight: 1.25 }}>
      {data.label}
    </div>
  );
}

export const NODE_TYPES = {
  capability: CapabilityNodeView, band: BandNodeView, sub: SubNodeView, workflow: WorkflowNodeView, service: ServiceNodeView, step: StepNodeView, phase: PhaseNodeView,
};
