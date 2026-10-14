/**
 * Mises en page déterministes (pures, sans dépendance à React ni à une bibliothèque de layout).
 * Chaque vue reçoit des positions calculées : le rendu est stable d'une ouverture à l'autre,
 * et testable en dehors du navigateur (test/graph.test.ts).
 */
import type { ArchitecturePoint, Capability, GraphEdge, GraphIndex, Guarantee, Service, Step, SubCapability, Workflow } from './types';
import type { Direction } from './viewOptions';
import { PUCE, textHeight, type TxtKind } from './texte';
import type { Passage } from './queries';
import {
  architecturePoints, capabilities, capabilityFraming, concernCounts, dependencies, flowsOf, gateWindows, guaranteesOf, ofType, parcoursOf, programme, reachCounts,
  servicesOfStep, servicesOfSub, sheetOf, stepsOf, subCapabilities, workflowsOf, workflowsOfSub,
} from './queries';

export type LayoutKind = 'capability' | 'sub' | 'workflow' | 'service' | 'step' | 'phase' | 'band' | 'point' | 'cell' | 'effect'
  | 'workstream' | 'gate' | 'deliverable' | 'station' | 'portal';
export interface LNode { id: string; kind: LayoutKind; x: number; y: number; w: number; h: number; data: Record<string, unknown> }
export interface LEdge {
  id: string; from: string; to: string; label?: string;
  style: 'produit' | 'socle' | 'retour' | 'orientation' | 'transverse' | 'flow' | 'branch' | 'loop' | 'link'
    | 'passage' | 'appui' | 'ecart' | 'poursuite';
  orientation: 'h' | 'v';
}
/**
 * `direction` : le sens dans lequel la vue est dessinée ; `orient()` (viewOptions.ts) permet d'en changer.
 * `chapters` : découpe explicite de la révélation progressive, quand les rangs ne conviennent pas
 * (Phase 0 : un pas par jalon). Absente, la révélation suit les rangs de la mise en page.
 */
export interface Layout { nodes: LNode[]; edges: LEdge[]; direction: Direction; chapters?: { label: string; nodes: string[] }[] }

const CAP_W = 260, CAP_H = 124, GAP_X = 96, GAP_Y = 56;

// ---------------------------------------------------------------------------------------------
// Vue 1 — carte des capacités : chaîne cœur de mission, bande habilitante, bandes transverses
// ---------------------------------------------------------------------------------------------
export function capabilityMapLayout(ix: GraphIndex): Layout {
  const all = capabilities(ix);
  const core = all.filter(c => c.kind === 'Cœur de mission');
  const habil = all.filter(c => c.kind === 'Habilitante');
  const trans = all.filter(c => c.kind === 'Transverse');

  // colonnes de la chaîne : les capacités qui partagent le même rang sont empilées (CS04 / CS05)
  const rank = new Map<string, number>();
  const stackOf = new Map<number, string[]>();
  let r = 0;
  for (const c of core) {
    // un rang est partagé si la capacité ne dépend d'aucune autre capacité du même rang précédent… règle simple :
    // deux capacités consécutives qui ont exactement les mêmes dépendances « produit » sortantes sont empilées.
    const prev = core[core.indexOf(c) - 1];
    const sameTargets = prev && JSON.stringify(dependencies(ix, prev.id).filter(d => d.edge.nature === 'produit').map(d => d.to.id).sort())
      === JSON.stringify(dependencies(ix, c.id).filter(d => d.edge.nature === 'produit').map(d => d.to.id).sort());
    if (!(prev && sameTargets)) r += 1;
    rank.set(c.id, r);
    (stackOf.get(r) ?? stackOf.set(r, []).get(r)!).push(c.id);
  }
  const nCols = r;
  const rowH = Math.max(...[...stackOf.values()].map(s => s.length)) * (CAP_H + GAP_Y) - GAP_Y;
  const totalW = nCols * CAP_W + (nCols - 1) * GAP_X;

  const nodes: LNode[] = [];
  for (const c of core) {
    const col = rank.get(c.id)!, stack = stackOf.get(col)!;
    const i = stack.indexOf(c.id);
    const stackH = stack.length * (CAP_H + GAP_Y) - GAP_Y;
    nodes.push({ id: c.id, kind: 'capability', x: (col - 1) * (CAP_W + GAP_X), y: (rowH - stackH) / 2 + i * (CAP_H + GAP_Y), w: CAP_W, h: CAP_H, data: cap(c) });
  }
  let y = rowH + GAP_Y + 20;
  // Habilitante puis transverses, chacune en couche pleine largeur, comme la carte du document d'étape 1 :
  // une capacité transverse s'applique à chaque capacité de la chaîne. Partager la largeur entre CS09 et
  // CS10 laissait croire que chacune ne couvrait que la moitié de la chaîne.
  for (const c of [...habil, ...trans]) { nodes.push({ id: c.id, kind: 'band', x: 0, y, w: totalW, h: 74, data: cap(c) }); y += 74 + GAP_Y / 2; }

  const edges: LEdge[] = [];
  for (const c of all) for (const d of dependencies(ix, c.id)) {
    if (d.edge.all) continue; // « toutes » : lisible dans le panneau, illisible sur la carte
    // Aucun libellé sur la carte : ce sont des phrases, illisibles au zoom d'ensemble et forcément
    // recouvertes par les boîtes. Le texte entier se lit dans l'inspecteur, sur l'arête « Alimente ».
    edges.push({ id: `${c.id}>${d.to.id}:${d.edge.nature}`, from: c.id, to: d.to.id, style: styleOfNature(d.edge.nature), orientation: 'h' });
  }
  return { nodes, edges, direction: 'LR' };
}

const styleOfNature = (n?: string): LEdge['style'] =>
  n === 'socle' ? 'socle' : n === 'retour' ? 'retour' : n === 'orientation' ? 'orientation' : n === 'transverse' ? 'transverse' : 'produit';
const cap = (c: Capability) => ({ label: c.label, kind: c.kind, objectif: c.objectif, nSub: c.ordreLecture.length });

// ---------------------------------------------------------------------------------------------
// Vue 2 — focus sur une capacité : capacité → sous-capacités → workflows → services (de la sous-capacité choisie)
// ---------------------------------------------------------------------------------------------
/**
 * La lecture en arbre est celle de l'écran et ne change pas. Ce que le document Word de capacité dit
 * en plus — **ce qui déclenche la capacité et l'effet souverain qu'elle produit** — encadre désormais
 * la capacité dans sa colonne. L'effet est le seul endroit où le dossier énonce l'apport : il n'était
 * visible que dans l'inspecteur, donc seulement pour qui cliquait.
 *
 * Les cartes de logigramme et de service portent ce que disent les documents, sans le couper : la
 * carte de logigramme, la plage d'étapes et les **contrôles** de la sous-capacité choisie (comme la carte
 * de réalisation du document de capacité) ; la carte de service, **l'étape qu'il enrichit**, l'issue de
 * décision quand cette étape en est une, **ses éléments** et sa valeur ajoutée (comme la carte SENTINEL
 * du document de logigramme). Sans l'étape et l'issue, les services d'une même décision (C08, C09, C10
 * d'`orientation`, issues exclusives de la décision 7) se lisaient comme une suite ; sans les éléments,
 * un service se réduisait à son intitulé.
 */
