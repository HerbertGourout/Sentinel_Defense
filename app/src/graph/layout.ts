/**
 * Mises en page déterministes (pures, sans dépendance à React ni à une bibliothèque de layout).
 * Chaque vue reçoit des positions calculées : le rendu est stable d'une ouverture à l'autre,
 * et testable en dehors du navigateur (test/graph.test.ts).
 */
import type { ArchitecturePoint, Capability, GraphEdge, GraphIndex, Guarantee, Service, Step, SubCapability, Workflow } from './types';
import type { Direction } from './viewOptions';
import {
  architecturePoints, capabilities, capabilityFraming, concernCounts, dependencies, flowsOf, gateWindows, guaranteesOf, ofType, programme, reachCounts,
  servicesOfStep, servicesOfSub, sheetOf, stepsOf, subCapabilities, workflowsOf, workflowsOfSub,
} from './queries';

export type LayoutKind = 'capability' | 'sub' | 'workflow' | 'service' | 'step' | 'phase' | 'band' | 'point' | 'cell' | 'effect'
  | 'workstream' | 'gate' | 'deliverable';
export interface LNode { id: string; kind: LayoutKind; x: number; y: number; w: number; h: number; data: Record<string, unknown> }
export interface LEdge {
  id: string; from: string; to: string; label?: string;
  style: 'produit' | 'socle' | 'retour' | 'orientation' | 'transverse' | 'flow' | 'branch' | 'loop' | 'link';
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
 */
const SUB_W = 300, SUB_H = 92, WF_W = 260, WF_H = 78, SVC_W = 300, SVC_H = 70, COL_GAP = 110;
const FRAME_H = 150, FRAME_GAP = 20;

export function focusLayout(ix: GraphIndex, csId: string, selectedSub?: string): Layout & { selectedSub: string } {
  const cs = ix.byId.get(csId) as Capability;
  const subs = subCapabilities(ix, csId);
  const sel = selectedSub && subs.some(s => s.id === selectedSub) ? selectedSub : subs[0]?.id ?? '';
  const wfs = workflowsOf(ix, csId);
  // workflows d'autres capacités appelés par une sous-capacité (ex. CS02.4 → qualification) : ajoutés après, marqués « externe »
  const extra = new Map<string, Workflow>();
  for (const s of subs) for (const { wf } of workflowsOfSub(ix, s.id)) if (!wfs.some(w => w.id === wf.id)) extra.set(wf.id, wf);
  const wfList = [...wfs, ...extra.values()];
  const services = sel ? servicesOfSub(ix, sel) : [];

  const nodes: LNode[] = [];
  const colSubH = subs.length * (SUB_H + 24) - 24;
  const colWfH = wfList.length * (WF_H + 24) - 24;
  const colSvcH = services.length * (SVC_H + 14) - 14;
  /**
   * Hauteur de référence : calculée sur la **plus longue** colonne de services de la capacité, et non
   * sur celle de la sous-capacité choisie.
   *
   * Toutes les colonnes sont centrées sur cette hauteur. Quand elle dépendait de la sélection, choisir
   * une sous-capacité plus fournie déplaçait d'un coup la capacité, les sept sous-capacités et les
   * workflows — mesuré à 168 px sur CS01. Le schéma sautait sous le curseur à chaque clic.
   */
  const colSvcMax = Math.max(0, ...subs.map(s => servicesOfSub(ix, s.id).length * (SVC_H + 14) - 14));
  const H = Math.max(colSubH, colWfH, colSvcMax, CAP_H);

  const yCap = (H - CAP_H) / 2;
  nodes.push({ id: cs.id, kind: 'capability', x: 0, y: yCap, w: CAP_W, h: CAP_H, data: cap(cs) });

  // entrée au-dessus, effet souverain au-dessous : le cadre que pose le document de capacité
  const cadre = capabilityFraming(ix, csId);
  const entryId = `entry:${cs.id}`, effectId = `effect:${cs.id}`;
  nodes.push({
    id: entryId, kind: 'effect', x: 0, y: yCap - FRAME_GAP - FRAME_H, w: CAP_W, h: FRAME_H,
    data: { ...cadre.entree, sortie: false },
  });
  nodes.push({
    id: effectId, kind: 'effect', x: 0, y: yCap + CAP_H + FRAME_GAP, w: CAP_W, h: FRAME_H,
    data: { ...cadre.effet, sortie: true },
  });
  const xSub = CAP_W + COL_GAP, xWf = xSub + SUB_W + COL_GAP, xSvc = xWf + WF_W + COL_GAP;
  subs.forEach((s, i) => nodes.push({ id: s.id, kind: 'sub', x: xSub, y: (H - colSubH) / 2 + i * (SUB_H + 24), w: SUB_W, h: SUB_H, data: { label: s.label, sub: s.id, selected: s.id === sel } }));
  wfList.forEach((w, i) => nodes.push({ id: w.id, kind: 'workflow', x: xWf, y: (H - colWfH) / 2 + i * (WF_H + 24), w: WF_W, h: WF_H, data: { label: w.label, key: w.key, nSteps: w.nSteps, nServices: w.nServices, external: extra.has(w.id) } }));
  services.forEach((sv, i) => nodes.push({ id: sv.id, kind: 'service', x: xSvc, y: (H - colSvcH) / 2 + i * (SVC_H + 14), w: SVC_W, h: SVC_H, data: { label: sv.label, ref: sv.ref, workflow: sv.workflow, valeur: sv.valeur } }));

  const edges: LEdge[] = [];
  edges.push({ id: `${entryId}>${cs.id}`, from: entryId, to: cs.id, style: 'flow', orientation: 'v' });
  edges.push({ id: `${cs.id}>${effectId}`, from: cs.id, to: effectId, style: 'flow', orientation: 'v' });
  for (const s of subs) edges.push({ id: `${cs.id}>${s.id}`, from: cs.id, to: s.id, style: 'link', orientation: 'h' });
  for (const s of subs) for (const { wf, spec } of workflowsOfSub(ix, s.id)) {
    edges.push({ id: `${s.id}>${wf.id}`, from: s.id, to: wf.id, label: s.id === sel ? spec : undefined, style: s.id === sel ? 'flow' : 'link', orientation: 'h' });
  }
  for (const sv of services) edges.push({ id: `wf:${sv.workflow}>${sv.id}`, from: `wf:${sv.workflow}`, to: sv.id, style: 'flow', orientation: 'h' });
  return { nodes, edges, direction: 'LR', selectedSub: sel };
}

// ---------------------------------------------------------------------------------------------
// Vue 3 — flux d'un workflow : une ligne par numéro d'étape, branches côte à côte, boucles en pointillé
// ---------------------------------------------------------------------------------------------
const STEP_W = 320, STEP_H = 132, STEP_GAP_X = 40, STEP_GAP_Y = 56, PHASE_W = 220;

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
  // Les documents Word les listent dans la cellule de décision (« Oui → 11A · Non → 11B ») ; l'écran
  // les affichait pas, alors que le graphe les porte.
  const issuesOf = new Map<string, { label: string; to: string }[]>();
  for (const e of flow) {
    const target = ix.byId.get(e.to) as Step | undefined;
    if (!target) continue;
    const list = issuesOf.get(e.from) ?? [];
    list.push({ label: e.label ?? '', to: target.num });
    issuesOf.set(e.from, list);
  }
  for (const list of issuesOf.values()) list.sort((a, b) => a.to.localeCompare(b.to, 'fr', { numeric: true }));

