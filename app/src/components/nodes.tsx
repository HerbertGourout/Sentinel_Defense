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
import { concernLabel, etapeLabel, issueLabel, issuesLabel, reachLabel, type PortalData, type ServiceCard } from '../graph/layout';
import { PUCE, TXT, type TxtKind } from '../graph/texte';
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

/** Taille et interligne d'un texte de carte : ceux avec lesquels la mise en page a calculé la hauteur. */
const txt = (k: TxtKind): CSSProperties => ({ fontSize: TXT[k].size, lineHeight: `${TXT[k].line}px` });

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
      <div style={{ ...txt('titreCarte'), fontWeight: 600, marginTop: 6, color: C.ink }}>{data.label}</div>
      {data.desc && <div style={{ ...txt('cadreDesc'), color: C.muted, marginTop: 3 }}>{data.desc}</div>}
    </div>
  );
}

// ---- segment de workflow (vue capacité) -------------------------------------------------------
// Reprend la carte de réalisation du document de capacité : « SENTINEL DEFENSE », l'intitulé du
// logigramme, la plage d'étapes qui réalise la sous-capacité choisie et les contrôles de ces étapes.
// Les services sont dans la colonne suivante, chacun avec son contenu : on ne les répète pas ici.
export type WorkflowData = {
  label: string; key: string; nSteps: number; nServices: number; external: boolean;
  spec: string; controles: string[];
};
export type WorkflowNode = Node<WorkflowData, 'workflow'>;
export function WorkflowNodeView({ data, selected }: NodeProps<WorkflowNode>) {
  const pal = data.external ? C.link : C.sentinel;
  return (
    <div style={box(pal, selected, {
      background: C.surface, ...sides(C.line),
      borderTopWidth: 2, borderTopStyle: 'solid', borderTopColor: pal.stroke,
      display: 'flex', flexDirection: 'column', gap: 3,
    })}>
      <Handles />
      <span style={{ fontSize: 9, lineHeight: '13px', fontWeight: 750, letterSpacing: .12, textTransform: 'uppercase', color: pal.stroke }}>
        {data.external ? 'autre capacité' : 'Sentinel Defense'}
      </span>
      <div style={{ ...txt('titreCarte'), fontWeight: 650, color: C.ink }}>{data.label}</div>
      {data.spec && <div style={{ ...txt('mention'), color: C.ink2 }}>{data.spec}</div>}
      {data.controles.length > 0 && (
        <div>
          <div style={{ fontSize: 9, lineHeight: '13px', fontWeight: 750, letterSpacing: .1, textTransform: 'uppercase', color: C.muted }}>Contrôles</div>
          {data.controles.map(c => <div key={c} style={{ ...txt('mention'), color: C.ink2 }}>{c}</div>)}
        </div>
      )}
      <span style={{ fontSize: 9.5, lineHeight: '13px', color: C.muted, fontVariantNumeric: 'tabular-nums', marginTop: 'auto' }}>
        {data.nSteps} ét. · {data.nServices} serv.
      </span>
    </div>
  );
}

// ---- entrée et effet souverain (vue capacité) --------------------------------------------------
// Les deux nœuds qui ouvrent et ferment le schéma du document de capacité. L'effet est le seul endroit
// où le dossier énonce ce que la capacité produit : il porte donc l'accent.
export type EffectData = { titre: string; desc: string; lien: string; apports: string[]; sortie: boolean };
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
      <div style={{ ...txt('cadreTitre'), fontWeight: 700, color: C.ink }}>{data.titre}</div>
      {data.desc && <div style={{ ...txt('cadreDesc'), color: C.ink2 }}>{data.desc}</div>}
      {data.apports.map(a => <div key={a} style={{ ...txt('cadreDesc'), color: pal.stroke, fontWeight: 650 }}>{a}</div>)}
    </div>
  );
}

/**
 * Corps d'un service habilitant : intitulé, éléments, valeur ajoutée. C'est la carte SENTINEL DEFENSE du
 * document de logigramme (mermaid2docx.js, `senCell`) : le filet tireté orange et l'italique de la valeur
 * sont ceux du document. Tailles et interlignes viennent de `TXT` : la mise en page a compté avec eux.
 */