const SUB_W = 300, SUB_H = 92, WF_W = 280, WF_H = 78, SVC_W = 340, SVC_GAP = 14, COL_GAP = 110;
const FRAME_H = 110, FRAME_GAP = 20;
/** marges intérieures d'une carte (9 px haut et bas, 12 px côtés, bordures comprises) */
const PAD_V = 20, PAD_H = 28, BADGE_H = 18;

/** Ce qu'une carte de service dit, pour l'écran comme pour l'export. */
export interface ServiceCard {
  ref: string; label: string; workflow: string; bullets: string[]; valeur: string;
  /** étapes enrichies, dans l'ordre du logigramme */
  etapes: { num: string; label: string }[];
  /** l'étape enrichie est l'issue d'une décision : le service ne sert que sur cette branche */
  issue?: { decision: string; label: string; parmi: number };
}

export function serviceCard(ix: GraphIndex, sv: Service): ServiceCard {
  const etapes = (ix.out.get(sv.id) ?? []).filter(e => e.type === 'SUPPORTS')
    .map(e => ix.byId.get(e.to) as Step).filter(Boolean).sort((a, b) => a.order - b.order);
  let issue: ServiceCard['issue'];
  for (const st of etapes) {
    const e = (ix.inn.get(st.id) ?? []).find(x => x.type === 'FLOWS_TO' && (ix.byId.get(x.from) as Step | undefined)?.decision);
    if (!e) continue;
    const dec = ix.byId.get(e.from) as Step;
    issue = { decision: dec.num, label: e.label ?? '', parmi: (ix.out.get(dec.id) ?? []).filter(x => x.type === 'FLOWS_TO').length };
    break;
  }
  return {
    ref: sv.ref, label: sv.label, workflow: sv.workflow, bullets: sv.bullets, valeur: sv.valeur,
    etapes: etapes.map(s => ({ num: s.num, label: s.label })), issue,
  };
}

/** Libellés d'une carte de service, calculés une fois pour l'écran et l'export. */
export const issueLabel = (i: NonNullable<ServiceCard['issue']>): string =>
  `◆ Issue « ${i.label} » de la décision ${i.decision}${i.parmi > 1 ? ` (une sur ${i.parmi})` : ''}`;
export const etapeLabel = (e: { num: string; label: string }): string => `Étape ${e.num} · ${e.label}`;

/** Hauteur du corps d'un service (intitulé, éléments, valeur) dans une largeur `w`. */
function serviceBodyHeight(c: ServiceCard, w: number, titre: TxtKind, avecRef: boolean): number {
  return textHeight(avecRef ? `${c.ref} ${c.label}` : c.label, w, titre)
    + (c.bullets.length ? 4 : 0) + c.bullets.reduce((h, b) => h + textHeight(b, w - PUCE, 'element'), 0)
    + (c.valeur ? 11 + textHeight(c.valeur, w, 'valeur') : 0);
}

/** Hauteur de la carte de service du focus. */
function serviceCardHeight(c: ServiceCard): number {
  const w = SVC_W - PAD_H;
  return PAD_V + BADGE_H + 6
    + (c.issue ? 5 + textHeight(issueLabel(c.issue), w, 'mention') : 0)
    + c.etapes.reduce((h, e) => h + textHeight(etapeLabel(e), w, 'mention'), 4)
    + 5 + serviceBodyHeight(c, w, 'titreCarte', false) + 4;
}

/**
 * Contrôles portés par les étapes d'un segment de logigramme — mêmes rubriques et même écriture que la
 * carte de réalisation du document de capacité (`build_capa_flows.js`, `controls`).
 */
export function segmentControls(ix: GraphIndex, wfId: string, nums: string[]): string[] {
  const all = stepsOf(ix, wfId);
  const pris = nums.length ? all.filter(s => nums.includes(s.num)) : all;
  const ids = new Set(pris.map(s => s.id));
  const et = (l: string[]) => 'ét. ' + l.join(', ');
  const hum = pris.filter(s => s.human).map(s => s.num), gov = pris.filter(s => s.governance).map(s => s.num);
  const dec = pris.filter(s => s.decision).map(s => s.num);
  const loops = flowsOf(ix, wfId).loops.filter(e => ids.has(e.from))
    .map(e => `${(ix.byId.get(e.from) as Step).num} vers ${(ix.byId.get(e.to) as Step).num}`);
  const parts: string[] = [];
  if (hum.length) parts.push('Contrôle humain : ' + et(hum));
  if (gov.length) parts.push('Gouvernance ou sécurité : ' + et(gov));
  if (dec.length) parts.push((dec.length > 1 ? 'Décisions : ' : 'Décision : ') + et(dec));
  if (loops.length) parts.push((loops.length > 1 ? 'Boucles : ' : 'Boucle : ') + loops.join(', '));
  return parts;
}

/** Hauteur de la carte de logigramme du focus, pour un segment donné (plage et contrôles). */
function workflowCardHeight(label: string, spec: string, controles: string[]): number {
  const w = WF_W - PAD_H;
  return Math.max(WF_H, PAD_V + 13 + 3 + textHeight(label, w, 'titreCarte')
    + (spec ? 3 + textHeight(spec, w, 'mention') : 0)
    + (controles.length ? 3 + 13 + controles.reduce((h, c) => h + textHeight(c, w, 'mention'), 0) : 0)
    + 3 + 13 + 4);
}

/** Hauteur d'un nœud d'entrée ou d'effet : titre, description et apports, en entier. */
function frameHeight(f: { titre: string; desc: string; apports: string[] }): number {
  const w = CAP_W - PAD_H;
  return Math.max(FRAME_H, PAD_V + textHeight(f.titre, w, 'cadreTitre')
    + (f.desc ? 5 + textHeight(f.desc, w, 'cadreDesc') : 0)
    + f.apports.reduce((h, a) => h + 5 + textHeight(a, w, 'cadreDesc'), 0) + 4);
}

/** Hauteur d'une sous-capacité : son intitulé et sa description, comme le nœud du document de capacité. */
function subHeight(s: SubCapability): number {
  const w = SUB_W - PAD_H;
  return Math.max(SUB_H, PAD_V + BADGE_H + 6 + textHeight(s.label, w, 'titreCarte') + (s.desc ? 3 + textHeight(s.desc, w, 'cadreDesc') : 0) + 4);
}

