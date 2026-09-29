/**
 * Nœuds React Flow de l'explorateur. Chaque composant reçoit les données calculées par graph/layout.ts.
 *
 * Les couleurs sont celles de la charte — donc des documents Word. Ce qui a été modernisé est le
 * traitement : relief, bordure fine, lueur d'accent sur la sélection, élévation au survol. La
 * sémantique ne bouge pas, l'habillage porte le style.
 *
 * Les poignées existent dans les deux orientations : gauche→droite (carte, focus) et haut→bas (flux).
 */
import type { CSSProperties } from 'react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { concernLabel, issuesLabel, reachLabel } from '../graph/layout';
import { C, csPalette, paletteByName, type Palette } from '../theme';

const Handles = () => (
  <>
    <Handle id="l" type="target" position={Position.Left} className="sd-handle" />
    <Handle id="t" type="target" position={Position.Top} className="sd-handle" />
    <Handle id="r" type="source" position={Position.Right} className="sd-handle" />
    <Handle id="b" type="source" position={Position.Bottom} className="sd-handle" />
  </>
);

/**
 * Couleur des bordures autres que celle de gauche.
 *
 * `borderColor` est un raccourci pour les quatre côtés : le poser en même temps que l'accent
 * `borderLeftColor` que portent la plupart des nœuds laisse React arbitrer l'ordre d'application, et
 * il en avertit. On nomme donc les côtés un par un — l'accent de gauche reste maître de sa couleur.
 */
const sides = (c: string): CSSProperties => ({ borderTopColor: c, borderRightColor: c, borderBottomColor: c });

/** Boîte commune : relief discret au repos, anneau d'accent et élévation quand elle est sélectionnée. */
const box = (pal: Palette, selected: boolean | undefined, extra: CSSProperties = {}): CSSProperties => ({
  background: pal.fill,
  borderWidth: 1, borderStyle: 'solid', ...sides(pal.stroke), borderLeftColor: pal.stroke,
  borderRadius: 10,
  padding: '9px 12px',
  boxShadow: selected
    ? `0 0 0 3px ${C.glow}, 0 0 22px ${C.glow}, ${C.shadow3}`
    : C.shadow1,
  width: '100%', height: '100%', boxSizing: 'border-box',
  fontFamily: 'var(--sd-ui)', color: C.ink2, overflow: 'hidden',
  transition: 'box-shadow 180ms cubic-bezier(.2,.7,.3,1), transform 180ms cubic-bezier(.2,.7,.3,1), border-color 180ms',
  transform: selected ? 'translateY(-1px)' : undefined,
  ...extra,
});

const Badge = ({ text, pal }: { text: string; pal: Palette }) => (
  <span style={{
    background: pal.badge, color: C.white, fontSize: 10, fontWeight: 700, borderRadius: 999,
    padding: '2px 8px', letterSpacing: .4, whiteSpace: 'nowrap',
  }}>{text}</span>
);

// ---- capacité (carte, focus) ----------------------------------------------------------------
export type CapabilityData = { label: string; kind: string; objectif: string; nSub: number };
export type CapabilityNode = Node<CapabilityData, 'capability'>;
export function CapabilityNodeView({ id, data, selected }: NodeProps<CapabilityNode>) {
  const pal = csPalette(id);
  return (
    <div style={box(pal, selected, {
      background: `linear-gradient(160deg, ${pal.fill}, ${pal.band})`,
      borderLeftWidth: 3, borderLeftStyle: 'solid', borderLeftColor: pal.stroke,
    })}>
      <Handles />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <Badge text={id} pal={pal} />
        <span style={{ fontSize: 9.5, color: C.muted, textTransform: 'uppercase', letterSpacing: .08 }}>{data.kind} · {data.nSub}</span>
      </div>
      <div style={{ fontSize: 13, fontWeight: 650, color: C.ink, lineHeight: 1.24, letterSpacing: '-.01em' }}>{data.label}</div>
    </div>
  );
}

// ---- bande pleine largeur (habilitante, transverse) ------------------------------------------
export type BandNode = Node<CapabilityData, 'band'>;
export function BandNodeView({ id, data, selected }: NodeProps<BandNode>) {
  const pal = csPalette(id);
  return (
    <div style={box(pal, selected, {
      background: `linear-gradient(100deg, ${pal.band}, ${pal.fill})`,
      display: 'flex', alignItems: 'center', gap: 14, borderStyle: 'dashed',
    })}>
      <Handles />
      <Badge text={id} pal={pal} />
      <div>
        <div style={{ fontSize: 13, fontWeight: 650, color: C.ink, letterSpacing: '-.01em' }}>{data.label}</div>
        <div style={{ fontSize: 10, color: C.muted, textTransform: 'uppercase', letterSpacing: .08, marginTop: 2 }}>{data.kind} · {data.nSub} sous-capacités</div>
      </div>
    </div>
  );
}