  const maxCols = Math.max(...rows.map(r => r.length));
  const totalW = maxCols * STEP_W + (maxCols - 1) * STEP_GAP_X;
  const nodes: LNode[] = [];
  rows.forEach((row, ri) => {
    const rowW = row.length * STEP_W + (row.length - 1) * STEP_GAP_X;
    row.forEach((id, ci) => {
      const s = ix.byId.get(id) as Step;
      nodes.push({
        id, kind: 'step', x: PHASE_W + (totalW - rowW) / 2 + ci * (STEP_W + STEP_GAP_X), y: ri * (STEP_H + STEP_GAP_Y), w: STEP_W, h: STEP_H,
        data: {
          num: s.num, label: s.label, desc: s.desc, decision: s.decision, governance: s.governance, human: s.human, nature: s.nature,
          issues: s.decision ? issuesOf.get(id) ?? [] : [],
          // colonne SENTINEL DEFENSE du document de workflow : le service qui enrichit l'étape, et sa
          // valeur ajoutée. C'est là que le dossier dit ce que la plateforme apporte, étape par étape.
          services: servicesOfStep(ix, id).map(v => ({ ref: v.ref, label: v.label, valeur: v.valeur })),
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
    nodes.push({ id: ph.id, kind: 'phase', x: 0, y: ri * (STEP_H + STEP_GAP_Y), w: PHASE_W - 30, h: STEP_H, data: { label: ph.label, palette: ph.palette } });
  }
  const edges: LEdge[] = [];
  for (const e of flow) edges.push({ id: `${e.from}>${e.to}`, from: e.from, to: e.to, label: e.label || undefined, style: e.decision ? 'branch' : 'flow', orientation: 'v' });
  for (const e of loops) edges.push({ id: `loop:${e.from}>${e.to}`, from: e.from, to: e.to, label: e.label || undefined, style: 'loop', orientation: 'v' });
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
 * Les cellules ne sont pas des nœuds du graphe : elles ne sont donc pas sélectionnables. Le texte
 * intégral se lit dans l'inspecteur, sur l'arête « Garanties assurées » de la capacité.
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

  caps.forEach((cs, r) => {
    const y = G_HEAD_H + G_GAP + r * (G_H + G_GAP);
    nodes.push({
      id: cs.id, kind: 'capability', x: 0, y, w: G_ROW_W, h: G_H,
      data: { label: cs.label, kind: cs.kind, objectif: cs.objectif, nSub: cs.ordreLecture.length },
    });
    const cells = guaranteesOf(ix, cs.id);
    gars.forEach((g, c) => {
      const cell = cells.find(x => x.guarantee.id === g.id);
      if (!cell) return; // le graphe ne porte pas l'arête : on ne dessine rien plutôt que d'inventer
      nodes.push({
        id: `cell:${cs.id}:${g.id}`, kind: 'cell',
        x: G_ROW_W + c * (G_COL_W + G_GAP), y, w: G_COL_W, h: G_H,
        data: {
          label: cell.text, statut: cell.status, cs: cs.id, garantie: g.label,
          palette: CELL_PALETTE[cell.status], mot: CELL_MOT[cell.status],
        },
      });
    });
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
 * Les 22 points sont groupés par nature (arbitrage, hypothèse, décision prise, manque, à confirmer) et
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
  for (const g of groups) {
    const rows = Math.ceil(g.items.length / PT_COLS);
    const h = rows * PT_H + (rows - 1) * PT_GAP_Y;
    const palette = NATURE_PALETTE[g.kind] ?? 'core';
    nodes.push({
      id: `nature:${g.kind}`, kind: 'phase', x: 0, y, w: PT_BAND_W - 30, h,
      data: { label: `${g.kind} (${g.items.length})`, palette },
    });
    g.items.forEach((p, i) => {
      nodes.push({
        id: p.id, kind: 'point',
        x: PT_BAND_W + (i % PT_COLS) * (PT_W + PT_GAP_X),
        y: y + Math.floor(i / PT_COLS) * (PT_H + PT_GAP_Y),
        w: PT_W, h: PT_H,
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
      push({
        id: w.id, kind: 'workstream', x: colX(w.debut), y, w: colX(w.fin) + MOIS_W - colX(w.debut), h: WS_H,
        data: { label: w.label, num: String(w.order), debut: w.debut, fin: w.fin, objectif: w.objectif, portee: reachCounts(ix, w.id), palette: PH0_PALETTE.workstream },
      });
      y += WS_H + WS_GAP;
    }
    const x0 = colX(f.debut), largeur = colX(f.fin) + MOIS_W - x0;
    push({
      id: g.id, kind: 'gate', x: x0, y, w: largeur, h: GATE_H,
      data: { label: g.label, mois: g.mois, condition: g.condition, palette: PH0_PALETTE.gate },
    });
    y += GATE_H + DLV_GAP;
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