/** Empile des hauteurs avec un écart, centrées sur une hauteur de référence. */
const hauteurPile = (hs: number[], gap: number) => hs.reduce((a, b) => a + b, 0) + Math.max(0, hs.length - 1) * gap;
const pile = (hs: number[], gap: number, H: number): number[] => {
  let y = (H - hauteurPile(hs, gap)) / 2;
  return hs.map(h => { const r = y; y += h + gap; return r; });
};

export function focusLayout(ix: GraphIndex, csId: string, selectedSub?: string): Layout & { selectedSub: string } {
  const cs = ix.byId.get(csId) as Capability;
  const subs = subCapabilities(ix, csId);
  const sel = selectedSub && subs.some(s => s.id === selectedSub) ? selectedSub : subs[0]?.id ?? '';
  const wfs = workflowsOf(ix, csId);
  // workflows d'autres capacités appelés par une sous-capacité (ex. CS02.4 → qualification) : ajoutés après, marqués « externe »
  const extra = new Map<string, Workflow>();
  for (const s of subs) for (const { wf } of workflowsOfSub(ix, s.id)) if (!wfs.some(w => w.id === wf.id)) extra.set(wf.id, wf);
  const wfList = [...wfs, ...extra.values()];
  const cartesDe = (subId: string) => servicesOfSub(ix, subId).map(sv => ({ sv, carte: serviceCard(ix, sv) }));
  const services = sel ? cartesDe(sel) : [];

  // segment de chaque workflow pour chaque sous-capacité : plage lisible et contrôles
  const segments = new Map<string, Map<string, { spec: string; controles: string[] }>>();
  for (const s of subs) for (const { wf, spec, steps } of workflowsOfSub(ix, s.id)) {
    const m = segments.get(wf.id) ?? new Map<string, { spec: string; controles: string[] }>();
    m.set(s.id, { spec, controles: segmentControls(ix, wf.id, steps) });
    segments.set(wf.id, m);
  }
  /**
   * Hauteur d'une carte de logigramme : la plus grande sur toutes les sous-capacités qui l'emploient,
   * et non celle du segment choisi — sinon choisir une sous-capacité déplacerait toute la colonne.
   */
  const wfH = wfList.map(w => Math.max(WF_H, ...[...(segments.get(w.id)?.values() ?? [])].map(g => workflowCardHeight(w.label, g.spec, g.controles))));

  const nodes: LNode[] = [];
  const subH = subs.map(subHeight);
  const colSubH = hauteurPile(subH, 24);
  const colWfH = hauteurPile(wfH, 24);
  /**
   * Hauteur de référence : calculée sur la **plus longue** colonne de services de la capacité, et non
   * sur celle de la sous-capacité choisie.
   *
   * Toutes les colonnes sont centrées sur cette hauteur. Quand elle dépendait de la sélection, choisir
   * une sous-capacité plus fournie déplaçait d'un coup la capacité, les sept sous-capacités et les
   * workflows — mesuré à 168 px sur CS01. Le schéma sautait sous le curseur à chaque clic.
   */
  const colSvcMax = Math.max(0, ...subs.map(s => hauteurPile(cartesDe(s.id).map(x => serviceCardHeight(x.carte)), SVC_GAP)));
  const H = Math.max(colSubH, colWfH, colSvcMax, CAP_H);

  const yCap = (H - CAP_H) / 2;
  nodes.push({ id: cs.id, kind: 'capability', x: 0, y: yCap, w: CAP_W, h: CAP_H, data: cap(cs) });

  // entrée au-dessus, effet souverain au-dessous : le cadre que pose le document de capacité
  const cadre = capabilityFraming(ix, csId);
  const entryId = `entry:${cs.id}`, effectId = `effect:${cs.id}`;
  const hEntree = frameHeight(cadre.entree), hEffet = frameHeight(cadre.effet);
  nodes.push({
    id: entryId, kind: 'effect', x: 0, y: yCap - FRAME_GAP - hEntree, w: CAP_W, h: hEntree,
    data: { ...cadre.entree, sortie: false },
  });
  nodes.push({
    id: effectId, kind: 'effect', x: 0, y: yCap + CAP_H + FRAME_GAP, w: CAP_W, h: hEffet,
    data: { ...cadre.effet, sortie: true },
  });
  const xSub = CAP_W + COL_GAP, xWf = xSub + SUB_W + COL_GAP, xSvc = xWf + WF_W + COL_GAP;
  const ySub = pile(subH, 24, H);
  subs.forEach((s, i) => nodes.push({ id: s.id, kind: 'sub', x: xSub, y: ySub[i], w: SUB_W, h: subH[i], data: { label: s.label, desc: s.desc, sub: s.id, selected: s.id === sel } }));
  const yWf = pile(wfH, 24, H);
  wfList.forEach((w, i) => {
    const seg = segments.get(w.id)?.get(sel);
    nodes.push({
      id: w.id, kind: 'workflow', x: xWf, y: yWf[i], w: WF_W, h: wfH[i],
      data: { label: w.label, key: w.key, nSteps: w.nSteps, nServices: w.nServices, external: extra.has(w.id), spec: seg?.spec ?? '', controles: seg?.controles ?? [] },
    });
  });
  const svcH = services.map(x => serviceCardHeight(x.carte));
  const ySvc = pile(svcH, SVC_GAP, H);
  services.forEach(({ sv, carte }, i) => nodes.push({ id: sv.id, kind: 'service', x: xSvc, y: ySvc[i], w: SVC_W, h: svcH[i], data: { ...carte } }));

  const edges: LEdge[] = [];
  edges.push({ id: `${entryId}>${cs.id}`, from: entryId, to: cs.id, style: 'flow', orientation: 'v' });
  edges.push({ id: `${cs.id}>${effectId}`, from: cs.id, to: effectId, style: 'flow', orientation: 'v' });
  for (const s of subs) edges.push({ id: `${cs.id}>${s.id}`, from: cs.id, to: s.id, style: 'link', orientation: 'h' });
  for (const s of subs) for (const { wf, spec } of workflowsOfSub(ix, s.id)) {
    edges.push({ id: `${s.id}>${wf.id}`, from: s.id, to: wf.id, label: s.id === sel ? spec : undefined, style: s.id === sel ? 'flow' : 'link', orientation: 'h' });
  }
  for (const { sv } of services) edges.push({ id: `wf:${sv.workflow}>${sv.id}`, from: `wf:${sv.workflow}`, to: sv.id, style: 'flow', orientation: 'h' });
  return { nodes, edges, direction: 'LR', selectedSub: sel };
}