function CorpsService({ s, titre, avecRef }: { s: ServiceCard; titre: 'titreService' | 'titreCarte'; avecRef: boolean }) {
  return (
    <>
      <div style={{ ...txt(titre), fontWeight: 650, color: C.ink }}>
        {avecRef && <b style={{ color: C.sentinel.stroke, fontWeight: 750 }}>{s.ref} </b>}{s.label}
      </div>
      {s.bullets.length > 0 && (
        <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: 0 }}>
          {s.bullets.map(b => (
            <li key={b} style={{ ...txt('element'), color: C.ink2, display: 'flex' }}>
              <span style={{ color: C.sentinel.stroke, fontWeight: 700, width: PUCE, flex: 'none' }}>•</span><span>{b}</span>
            </li>
          ))}
        </ul>
      )}
      {s.valeur && (
        <div style={{
          ...txt('valeur'), color: C.ink2, fontStyle: 'italic', marginTop: 6, paddingTop: 4,
          borderTopWidth: 1, borderTopStyle: 'dashed', borderTopColor: C.sentinel.stroke,
        }}>{s.valeur}</div>
      )}
    </>
  );
}

// ---- service habilitant (focus) --------------------------------------------------------------
// L'étape enrichie et, quand elle est l'issue d'une décision, cette issue : sans elles, les services
// des branches exclusives d'une même décision se lisaient comme une suite.
export type ServiceNode = Node<ServiceCard & Record<string, unknown>, 'service'>;
export function ServiceNodeView({ data, selected }: NodeProps<ServiceNode>) {
  return (
    <div style={box(C.sentinel, selected, {
      background: C.surface, ...sides(C.line), borderLeftWidth: 3, borderLeftStyle: 'solid', borderLeftColor: C.sentinel.stroke,
    })}>
      <Handles />
      <Badge text={`${data.workflow} ${data.ref}`} pal={C.sentinel} />
      <div style={{ marginTop: 6 }}>
        {data.issue && <div style={{ ...txt('mention'), color: C.decision.stroke, fontWeight: 650, marginTop: 5 }}>{issueLabel(data.issue)}</div>}
        <div style={{ marginTop: 4 }}>
          {data.etapes.map(e => <div key={e.num} style={{ ...txt('mention'), color: C.muted }}>{etapeLabel(e)}</div>)}
        </div>
        <div style={{ marginTop: 5 }}><CorpsService s={data} titre="titreCarte" avecRef={false} /></div>
      </div>
    </div>
  );
}

/**
 * Ce que la plateforme apporte à une étape : chaque service habilitant qui l'enrichit, en entier.
 *
 * C'est la **colonne SENTINEL DEFENSE** du document de logigramme, reprise au pied de l'étape plutôt
 * qu'en seconde colonne : la forme du flux ne change pas, et l'apport cesse d'être réservé à qui clique.
 */
function Apport({ services }: { services?: ServiceCard[] }) {
  if (!services?.length) return null;
  return (
    <div style={{
      marginTop: 8, paddingTop: 5, display: 'flex', flexDirection: 'column', gap: 8,
      borderTopWidth: 1, borderTopStyle: 'dashed', borderTopColor: C.sentinel.stroke,
    }}>
      {services.map(s => <div key={s.ref}><CorpsService s={s} titre="titreService" avecRef /></div>)}
    </div>
  );
}

// ---- étape (flux d'un workflow) --------------------------------------------------------------
// Une décision porte le glyphe ◆ et la liste de ses issues, comme la cellule de décision des
// documents Word (mermaid2docx.js) : l'écran et le document disent la même chose.
export type StepData = {
  num: string; label: string; desc: string; decision: boolean; governance: boolean; human: boolean; nature: string;
  issues: { label: string; to: string }[];
  services?: ServiceCard[];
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
      <div style={{ ...txt('titreEtape'), fontWeight: 600, marginTop: 6, color: C.ink }}>{data.label}</div>
      {data.decision && data.issues.length > 0
        ? <div style={{ ...txt('issues'), color: pal.stroke, marginTop: 5, fontWeight: 650 }}>{issuesLabel(data.issues)}</div>
        : data.desc && <div style={{ ...txt('desc'), color: C.muted, marginTop: 4 }}>{data.desc}</div>}
      <Apport services={data.services} />
    </div>
  );
}