// ---- sous-capacité (focus) -------------------------------------------------------------------
export type SubData = { label: string; desc?: string; sub: string; selected: boolean };
export type SubNode = Node<SubData, 'sub'>;
export function SubNodeView({ data, selected }: NodeProps<SubNode>) {
  const pal = csPalette(data.sub);
  return (
    <div style={box(pal, selected, {
      background: data.selected ? pal.band : C.surface,
      ...sides(data.selected ? pal.stroke : C.line),
      borderLeftWidth: 3, borderLeftStyle: 'solid', borderLeftColor: pal.stroke,
      boxShadow: data.selected && !selected ? `inset 0 0 0 1px ${pal.stroke}, ${C.shadow2}` : undefined,
    })}>
      <Handles />
      <Badge text={data.sub} pal={pal} />
      <div style={{ fontSize: 12, fontWeight: 600, marginTop: 6, lineHeight: 1.28, color: C.ink }}>{data.label}</div>
      {data.desc && (
        <div style={{ fontSize: 10, color: C.muted, marginTop: 3, lineHeight: 1.32, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {data.desc}
        </div>
      )}
    </div>
  );
}

// ---- segment de workflow (vue capacité) -------------------------------------------------------
// Reprend la carte de réalisation du document Word : « SENTINEL DEFENSE », l'intitulé du workflow et
// sa plage d'étapes, puis les services habilitants énumérés — cinq, puis le nombre restant. C'est là
// que le dossier dit ce que la plateforme apporte à cette sous-capacité.
export type WorkflowData = {
  label: string; key: string; nSteps: number; nServices: number; external: boolean;
  spec?: string; services?: string[]; reste?: number;
};
export type WorkflowNode = Node<WorkflowData, 'workflow'>;
export function WorkflowNodeView({ data, selected }: NodeProps<WorkflowNode>) {
  const pal = data.external ? C.link : C.sentinel;
  const liste = data.services ?? [];
  return (
    <div style={box(pal, selected, {
      background: C.surface, ...sides(C.line),
      borderTopWidth: 2, borderTopStyle: 'solid', borderTopColor: pal.stroke,
      display: 'flex', flexDirection: 'column', gap: 3,
    })}>
      <Handles />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 9, fontWeight: 750, letterSpacing: .12, textTransform: 'uppercase', color: pal.stroke }}>
          {data.external ? 'autre capacité' : 'Sentinel Defense'}
        </span>
        {data.spec && <span style={{ fontSize: 9.5, color: C.muted, whiteSpace: 'nowrap' }}>{data.spec}</span>}
      </div>
      <div style={{ fontSize: 12, fontWeight: 650, color: C.ink, lineHeight: 1.22 }}>{data.label}</div>
      {liste.map(t => (
        <div key={t} style={{ fontSize: 10, color: C.ink2, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          <span style={{ color: pal.stroke, fontWeight: 700 }}>•</span> {t}
        </div>
      ))}
      {!!data.reste && (
        <div style={{ fontSize: 10, color: C.muted, fontStyle: 'italic' }}>+ {data.reste} autres services, à lire dans le logigramme</div>
      )}
      {!liste.length && (
        <span style={{ fontSize: 9.5, color: C.muted, fontVariantNumeric: 'tabular-nums' }}>{data.nSteps} ét. · {data.nServices} serv.</span>
      )}
    </div>
  );
}

// ---- entrée et effet souverain (vue capacité) --------------------------------------------------
// Les deux nœuds qui ouvrent et ferment le schéma du document de capacité. L'effet est le seul endroit
// où le dossier énonce ce que la capacité produit : il porte donc l'accent.
export type EffectData = { titre: string; desc: string; lien: string; sortie: boolean };
export type EffectNode = Node<EffectData, 'effect'>;
export function EffectNodeView({ data }: NodeProps<EffectNode>) {
  const pal = data.sortie ? C.habil : C.core;
  return (
    <div style={box(pal, false, {
      background: data.sortie ? pal.band : C.surface,
      ...sides(pal.stroke),
      borderLeftWidth: 3, borderLeftStyle: 'solid', borderLeftColor: pal.stroke,
      display: 'flex', flexDirection: 'column', gap: 5,
    })}>
      <Handles />
      <div style={{
        fontSize: 11.5, fontWeight: 700, color: C.ink, lineHeight: 1.28,
        display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden',
      }}>{data.titre}</div>
      {data.desc && (
        <div style={{ fontSize: 10, color: C.ink2, lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {data.desc}
        </div>
      )}
      {data.lien && (
        <div style={{ fontSize: 9.5, color: pal.stroke, fontWeight: 650, marginTop: 'auto' }}>{data.lien}</div>
      )}
    </div>
  );
}

// ---- service habilitant (focus) --------------------------------------------------------------
export type ServiceData = { label: string; ref: string; workflow: string; valeur: string };
export type ServiceNode = Node<ServiceData, 'service'>;
export function ServiceNodeView({ data, selected }: NodeProps<ServiceNode>) {
  return (
    <div style={box(C.sentinel, selected, {
      background: C.surface, ...sides(C.line), borderLeftWidth: 3, borderLeftStyle: 'solid', borderLeftColor: C.sentinel.stroke,
    })}>
      <Handles />
      <Badge text={`${data.workflow} ${data.ref}`} pal={C.sentinel} />
      <div style={{ fontSize: 11.5, marginTop: 6, lineHeight: 1.28, color: C.ink }}>{data.label}</div>
    </div>
  );
}

/**
 * Ce que la plateforme apporte à une étape : le service habilitant et sa valeur ajoutée.
 *
 * C'est la **colonne SENTINEL DEFENSE** du document de workflow, reprise au pied de l'étape plutôt
 * qu'en seconde colonne : la forme du flux ne change pas, et l'apport cesse d'être réservé à qui
 * clique. Le filet tireté orange et l'italique de la valeur sont ceux du document.
 */
function Apport({ services }: { services?: { ref: string; label: string; valeur: string }[] }) {
  const s = services?.[0];
  if (!s) return null;
  return (
    <div style={{
      marginTop: 'auto', paddingTop: 5,
      borderTopWidth: 1, borderTopStyle: 'dashed', borderTopColor: C.sentinel.stroke,
    }}>
      <div style={{ fontSize: 9.5, lineHeight: 1.25, color: C.ink2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        <b style={{ color: C.sentinel.stroke, fontWeight: 750 }}>{s.ref}</b> {s.label}
        {services && services.length > 1 && <span style={{ color: C.muted }}> +{services.length - 1}</span>}
      </div>
      {s.valeur && (
        <div style={{ fontSize: 9, lineHeight: 1.25, color: C.muted, fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {s.valeur}
        </div>
      )}
    </div>
  );
}

// ---- étape (flux d'un workflow) --------------------------------------------------------------
// Une décision porte le glyphe ◆ et la liste de ses issues, comme la cellule de décision des
// documents Word (mermaid2docx.js) : l'écran et le document disent la même chose.
export type StepData = {
  num: string; label: string; desc: string; decision: boolean; governance: boolean; human: boolean; nature: string;
  issues: { label: string; to: string }[];
  services?: { ref: string; label: string; valeur: string }[];
};
export type StepNode = Node<StepData, 'step'>;
export function StepNodeView({ data, selected }: NodeProps<StepNode>) {
  const pal = data.decision ? C.decision : data.governance ? C.gov : data.human ? C.human : C.core;
  const accent = data.decision || data.governance || data.human;
  return (
    <div style={box(pal, selected, {
      background: data.decision ? `linear-gradient(160deg, ${pal.fill}, ${pal.band})` : C.surface,
      ...sides(accent ? pal.stroke : C.line),
      borderLeftWidth: 3, borderLeftStyle: 'solid', borderLeftColor: pal.stroke,
      borderStyle: data.decision ? 'dashed' : 'solid',
      display: 'flex', flexDirection: 'column',
    })}>
      <Handles />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <Badge text={data.decision ? `◆ Décision ${data.num}` : `Étape ${data.num}`} pal={pal} />
        {data.nature !== 'Étape métier' && !data.decision && (
          <span style={{ fontSize: 9.5, color: pal.stroke, fontWeight: 650, textTransform: 'uppercase', letterSpacing: .07, whiteSpace: 'nowrap' }}>{data.nature}</span>
        )}
      </div>
      <div style={{ fontSize: 12.5, fontWeight: 600, marginTop: 6, color: C.ink, lineHeight: 1.25 }}>{data.label}</div>
      {data.decision && data.issues.length > 0
        ? <div style={{ fontSize: 10.5, color: pal.stroke, marginTop: 5, fontWeight: 650, lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{issuesLabel(data.issues)}</div>
        : data.desc && <div style={{ fontSize: 10.5, color: C.muted, marginTop: 4, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{data.desc}</div>}
      <Apport services={data.services} />
    </div>
  );
}

// ---- phase (étiquette de zone, flux) ---------------------------------------------------------
export type PhaseData = { label: string; palette: string };
export type PhaseNode = Node<PhaseData, 'phase'>;
export function PhaseNodeView({ data }: NodeProps<PhaseNode>) {
  const pal = paletteByName(data.palette);
  return (
    <div style={{
      ...box(pal, false, {
        background: 'transparent', borderWidth: 0,
        borderLeftWidth: 2, borderLeftStyle: 'solid', borderLeftColor: pal.stroke,
        borderRadius: 0, boxShadow: 'none', padding: '6px 0 6px 12px',
      }),
      fontSize: 10.5, color: C.muted, lineHeight: 1.35, textTransform: 'uppercase', letterSpacing: .07, fontWeight: 600,
    }}>
      {data.label}
    </div>
  );
}

// ---- point d'architecture (registre) ---------------------------------------------------------
// La carte dit **l'étendue** d'un point — combien d'objets il concerne, et lesquels — pas sa gravité :
// le corpus ne porte aucune criticité, et l'écran n'en fabrique pas. Les nombres sont des dénombrements
// d'arêtes `CONCERNS` calculés par graph/layout.ts, et `concernLabel` les met en mots pour l'écran
// comme pour l'export SVG — les deux rendus disent la même chose.
export type PointData = {
  num: string; label: string; kind: string; detail: string; palette: string;
  concerne: { type: string; n: number }[]; instruit: boolean;
};
export type PointNode = Node<PointData, 'point'>;
export function PointNodeView({ data, selected }: NodeProps<PointNode>) {
  const pal = paletteByName(data.palette);
  return (
    <div style={box(pal, selected, {
      background: C.surface, ...sides(C.line), borderLeftWidth: 3, borderLeftStyle: 'solid', borderLeftColor: pal.stroke,
      display: 'flex', flexDirection: 'column', gap: 5,
    })}>
      <Handles />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <Badge text={`Point ${data.num}`} pal={pal} />
        {data.instruit && (
          <span style={{ fontSize: 9.5, color: C.sentinel.stroke, fontWeight: 650, textTransform: 'uppercase', letterSpacing: .07, whiteSpace: 'nowrap' }}>
            fiche de décision
          </span>
        )}
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, color: C.ink, lineHeight: 1.25, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {data.label}
      </div>
      <div style={{ fontSize: 10, color: C.muted, marginTop: 'auto', fontVariantNumeric: 'tabular-nums' }}>
        concerne {concernLabel(data.concerne)}
      </div>
    </div>
  );
}

// ---- cellule de la matrice des garanties -----------------------------------------------------
// Trois états, lus dans le texte du corpus et non décidés ici : portée en propre, déléguée à une
// autre capacité (« — »), ou encore à confirmer. La cellule n'est pas un nœud du graphe : elle ne se
// sélectionne pas, et le texte intégral se lit sur l'arête « Garanties assurées » de la capacité.
const ETAT: Record<string, { pal: Palette; mot: string }> = {
  portee: { pal: C.habil, mot: 'portée' },
  deleguee: { pal: C.core, mot: 'assurée ailleurs' },
  aconfirmer: { pal: C.gov, mot: 'à confirmer' },
};

export type CellData = { label: string; statut: string; cs: string; garantie: string };
export type CellNode = Node<CellData, 'cell'>;
export function CellNodeView({ data }: NodeProps<CellNode>) {
  const e = ETAT[data.statut] ?? ETAT.portee;
  const faible = data.statut === 'deleguee';
  return (
    <div style={box(e.pal, false, {
      background: faible ? 'transparent' : C.surface,
      ...sides(faible ? C.line : e.pal.stroke),
      borderStyle: faible ? 'dashed' : 'solid',
      borderLeftWidth: 3, borderLeftStyle: 'solid', borderLeftColor: e.pal.stroke,
      padding: '7px 10px', display: 'flex', flexDirection: 'column', gap: 4,
    })} title={`${data.cs} · ${data.garantie} : ${data.label}`}>
      <span style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: .09, color: e.pal.stroke }}>
        {e.mot}
      </span>
      <span style={{
        fontSize: 10, lineHeight: 1.35, color: faible ? C.muted : C.ink2,
        display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden',
      }}>{data.label}</span>
    </div>
  );
}

// ---- Phase 0 : composante, jalon, livrable -----------------------------------------------------
// La barre d'une composante couvre ses mois ; elle dit sa **portée** sur le cadre d'architecture
// (points instruits, workflows éprouvés, indicateurs de ligne de base) — des dénombrements d'arêtes
// mis en mots par `reachLabel`, comme `concernLabel` pour le registre. Aucun montant : le budget
// n'est pas dans le graphe.
const clamp = (n: number): CSSProperties => ({ display: '-webkit-box', WebkitLineClamp: n, WebkitBoxOrient: 'vertical', overflow: 'hidden' });
const mois = (a: number, b: number) => (a === b ? `M${a}` : `M${a}–M${b}`);

export type WorkstreamData = { label: string; num: string; debut: number; fin: number; objectif: string; portee: { type: string; n: number }[]; palette: string };
export type WorkstreamNode = Node<WorkstreamData, 'workstream'>;
export function WorkstreamNodeView({ data, selected }: NodeProps<WorkstreamNode>) {
  const pal = paletteByName(data.palette);
  const large = data.fin > data.debut;
  return (
    <div style={box(pal, selected, {
      background: `linear-gradient(100deg, ${pal.band}, ${C.surface})`,
      ...sides(pal.stroke), borderLeftWidth: 4, borderLeftStyle: 'solid', borderLeftColor: pal.stroke,
      display: 'flex', flexDirection: 'column', gap: 4,
    })}>
      <Handles />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Badge text={`${data.num} · ${mois(data.debut, data.fin)}`} pal={pal} />
        {large && <span style={{ fontSize: 10, color: C.muted, ...clamp(1) }}>{data.objectif}</span>}
      </div>
      <div style={{ fontSize: 12.5, fontWeight: 650, color: C.ink, lineHeight: 1.24, ...clamp(2) }}>{data.label}</div>
      {data.portee.length > 0 && (
        <div style={{ fontSize: 10, color: C.muted, marginTop: 'auto', fontVariantNumeric: 'tabular-nums', ...clamp(1) }}>
          {reachLabel(data.portee)}
        </div>
      )}
    </div>
  );
}

export type GateData = { label: string; mois: number; condition: string; palette: string };
export type GateNode = Node<GateData, 'gate'>;
export function GateNodeView({ data, selected }: NodeProps<GateNode>) {
  const pal = paletteByName(data.palette);
  const dash = data.label.indexOf(' - ');
  return (
    <div style={box(pal, selected, {
      background: `linear-gradient(160deg, ${pal.fill}, ${pal.band})`,
      ...sides(pal.stroke), borderStyle: 'dashed', borderLeftWidth: 3, borderLeftStyle: 'solid', borderLeftColor: pal.stroke,
      display: 'flex', flexDirection: 'column', gap: 3,
    })}>
      <Handles />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
        <Badge text={`◆ ${dash >= 0 ? data.label.slice(0, dash) : 'Jalon'}`} pal={pal} />
        <span style={{ fontSize: 10, color: pal.stroke, fontWeight: 700 }}>M{data.mois}</span>
      </div>
      <div style={{ fontSize: 12, fontWeight: 650, color: C.ink, lineHeight: 1.24, ...clamp(2) }}>
        {dash >= 0 ? data.label.slice(dash + 3) : data.label}
      </div>
      <div style={{ fontSize: 10, color: C.ink2, lineHeight: 1.3, ...clamp(1) }}>{data.condition}</div>
    </div>
  );
}

export type DeliverableData = { label: string; num: string; contenu: string; palette: string };
export type DeliverableNode = Node<DeliverableData, 'deliverable'>;
export function DeliverableNodeView({ data, selected }: NodeProps<DeliverableNode>) {
  const pal = paletteByName(data.palette);
  return (
    <div style={box(pal, selected, {
      background: C.surface, ...sides(C.line), borderLeftWidth: 3, borderLeftStyle: 'solid', borderLeftColor: pal.stroke,
      padding: '6px 10px', display: 'flex', flexDirection: 'column', gap: 2,
    })} title={data.contenu}>
      <Handles />
      <span style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: .09, color: pal.stroke }}>Livrable {data.num}</span>
      <span style={{ fontSize: 11, fontWeight: 600, color: C.ink, lineHeight: 1.22, ...clamp(2) }}>{data.label}</span>
    </div>
  );
}

export const NODE_TYPES = {
  capability: CapabilityNodeView, band: BandNodeView, sub: SubNodeView, workflow: WorkflowNodeView,
  service: ServiceNodeView, step: StepNodeView, phase: PhaseNodeView, point: PointNodeView, cell: CellNodeView, effect: EffectNodeView,
  workstream: WorkstreamNodeView, gate: GateNodeView, deliverable: DeliverableNodeView,
};