// ---------------------------------------------------------------------------------------------
// Vue 3 — flux d'un workflow : une ligne par numéro d'étape, branches côte à côte, boucles en pointillé
// ---------------------------------------------------------------------------------------------
/**
 * Chaque étape porte tout ce que sa ligne du logigramme dit : description entière, issues de la
 * décision, et pour chaque service habilitant qui l'enrichit (la colonne SENTINEL DEFENSE du document)
 * son intitulé, ses éléments et sa valeur ajoutée. La hauteur d'une ligne suit donc son texte.
 */
const STEP_W = 340, STEP_H = 110, STEP_GAP_X = 40, STEP_GAP_Y = 56, PHASE_W = 220;

/** Hauteur du bloc des services habilitants au pied d'une étape (vide si aucun service). */
export function apportHeight(cartes: ServiceCard[], w: number): number {
  if (!cartes.length) return 0;
  return 14 + cartes.reduce((h, c) => h + serviceBodyHeight(c, w, 'titreService', true), 0) + (cartes.length - 1) * 8;
}

function stepHeight(s: Step, issues: { label: string; to: string }[], cartes: ServiceCard[]): number {
  const w = STEP_W - PAD_H;
  const corps = s.decision && issues.length ? 5 + textHeight(issuesLabel(issues), w, 'issues')
    : s.desc ? 4 + textHeight(s.desc, w, 'desc') : 0;
  return Math.max(STEP_H, PAD_V + BADGE_H + 6 + textHeight(s.label, w, 'titreEtape') + corps + apportHeight(cartes, w) + 4);
}

export function workflowLayout(ix: GraphIndex, wfId: string): Layout {
  const steps = stepsOf(ix, wfId);
  const { flow, loops } = flowsOf(ix, wfId);
  // une ligne par groupe numérique (8A, 8B, 8C → ligne « 8 »), dans l'ordre d'apparition
  const rows: string[][] = [];
  const rowOf = new Map<string, number>();
  for (const s of steps) {
    const key = s.num.replace(/[A-Za-z]$/, '');
    const last = rows.length ? rows[rows.length - 1] : undefined;
    const lastKey = last ? (ix.byId.get(last[0]) as Step).num.replace(/[A-Za-z]$/, '') : '';
    if (last && lastKey === key) { last.push(s.id); rowOf.set(s.id, rows.length - 1); }
    else { rows.push([s.id]); rowOf.set(s.id, rows.length - 1); }
  }
  // issues d'une décision : les branches sortantes avec leur libellé, dans l'ordre des étapes cibles.
  // Les documents Word les listent dans la cellule de décision (« Oui → 11A · Non → 11B »).
  const issuesOf = new Map<string, { label: string; to: string }[]>();
  for (const e of flow) {
    const target = ix.byId.get(e.to) as Step | undefined;
    if (!target) continue;
    const list = issuesOf.get(e.from) ?? [];
    list.push({ label: e.label ?? '', to: target.num });
    issuesOf.set(e.from, list);
  }
  for (const list of issuesOf.values()) list.sort((a, b) => a.to.localeCompare(b.to, 'fr', { numeric: true }));

  const cartesOf = new Map(steps.map(s => [s.id, servicesOfStep(ix, s.id).map(v => serviceCard(ix, v))]));
  const hOf = new Map(steps.map(s => [s.id, stepHeight(s, s.decision ? issuesOf.get(s.id) ?? [] : [], cartesOf.get(s.id) ?? [])]));
  // hauteur de ligne : celle de sa plus haute étape, que toutes les étapes de la ligne prennent
  const rowH = rows.map(r => Math.max(...r.map(id => hOf.get(id) ?? STEP_H)));
  const rowY: number[] = [];
  rowH.reduce((y, h, i) => { rowY[i] = y; return y + h + STEP_GAP_Y; }, 0);

  const maxCols = Math.max(...rows.map(r => r.length));
  const totalW = maxCols * STEP_W + (maxCols - 1) * STEP_GAP_X;
  const nodes: LNode[] = [];
  rows.forEach((row, ri) => {
    const rowW = row.length * STEP_W + (row.length - 1) * STEP_GAP_X;
    row.forEach((id, ci) => {
      const s = ix.byId.get(id) as Step;
      nodes.push({
        id, kind: 'step', x: PHASE_W + (totalW - rowW) / 2 + ci * (STEP_W + STEP_GAP_X), y: rowY[ri], w: STEP_W, h: rowH[ri],
        data: {
          num: s.num, label: s.label, desc: s.desc, decision: s.decision, governance: s.governance, human: s.human, nature: s.nature,
          issues: s.decision ? issuesOf.get(id) ?? [] : [],
          // colonne SENTINEL DEFENSE du document de logigramme : les services qui enrichissent l'étape, avec
          // leurs éléments et leur valeur ajoutée. C'est là que le dossier dit ce que la plateforme apporte.
          services: cartesOf.get(id) ?? [],
        },
      });
    });
  });
  // phases : une étiquette à gauche de la ligne d'ancrage
  for (const e of ix.out.get(wfId) ?? []) {
    if (e.type !== 'HAS_PHASE') continue;
    const ph = ix.byId.get(e.to);
    if (!ph || ph.type !== 'Phase') continue;
    const anchor = steps.find(s => s.num === ph.at);
    if (!anchor) continue;
    const ri = rowOf.get(anchor.id)!;
    nodes.push({ id: ph.id, kind: 'phase', x: 0, y: rowY[ri], w: PHASE_W - 30, h: Math.min(rowH[ri], 160), data: { label: ph.label, palette: ph.palette } });
  }
  const edges: LEdge[] = [];
  for (const e of flow) edges.push({ id: `${e.from}>${e.to}`, from: e.from, to: e.to, label: e.label || undefined, style: e.decision ? 'branch' : 'flow', orientation: 'v' });
  for (const e of loops) edges.push({ id: `loop:${e.from}>${e.to}`, from: e.from, to: e.to, label: e.label || undefined, style: 'loop', orientation: 'v' });
  return { nodes, edges, direction: 'TB' };
}