// ---- étape d'un couloir (parcours d'une capacité) ----------------------------------------------
// Plus sobre que l'étape du flux : le parcours montre l'enchaînement des logigrammes, pas le détail de
// chaque étape, qui reste à un clic dans l'inspecteur. Une étape qui ouvre une sous-capacité le dit.
export type StationData = { num: string; label: string; decision: boolean; governance: boolean; human: boolean; ouvre: string; sub: string };
export type StationNode = Node<StationData, 'station'>;
export function StationNodeView({ data, selected }: NodeProps<StationNode>) {
  const pal = data.decision ? C.decision : data.governance ? C.gov : data.human ? C.human : C.core;
  return (
    <div style={box(pal, selected, {
      background: data.decision ? `linear-gradient(160deg, ${pal.fill}, ${pal.band})` : C.surface,
      ...sides(data.decision || data.governance || data.human ? pal.stroke : C.line),
      borderLeftWidth: 3, borderLeftStyle: 'solid', borderLeftColor: pal.stroke,
      borderStyle: data.decision ? 'dashed' : 'solid',
    })}>
      <Handles />
      <Badge text={data.decision ? `◆ Décision ${data.num}` : `Étape ${data.num}`} pal={pal} />
      {data.ouvre && <div style={{ ...txt('mention'), marginTop: 4, color: csPalette(data.sub).stroke, fontWeight: 650 }}>{data.ouvre}</div>}
      <div style={{ ...txt('titreCarte'), fontWeight: 600, marginTop: data.ouvre ? 3 : 4, color: C.ink }}>{data.label}</div>
    </div>
  );
}

// ---- bord du parcours : ce qui entre depuis une autre capacité, ce qui en sort -----------------
// Teinte de la capacité d'en face. Un passage hors des flux déclarés prend la teinte de gouvernance ;
// un flux déclaré sans passage établi reste en tireté neutre : il signale un manque, il ne relie rien.
export type PortalNode = Node<PortalData & Record<string, unknown>, 'portal'>;
export function PortalNodeView({ data, selected }: NodeProps<PortalNode>) {
  const pal = data.hors ? C.gov : data.vide ? { ...C.core, stroke: C.muted2 } : csPalette(data.cs);
  return (
    <div style={box(pal, selected, {
      background: data.vide ? 'transparent' : C.surface, ...sides(data.vide || data.hors ? pal.stroke : C.line),
      borderStyle: data.vide || data.hors ? 'dashed' : 'solid',
      borderLeftWidth: 3, borderLeftStyle: data.vide ? 'dashed' : 'solid', borderLeftColor: pal.stroke,
    })}>
      <Handles />
      <div style={{ fontSize: 9, lineHeight: '13px', fontWeight: 750, letterSpacing: .1, textTransform: 'uppercase', color: pal.stroke }}>{data.kicker}</div>
      <div style={{ ...txt('titreCarte'), fontWeight: 600, marginTop: 3, color: data.vide ? C.muted : C.ink }}>{data.titre}</div>
      {data.lignes.map(l => <div key={l} style={{ ...txt('mention'), marginTop: 3, color: data.hors ? C.gov.stroke : C.muted }}>{l}</div>)}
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
      <div style={{ ...txt('titrePoint'), fontWeight: 600, color: C.ink }}>{data.label}</div>
      <div style={{ fontSize: 10, color: C.muted, marginTop: 'auto', fontVariantNumeric: 'tabular-nums' }}>
        concerne {concernLabel(data.concerne)}
      </div>
    </div>
  );
}

// ---- cellule de la matrice des garanties -----------------------------------------------------
// Trois états, lus dans le texte du corpus et non décidés ici : portée en propre, déléguée à une
// autre capacité, ou encore à confirmer. La cellule n'est pas un nœud du graphe : elle ne se
// sélectionne pas. Son texte est entier : la mise en page donne à la ligne la hauteur qu'il demande.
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
      <span style={{ fontSize: 9, lineHeight: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: .09, color: e.pal.stroke }}>
        {e.mot}
      </span>
      <span style={{ ...txt('cellule'), color: faible ? C.muted : C.ink2 }}>{data.label}</span>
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
  return (
    <div style={box(pal, selected, {
      background: `linear-gradient(100deg, ${pal.band}, ${C.surface})`,
      ...sides(pal.stroke), borderLeftWidth: 4, borderLeftStyle: 'solid', borderLeftColor: pal.stroke,
      display: 'flex', flexDirection: 'column', gap: 4,
    })}>
      <Handles />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Badge text={`${data.num} · ${mois(data.debut, data.fin)}`} pal={pal} />
      </div>
      <div style={{ ...txt('titrePh0'), fontWeight: 650, color: C.ink }}>{data.label}</div>
      {data.objectif && <div style={{ ...txt('textePh0'), color: C.muted }}>{data.objectif}</div>}
      {data.portee.length > 0 && (
        <div style={{ fontSize: 10, lineHeight: '13px', color: C.muted, marginTop: 'auto', fontVariantNumeric: 'tabular-nums', ...clamp(1) }}>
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
      <div style={{ ...txt('titrePh0'), fontWeight: 650, color: C.ink }}>
        {dash >= 0 ? data.label.slice(dash + 3) : data.label}
      </div>
      <div style={{ ...txt('textePh0'), color: C.ink2 }}>{data.condition}</div>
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
  station: StationNodeView, portal: PortalNodeView,
};