// ---------------------------------------------------------------------------------------------
// Vue 3 bis — parcours d'une capacité : ses logigrammes côte à côte, ce qui passe de l'un à l'autre,
// ce qui entre depuis d'autres capacités et ce qui en sort
// ---------------------------------------------------------------------------------------------
/**
 * Une capacité possède plusieurs logigrammes ; aucune autre vue ne montre comment ils s'enchaînent. Ici,
 * un couloir par logigramme, dans l'ordre de lecture des sous-capacités, avec les seules étapes qui
 * relèvent de la capacité. Une étape qui ouvre une sous-capacité en porte l'identifiant et l'intitulé.
 *
 * Les passages (`PASSES_TO`) relient les couloirs. Le rang vertical d'une étape tient compte de son
 * couloir **et** des passages qui l'alimentent : quand la collecte passe à la qualification à son
 * étape 12, la qualification commence sous cette étape. Un cycle entre couloirs ne bloque rien : le
 * passage qui le fermerait est dessiné sans contraindre les rangs.
 *
 * En haut, ce qui entre depuis une autre capacité (l'étape et le logigramme d'origine) ; en bas, ce qui
 * sort, vers quelle capacité et quel logigramme. Y figurent aussi, sans rien combler : les flux déclarés
 * qu'aucun passage n'établit, et les logigrammes qui se poursuivent dans une autre capacité.
 */
const LANE_W = 280, LANE_GAP = 70, LANE_HEAD_H = 64, ROW_GAP = 16, STATION_H = 58, PORTAL_W = 280, BAND_GAP = 70;

/** Ce que dit une carte de bord de parcours : l'écran et l'export lisent les mêmes lignes. */
export interface PortalData { kicker: string; titre: string; lignes: string[]; cs: string; vide: boolean; hors: boolean; sortie: boolean }

/** Hauteur d'une carte de bord : sa ligne d'en-tête, son titre et ses lignes, en entier. */
const portalHeight = (d: PortalData): number => {
  const w = PORTAL_W - PAD_H;
  return Math.max(STATION_H, PAD_V + 13 + 3 + textHeight(d.titre, w, 'titreCarte')
    + d.lignes.reduce((h, l) => h + 3 + textHeight(l, w, 'mention'), 0) + 4);
};
/** Ligne d'une étape qui ouvre une sous-capacité : « CS01.7 · Conduire la recherche… ». */
export const stationOuvre = (sub: SubCapability): string => `${sub.id} · ${sub.label}`;
const stationHeight = (s: Step, sub?: SubCapability): number => {
  const w = LANE_W - PAD_H;
  return Math.max(STATION_H, PAD_V + BADGE_H + 4 + (sub ? textHeight(stationOuvre(sub), w, 'mention') + 3 : 0)
    + textHeight(s.label, w, 'titreCarte') + 4);
};

/** Une étape d'un autre logigramme, nommée comme les renvois du corpus : « Qualification, étape 12 ». */
export const etapeAilleurs = (ix: GraphIndex, s: Step): string =>
  `${(ix.byId.get(`wf:${s.workflow}`) as Workflow | undefined)?.label ?? s.workflow}, étape ${s.num}`;
const citation = (p: Passage): string => (p.edge.cite ? `« ${p.edge.cite} »` : '');

export function parcoursLayout(ix: GraphIndex, csId: string): Layout {
  const P = parcoursOf(ix, csId);
  const nodes: LNode[] = [];
  const edges: LEdge[] = [];

  // 1. rangs : l'ordre du couloir, puis les passages internes qui alimentent une étape
  const ordre = P.lanes.flatMap(l => l.steps.map(s => s.id));
  const precLane = new Map<string, string>();
  for (const l of P.lanes) l.steps.forEach((s, i) => { if (i > 0) precLane.set(s.id, l.steps[i - 1].id); });
  const preds = new Map<string, string[]>(ordre.map(id => [id, precLane.has(id) ? [precLane.get(id)!] : []]));
  for (const p of P.internes) preds.get(p.to.id)?.push(p.from.id);
  const rang = new Map<string, number>();
  const reste = new Set(ordre);
  while (reste.size) {
    const prets = [...reste].filter(id => preds.get(id)!.every(x => rang.has(x)));
    // cycle entre couloirs : on libère l'étape dont le couloir est prêt, le passage restant ne contraint pas
    const choix = prets[0] ?? [...reste].find(id => !precLane.has(id) || rang.has(precLane.get(id)!)) ?? [...reste][0];
    rang.set(choix, Math.max(0, ...preds.get(choix)!.filter(x => rang.has(x)).map(x => rang.get(x)! + 1)));
    reste.delete(choix);
  }

  // 2. sous-capacité ouverte par une étape : la première de la capacité qu'elle réalise, quand elle change
  const subDe = (s: Step): SubCapability | undefined => (ix.out.get(s.id) ?? [])
    .filter(e => e.type === 'REALIZES').map(e => ix.byId.get(e.to) as SubCapability | undefined).find(x => x?.capability === csId);
  const ouvre = new Map<string, SubCapability>();
  for (const l of P.lanes) {
    let avant = '';
    for (const s of l.steps) {
      const sub = subDe(s);
      if (sub && sub.id !== avant) ouvre.set(s.id, sub);
      if (sub) avant = sub.id;
    }
  }

  // 3. hauteur de chaque rang : celle de sa plus haute étape ; l'en-tête d'un couloir se loge au-dessus
  // de sa première étape, la place lui est réservée dans le rang
  const steps = new Map(P.lanes.flatMap(l => l.steps).map(s => [s.id, s]));
  const nRangs = Math.max(0, ...[...rang.values()].map(r => r + 1));
  const hRang = Array.from({ length: nRangs }, () => STATION_H);
  for (const [id, r] of rang) hRang[r] = Math.max(hRang[r], stationHeight(steps.get(id)!, ouvre.get(id)));
  const premiers = new Set(P.lanes.map(l => rang.get(l.steps[0].id)!));
  const yRang: number[] = [];
  hRang.reduce((y, h, r) => {
    const yy = y + (premiers.has(r) && r > 0 ? LANE_HEAD_H + ROW_GAP : 0);
    yRang[r] = yy;
    return yy + h + ROW_GAP;
  }, 0);
  const basY = nRangs ? yRang[nRangs - 1] + hRang[nRangs - 1] : 0;

  // 4. couloirs : en-tête, étapes, flux propre du logigramme entre étapes de la capacité
  P.lanes.forEach((l, li) => {
    const x = li * (LANE_W + LANE_GAP);
    const y0 = yRang[rang.get(l.steps[0].id)!];
    nodes.push({
      id: l.wf.id, kind: 'workflow', x, y: y0 - LANE_HEAD_H - ROW_GAP, w: LANE_W, h: LANE_HEAD_H,
      data: {
        label: l.wf.label, key: l.wf.key, nSteps: l.wf.nSteps, nServices: l.wf.nServices, external: !l.principal,
        spec: l.steps.length === l.total ? `${l.total} étapes, toutes dans ${csId}` : `${l.steps.length} étapes sur ${l.total} dans ${csId}`,
        controles: [],
      },
    });
    for (const s of l.steps) {
      const r = rang.get(s.id)!, sub = ouvre.get(s.id);
      nodes.push({
        id: s.id, kind: 'station', x, y: yRang[r], w: LANE_W, h: hRang[r],
        data: {
          num: s.num, label: s.label, decision: s.decision, governance: s.governance, human: s.human,
          ouvre: sub ? stationOuvre(sub) : '', sub: sub?.id ?? '',
        },
      });
    }
    const ids = new Set(l.steps.map(s => s.id));
    const { flow, loops } = flowsOf(ix, l.wf.id);
    for (const e of flow) if (ids.has(e.from) && ids.has(e.to)) {
      edges.push({ id: `${e.from}>${e.to}`, from: e.from, to: e.to, label: e.label || undefined, style: e.decision ? 'branch' : 'flow', orientation: 'v' });
    }
    for (const e of loops) if (ids.has(e.from) && ids.has(e.to)) {
      edges.push({ id: `loop:${e.from}>${e.to}`, from: e.from, to: e.to, label: e.label || undefined, style: 'loop', orientation: 'v' });
    }
  });
  const styleDe = (p: Passage): LEdge['style'] => (p.edge.hors ? 'ecart' : p.edge.nature === 'appui' ? 'appui' : 'passage');
  const relier = (p: Passage) => edges.push({ id: `pass:${p.from.id}>${p.to.id}`, from: p.from.id, to: p.to.id, style: styleDe(p), orientation: 'v' });
  P.internes.forEach(relier);

  // 5. bords : ce qui entre (en haut) et ce qui sort (en bas), une carte par étape d'un autre logigramme
  type Bord = { d: PortalData; lane: number };
  const bords: Record<'entree' | 'sortie', Map<string, Bord>> = { entree: new Map(), sortie: new Map() };
  const laneDe = (stepId: string) => P.lanes.findIndex(l => l.steps.some(s => s.id === stepId));
  const nomCs = (id: string) => `${id} · ${ix.byId.get(id)?.label ?? ''}`;
  const bord = (sens: 'entree' | 'sortie', id: string, lane: number, faire: () => PortalData, ligne: string, hors = false) => {
    const b = bords[sens].get(id) ?? { d: faire(), lane };
    if (ligne && !b.d.lignes.includes(ligne)) b.d.lignes.push(ligne);
    b.d.hors = b.d.hors || hors;
    b.lane = Math.min(b.lane, lane);
    bords[sens].set(id, b);
  };
  const portail = (s: Step, sortie: boolean, kicker: string): PortalData =>
    ({ kicker, titre: `${etapeAilleurs(ix, s)} : ${s.label}`, lignes: [], cs: s.capability, vide: false, hors: false, sortie });
  for (const p of P.entrees) {
    bord('entree', p.from.id, laneDe(p.to.id), () => portail(p.from, false, `Depuis ${nomCs(p.from.capability)}`), citation(p), !!p.edge.hors);
    relier(p);
  }
  // une étape extérieure peut être à la fois entrée et sortie (aller et retour avec la même étape) :
  // son portail de sortie porte alors un identifiant propre, que la sélection ramène à l'étape (route.ts)
  const entrees = new Set([...P.entrees.map(p => p.from.id), ...P.continuations.filter(c => c.sens === 'entree').map(c => c.from.id)]);
  const idSortie = (id: string) => (entrees.has(id) ? `${id}:sortie` : id);
  for (const p of P.sorties) {
    const pid = idSortie(p.to.id);
    bord('sortie', pid, laneDe(p.from.id), () => portail(p.to, true, `Vers ${nomCs(p.to.capability)}`), citation(p), !!p.edge.hors);
    edges.push({ id: `pass:${p.from.id}>${pid}`, from: p.from.id, to: pid, style: styleDe(p), orientation: 'v' });
  }
  for (const c of P.continuations) {
    const entre = c.sens === 'entree', ext = entre ? c.from : c.to, pid = entre ? ext.id : idSortie(ext.id);
    bord(c.sens, pid, laneDe(entre ? c.to.id : c.from.id), () => portail(ext, !entre, `${entre ? 'Depuis' : 'Vers'} ${nomCs(ext.capability)}`),
      entre ? 'Le logigramme arrive de cette capacité' : 'Le logigramme se poursuit dans cette capacité');
    edges.push({ id: `cont:${c.from.id}>${pid}`, from: c.from.id, to: entre ? c.to.id : pid, label: c.edge.label || undefined, style: 'poursuite', orientation: 'v' });
  }
  for (const g of P.sansPassage) {
    const id = bords[g.sens].has(g.autre.id) ? `${g.autre.id}:${g.sens}` : g.autre.id;
    bord(g.sens, id, P.lanes.length, () => ({
      kicker: `Flux déclaré ${g.sens === 'entree' ? 'depuis' : 'vers'} ${g.autre.id}`, titre: String(g.edge.quoi ?? ''),
      lignes: ['Aucun passage établi dans le texte des logigrammes'], cs: g.autre.id, vide: true, hors: false, sortie: g.sens === 'sortie',
    }), '');
  }

  // 6. placement des bords : au-dessus ou au-dessous de leur couloir, à la première place libre
  const placer = (m: Map<string, Bord>, haut: boolean) => {
    const pris = new Set<number>();
    const yTop = Math.min(0, ...nodes.map(n => n.y));
    for (const [id, b] of [...m.entries()].sort((a, c) => a[1].lane - c[1].lane)) {
      let k = Math.max(0, b.lane);
      while (pris.has(k)) k++;
      pris.add(k);
      const h = portalHeight(b.d);
      nodes.push({ id, kind: 'portal', x: k * (LANE_W + LANE_GAP), y: haut ? yTop - BAND_GAP - h : basY + BAND_GAP, w: PORTAL_W, h, data: { ...b.d } });
    }
  };
  placer(bords.entree, true);
  placer(bords.sortie, false);
  return { nodes, edges, direction: 'TB' };
}

// ---------------------------------------------------------------------------------------------
// Vue 4 — garanties transverses : la matrice dix capacités × sept garanties
// ---------------------------------------------------------------------------------------------
const G_ROW_W = 230, G_COL_W = 218, G_H = 104, G_GAP = 10, G_HEAD_H = 52;

/**
 * Les sept garanties du cadrage confrontées aux dix capacités — 70 cellules, autant que d'arêtes
 * `GUARANTEES` du graphe : la matrice est complète par construction, aucune case n'est laissée vide
 * faute de donnée. Chaque cellule affiche le texte du corpus et son état, lu dans ce texte
 * (`guaranteeStatus`) : portée en propre, déléguée à une autre capacité, ou encore à confirmer.
 *
 * Les cellules ne sont pas des nœuds du graphe : elles ne sont donc pas sélectionnables. Leur texte est
 * affiché en entier : la hauteur d'une ligne est celle de sa cellule la plus fournie.
 */
/** Teintes metier des trois etats, et le mot qui les nomme — un seul endroit pour l'ecran et l'export. */
const CELL_PALETTE: Record<string, string> = { portee: 'habil', deleguee: 'core', aconfirmer: 'governance' };
const CELL_MOT: Record<string, string> = { portee: 'portee', deleguee: 'assuree ailleurs', aconfirmer: 'a confirmer' };

export function guaranteesLayout(ix: GraphIndex): Layout {
  const caps = capabilities(ix);
  const gars = ofType<Guarantee>(ix, 'Guarantee');
  const nodes: LNode[] = [];

  // en-têtes de colonnes : les garanties, sélectionnables (ce sont de vrais nœuds)
  gars.forEach((g, c) => nodes.push({
    id: g.id, kind: 'phase', x: G_ROW_W + c * (G_COL_W + G_GAP), y: 0, w: G_COL_W, h: G_HEAD_H,
    data: { label: g.label, palette: 'core' },
  }));

  // cellule : 7 px de marge haute et basse, 10 px de côté, bordures ; le mot d'état puis le texte
  const hCellule = (t: string) => 16 + 12 + 4 + textHeight(t, G_COL_W - 24, 'cellule') + 4;
  let y = G_HEAD_H + G_GAP;
  caps.forEach(cs => {
    const cells = guaranteesOf(ix, cs.id);
    const hLigne = Math.max(G_H, ...cells.map(c => hCellule(c.text)));
    nodes.push({
      id: cs.id, kind: 'capability', x: 0, y, w: G_ROW_W, h: hLigne,
      data: { label: cs.label, kind: cs.kind, objectif: cs.objectif, nSub: cs.ordreLecture.length },
    });
    gars.forEach((g, c) => {
      const cell = cells.find(x => x.guarantee.id === g.id);
      if (!cell) return; // le graphe ne porte pas l'arête : on ne dessine rien plutôt que d'inventer
      nodes.push({
        id: `cell:${cs.id}:${g.id}`, kind: 'cell',
        x: G_ROW_W + c * (G_COL_W + G_GAP), y, w: G_COL_W, h: hLigne,
        data: {
          label: cell.text, statut: cell.status, cs: cs.id, garantie: g.label,
          palette: CELL_PALETTE[cell.status], mot: CELL_MOT[cell.status],
        },
      });
    });
    y += hLigne + G_GAP;
  });
  return { nodes, edges: [], direction: 'LR' };
}

// ---------------------------------------------------------------------------------------------
// Vue 5 — registre des points d'architecture : ce que le corpus ne tranche pas, par nature
// ---------------------------------------------------------------------------------------------
const PT_W = 300, PT_H = 112, PT_GAP_X = 20, PT_GAP_Y = 22, PT_BAND_W = 200, PT_COLS = 3;

/** Nature d'un point → nom de palette. Cinq natures, cinq teintes métier distinctes, aucune créée. */
const NATURE_PALETTE: Record<string, string> = {
  Manque: 'governance',
  Arbitrage: 'decision',
  Hypothèse: 'link',
  'À confirmer': 'human',
  'Décision prise': 'core',
};

/**
 * Le registre, lu comme une vue et non comme une note de bas de page.
 *
 * Les points sont groupés par nature (arbitrage, hypothèse, décision prise, manque, à confirmer) et
 * chaque carte annonce **ce que le point concerne**, en dénombrant les arêtes `CONCERNS` du graphe. Ce
 * sont des comptages, jamais des scores : le corpus ne porte aucune criticité et l'écran n'en invente
 * pas. Un point étendu n'est pas un point grave — la carte dit l'étendue, le lecteur juge la gravité.
 *
 * L'ordre des groupes et celui des cartes viennent du corpus (`order`), pas d'un classement d'écran.
 */
export function registryLayout(ix: GraphIndex): Layout {
  const points = architecturePoints(ix);

  // groupes dans l'ordre d'apparition des natures dans le corpus
  const groups: { kind: string; items: ArchitecturePoint[] }[] = [];
  for (const p of points) {
    const g = groups.find(x => x.kind === p.kind);
    if (g) g.items.push(p); else groups.push({ kind: p.kind, items: [p] });
  }

  const nodes: LNode[] = [];
  let y = 0;
  // carte : marges, pastille, titre entier, ligne d'étendue (écarts de 5 px entre les trois)
  const hPoint = (p: ArchitecturePoint) => Math.max(PT_H, PAD_V + BADGE_H + 5 + textHeight(p.label, PT_W - PAD_H, 'titrePoint') + 5 + 13 + 8);
  for (const g of groups) {
    const rows = Math.ceil(g.items.length / PT_COLS);
    const hRang = Array.from({ length: rows }, (_, r) => Math.max(...g.items.slice(r * PT_COLS, (r + 1) * PT_COLS).map(hPoint)));
    const yRang = hRang.map((_, r) => hRang.slice(0, r).reduce((a, b) => a + b + PT_GAP_Y, 0));
    const h = hauteurPile(hRang, PT_GAP_Y);
    const palette = NATURE_PALETTE[g.kind] ?? 'core';
    nodes.push({
      id: `nature:${g.kind}`, kind: 'phase', x: 0, y, w: PT_BAND_W - 30, h,
      data: { label: `${g.kind} (${g.items.length})`, palette },
    });
    g.items.forEach((p, i) => {
      nodes.push({
        id: p.id, kind: 'point',
        x: PT_BAND_W + (i % PT_COLS) * (PT_W + PT_GAP_X),
        y: y + yRang[Math.floor(i / PT_COLS)],
        w: PT_W, h: hRang[Math.floor(i / PT_COLS)],
        data: {
          num: p.id.replace('point:', ''), label: p.label, kind: p.kind, detail: p.detail, palette,
          concerne: concernCounts(ix, p.id), instruit: !!sheetOf(ix, p.id),
        },
      });
    });
    y += h + PT_GAP_Y * 2;
  }
  return { nodes, edges: [], direction: 'TB' };
}

// ---------------------------------------------------------------------------------------------
// Vue 6 — Phase 0 : les composantes sur douze mois, les jalons et les livrables qu'ils exigent
// ---------------------------------------------------------------------------------------------
const MOIS_W = 190, MOIS_GAP = 8, MOIS_H = 30, WS_H = 92, WS_GAP = 12, GATE_H = 70, DLV_H = 58, DLV_GAP = 8, BLOC_GAP = 56;

/** Teintes des trois objets de la Phase 0 — des noms de palette, résolus au rendu (theme.ts). */
export const PH0_PALETTE = { workstream: 'core', gate: 'decision', deliverable: 'habil' } as const;

/**
 * La Phase 0 lue comme un calendrier, **jalon par jalon**.
 *
 * Le temps court de gauche à droite (une colonne par mois), mais le calendrier n'est pas une seule
 * grille : il est découpé en blocs, un par jalon, qui descendent en escalier. Chaque bloc porte les
 * mois de sa fenêtre, les composantes qui s'y engagent, puis le jalon — un bandeau qui couvre la
 * fenêtre — et les livrables qu'il exige, rangés sous lui. Une grille unique posait tous les jalons
 * en bas, loin des composantes qui les nourrissent : cadrer un jalon obligeait à tout réduire et on ne
 * lisait plus rien. Un bloc tient à l'écran en taille lisible ; les blocs mis bout à bout redonnent le
 * calendrier entier.
 *
 * `chapters` dit la découpe à la révélation progressive (reveal.ts) : un pas par jalon, pas un pas par
 * mois. Le mois d'un jalon est **calculé** par build_graph.js, jamais écrit. Chaque barre annonce sa
 * **portée** sur le cadre : des dénombrements d'arêtes, jamais une note. Aucun montant : le budget
 * n'est pas dans le graphe. Pas de liens dessinés : le rattachement se lit dans l'inspecteur.
 */
export function phase0Layout(ix: GraphIndex): Layout {
  if (!programme(ix)) return { nodes: [], edges: [], direction: 'LR' };
  const colX = (m: number) => (m - 1) * (MOIS_W + MOIS_GAP);
  const nodes: LNode[] = [];
  const chapters: { label: string; nodes: string[] }[] = [];
  let y = 0;
  for (const f of gateWindows(ix)) {
    const ids: string[] = [];
    const push = (n: LNode) => { nodes.push(n); ids.push(n.id); };
    const g = f.gate;
    for (let m = f.debut; m <= f.fin; m++) {
      push({ id: `mois:${g.id}:${m}`, kind: 'phase', x: colX(m), y, w: MOIS_W, h: MOIS_H, data: { label: `M${m}`, palette: 'core' } });
    }
    y += MOIS_H + WS_GAP;
    for (const w of f.engagees) {
      const larg = colX(w.fin) + MOIS_W - colX(w.debut), lt = larg - 30;
      // pastille, intitulé, objectif, portée : chacun en entier (bordure gauche de 4 px)
      const hWs = Math.max(WS_H, PAD_V + BADGE_H + 4 + textHeight(w.label, lt, 'titrePh0') + 4 + textHeight(w.objectif, lt, 'textePh0') + 4 + 13 + 4);
      push({
        id: w.id, kind: 'workstream', x: colX(w.debut), y, w: larg, h: hWs,
        data: { label: w.label, num: String(w.order), debut: w.debut, fin: w.fin, objectif: w.objectif, portee: reachCounts(ix, w.id), palette: PH0_PALETTE.workstream },
      });
      y += hWs + WS_GAP;
    }
    const x0 = colX(f.debut), largeur = colX(f.fin) + MOIS_W - x0;
    const tiret = g.label.indexOf(' - ');
    const hGate = Math.max(GATE_H, PAD_V + BADGE_H + 3 + textHeight(tiret >= 0 ? g.label.slice(tiret + 3) : g.label, largeur - PAD_H, 'titrePh0')
      + 3 + textHeight(g.condition, largeur - PAD_H, 'textePh0') + 4);
    push({
      id: g.id, kind: 'gate', x: x0, y, w: largeur, h: hGate,
      data: { label: g.label, mois: g.mois, condition: g.condition, palette: PH0_PALETTE.gate },
    });
    y += hGate + DLV_GAP;
    // les livrables se rangent sous le jalon, un par colonne de sa fenêtre, à la ligne s'il le faut
    const cols = f.fin - f.debut + 1;
    f.livrables.forEach((d, i) => push({
      id: d.id, kind: 'deliverable', x: colX(f.debut + (i % cols)), y: y + Math.floor(i / cols) * (DLV_H + DLV_GAP), w: MOIS_W, h: DLV_H,
      data: { label: d.label, num: String(d.order), contenu: d.contenu, palette: PH0_PALETTE.deliverable },
    }));
    y += Math.ceil(f.livrables.length / cols) * (DLV_H + DLV_GAP) + BLOC_GAP;
    chapters.push({ label: g.label, nodes: ids });
  }
  return { nodes, edges: [], direction: 'LR', chapters };
}

/**
 * Portée d'une composante en une ligne — « 4 points · 3 workflows · 1 sous-capacité ».
 * Même règle que `concernLabel` : calculée une fois, servie à l'écran et à l'export SVG.
 */
const REACH_FR: Record<string, [string, string]> = {
  ArchitecturePoint: ['point', 'points'],
  Workflow: ['logigramme', 'logigrammes'],
  SubCapability: ['sous-capacité', 'sous-capacités'],
  E2EIndicator: ['indicateur', 'indicateurs'],
};
export const reachLabel = (counts: { type: string; n: number }[]): string =>
  counts.map(c => `${c.n} ${(REACH_FR[c.type] ?? [c.type, c.type])[c.n > 1 ? 1 : 0]}`).join(' · ');

// ---------------------------------------------------------------------------------------------
// Contrôles utilisés par les tests : aucun chevauchement entre nœuds d'une même mise en page
// ---------------------------------------------------------------------------------------------
/**
 * Issues d'une décision en une ligne — même règle que les documents Word : au-delà de quatre sorties,
 * la cellule annonce le nombre de parcours au lieu de les énumérer (voir corpus/docx/README.md).
 */
/**
 * Étendue d'un point d'architecture en une ligne — « 3 workflows · 2 capacités ».
 *
 * Calculée une seule fois et servie à l'écran **et** à l'export SVG, comme `issuesLabel` : les deux
 * rendus disent la même chose. C'est un dénombrement des arêtes `CONCERNS` du point, jamais une note.
 */
const TYPE_FR: Record<string, [string, string]> = {
  Capability: ['capacité', 'capacités'],
  SubCapability: ['sous-capacité', 'sous-capacités'],
  Workflow: ['logigramme', 'logigrammes'],
  Service: ['service', 'services'],
};
export const concernLabel = (counts: { type: string; n: number }[]): string =>
  counts.map(c => `${c.n} ${(TYPE_FR[c.type] ?? [c.type, c.type])[c.n > 1 ? 1 : 0]}`).join(' · ');

export const issuesLabel = (issues: { label: string; to: string }[]): string =>
  issues.length > 4
    ? `${issues.length} parcours possibles`
    : issues.map(i => (i.label ? `${i.label} → ${i.to}` : `→ ${i.to}`)).join(' · ');

export function overlaps(nodes: LNode[]): [string, string][] {
  const bad: [string, string][] = [];
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const a = nodes[i], b = nodes[j];
    if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) bad.push([a.id, b.id]);
  }
  return bad;
}

export type { GraphEdge, Service, SubCapability };
