/**
 * La fiche d'un objet — ce que l'inspecteur montre en plus des propriétés, pour que chaque carte soit
 * aussi fournie que celle d'une capacité.
 *
 * Couche pure, testée dans test/graph.test.ts. Rien n'est rédigé ici : une fiche **rassemble** ce que
 * le graphe relie déjà à l'objet — pour une étape, les services habilitants qui l'enrichissent avec
 * leur contenu et leur valeur ajoutée, les issues de sa décision, la sous-capacité qu'elle réalise, les
 * indicateurs mesurés à son niveau ; pour une composante de la Phase 0, les points qu'elle instruit
 * avec leur texte, les workflows qu'elle éprouve, les jalons qu'elle nourrit. Les textes sont ceux du
 * corpus ; seuls les intitulés de section appartiennent à l'interface.
 *
 * La liste « Relations dans le graphe » reste l'inventaire exhaustif ; la fiche en est la lecture.
 */
import { etapeAilleurs, issuesLabel } from './layout';
import { feedersOf, indicatorsOf, passagesFrom, passagesTo, producersOf, requiredBy, servicesOfStep, stepsOf, stepsOfService, workflowsOfSub, type Passage } from './queries';
import type {
  ArchitecturePoint, Capability, Deliverable, E2EIndicator, Gate, GraphEdge, GraphIndex, GraphNode, Indicator, Phase, Service, Step,
  SubCapability, Workflow, Workstream,
} from './types';

export interface FicheItem {
  /** l'objet désigné, s'il est un nœud du graphe : l'élément devient un lien */
  id?: string;
  /** étiquette courte : numéro, référence, nature */
  badge?: string;
  titre: string;
  texte?: string;
  liste?: string[];
  /** valeur ajoutée, condition : ce qui se lit en second */
  note?: string;
}
export interface FicheSection { titre: string; items: FicheItem[] }

const out = (ix: GraphIndex, id: string, type: GraphEdge['type']): GraphEdge[] => (ix.out.get(id) ?? []).filter(e => e.type === type);
const inn = (ix: GraphIndex, id: string, type: GraphEdge['type']): GraphEdge[] => (ix.inn.get(id) ?? []).filter(e => e.type === type);
const node = <T extends GraphNode>(ix: GraphIndex, id: string): T | undefined => ix.byId.get(id) as T | undefined;
const section = (titre: string, items: FicheItem[]): FicheSection[] => (items.length ? [{ titre, items }] : []);
const mois = (a: number, b: number) => (a === b ? `M${a}` : `M${a}–M${b}`);

/**
 * Le texte qui résume un objet, choisi parmi ses propriétés du corpus — jamais rédigé. Sert sous chaque
 * lien de l'inspecteur : une relation se lit sans avoir à l'ouvrir.
 */
export function summaryOf(n: GraphNode): string {
  switch (n.type) {
    case 'Capability': return n.objectif;
    case 'SubCapability': return n.desc;
    case 'Workflow': return n.subtitle;
    case 'Step': return n.desc;
    case 'Service': return n.valeur || n.bullets.join(' · ');
    case 'Indicator': return [n.sens, n.famille, n.at].filter(Boolean).join(' · ');
    case 'ArchitecturePoint': return `${n.kind} : ${n.detail}`;
    case 'DecisionSheet': return n.question;
    case 'E2EIndicator': return n.def;
    case 'Maillon': return n.question;
    case 'DashboardFamily': return n.roles;
    case 'Dashboard': return n.note;
    case 'AgentTeam': return n.perimetre;
    case 'PlatformLayer': return n.contenu;
    case 'Programme': return n.sousTitre;
    case 'Workstream': return `${mois(n.debut, n.fin)} : ${n.objectif}`;
    case 'Deliverable': return n.contenu;
    case 'Gate': return `M${n.mois} : ${n.condition}`;
    default: return '';
  }
}

/** Indicateurs d'un workflow mesurés à une étape donnée : le point de mesure du corpus la cite. */
export function indicatorsAtStep(ix: GraphIndex, step: Step): Indicator[] {
  const num = step.num.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const cite = new RegExp(`(?:étape|décision)\\s+${num}(?![0-9A-Za-z])`, 'i');
  return indicatorsOf(ix, `wf:${step.workflow}`).filter(i => cite.test(i.at));
}

const stepItem = (s: Step, badge?: string): FicheItem => ({ id: s.id, badge: badge ?? `Étape ${s.num}`, titre: s.label, texte: s.desc });
const serviceItem = (s: Service): FicheItem => ({ id: s.id, badge: `${s.workflow} ${s.ref}`, titre: s.label, liste: s.bullets, note: s.valeur });
const subItem = (s: SubCapability, texte = s.desc): FicheItem => ({ id: s.id, badge: s.id, titre: s.label, texte });
const pointItem = (p: ArchitecturePoint): FicheItem => ({ id: p.id, badge: `Point ${p.order} · ${p.kind}`, titre: p.label, texte: p.detail });
const wsItem = (w: Workstream): FicheItem => ({ id: w.id, badge: `${w.order} · ${mois(w.debut, w.fin)}`, titre: w.label, texte: w.objectif });
const gateItem = (g: Gate): FicheItem => ({ id: g.id, badge: `◆ M${g.mois}`, titre: g.label, texte: g.condition });
const indItem = (i: Indicator): FicheItem => ({ id: i.id, badge: i.sens, titre: i.label, texte: [i.famille, i.at].filter(Boolean).join(' · ') });

/** Issues d'une décision, dans le vocabulaire de la cellule de décision des documents Word. */
function issuesOf(ix: GraphIndex, stepId: string): { label: string; to: string }[] {
  return out(ix, stepId, 'FLOWS_TO').map(e => ({ label: e.label ?? '', to: node<Step>(ix, e.to)?.num ?? e.to }));
}

/**
 * Un passage vers ou depuis un autre logigramme : l'étape d'en face, sa capacité, et la citation du texte
 * d'étape qui le justifie. « hors des flux déclarés » reprend la propriété calculée à l'export.
 */
function passageItem(ix: GraphIndex, p: Passage, sens: 'vers' | 'depuis'): FicheItem {
  const autre = sens === 'vers' ? p.to : p.from;
  const porte = p.edge.cote === 'de' ? p.from : p.to;
  return {
    id: autre.id,
    badge: [p.edge.nature === 'appui' ? 'Appui' : 'Suite', autre.capability, p.edge.hors ? 'hors des flux déclarés' : ''].filter(Boolean).join(' · '),
    titre: `${etapeAilleurs(ix, autre)} : ${autre.label}`,
    texte: autre.desc,
    note: p.edge.cite ? `Établi par le texte de ${etapeAilleurs(ix, porte)} : « ${p.edge.cite} »` : undefined,
  };
}

function stepFiche(ix: GraphIndex, s: Step): FicheSection[] {
  const wf = node<Workflow>(ix, `wf:${s.workflow}`);
  const phase = s.zone ? node<Phase>(ix, s.zone) : undefined;
  const total = wf ? stepsOf(ix, wf.id).length : 0;
  const marques = [s.decision && 'point de décision', s.human && 'contrôle humain', s.governance && 'verrou de gouvernance'].filter(Boolean) as string[];
  const place: FicheItem[] = [];
  if (wf) place.push({ id: wf.id, badge: 'Logigramme', titre: wf.label, texte: wf.subtitle });
  if (phase) place.push({ id: phase.id, badge: 'Phase', titre: phase.label });
  place.push({ titre: `Étape ${s.order} sur ${total}`, texte: [s.nature, ...marques].join(' · ') });

  const suivantes = out(ix, s.id, 'FLOWS_TO').map(e => ({ e, n: node<Step>(ix, e.to) })).filter(x => x.n);
  const boucles = out(ix, s.id, 'LOOPS_TO').map(e => ({ e, n: node<Step>(ix, e.to) })).filter(x => x.n);
  const precedentes = inn(ix, s.id, 'FLOWS_TO').map(e => node<Step>(ix, e.from)).filter((n): n is Step => !!n);
  const subs = out(ix, s.id, 'REALIZES').map(e => node<SubCapability>(ix, e.to)).filter((n): n is SubCapability => !!n);

  return [
    ...section('Place dans le logigramme', place),
    ...section('Ce que la plateforme apporte à cette étape', servicesOfStep(ix, s.id).map(serviceItem)),
    ...section(s.decision ? `Issues de la décision : ${issuesLabel(issuesOf(ix, s.id))}` : 'Étape suivante',
      suivantes.map(({ e, n }) => stepItem(n!, e.label ? `${e.label} → ${n!.num}` : `Étape ${n!.num}`))),
    ...section('Boucle de retour', boucles.map(({ e, n }) => stepItem(n!, e.label ? `${e.label} → ${n!.num}` : `↺ ${n!.num}`))),
    ...section('Étape précédente', precedentes.map(p => stepItem(p))),
    ...section('Passe à un autre logigramme', passagesFrom(ix, s.id).map(p => passageItem(ix, p, 'vers'))),
    ...section("Reçoit d'un autre logigramme", passagesTo(ix, s.id).map(p => passageItem(ix, p, 'depuis'))),
    ...section('Sous-capacité réalisée', subs.map(x => subItem(x))),
    ...section('Indicateurs mesurés à cette étape', indicatorsAtStep(ix, s).map(indItem)),
  ];
}

function serviceFiche(ix: GraphIndex, s: Service): FicheSection[] {
  const wf = node<Workflow>(ix, `wf:${s.workflow}`);
  const subs = out(ix, s.id, 'ENABLES').map(e => node<SubCapability>(ix, e.to)).filter((n): n is SubCapability => !!n);
  return [
    ...section('Logigramme', wf ? [{ id: wf.id, badge: wf.key, titre: wf.label, texte: wf.subtitle }] : []),
    ...section('Étapes enrichies', stepsOfService(ix, s.id).sort((a, b) => a.order - b.order).map(x => stepItem(x))),
    ...section('Sous-capacités portées', subs.map(x => subItem(x))),
  ];
}

function workflowFiche(ix: GraphIndex, w: Workflow): FicheSection[] {
  const cap = inn(ix, w.id, 'REALIZED_BY').map(e => node<Capability>(ix, e.from)).filter((n): n is Capability => n?.type === 'Capability');
  const contrib = out(ix, w.id, 'CONTRIBUTES_TO').map(e => node<Capability>(ix, e.to)).filter((n): n is Capability => !!n);
  const steps = stepsOf(ix, w.id);
  const phases = out(ix, w.id, 'HAS_PHASE').map(e => node<Phase>(ix, e.to)).filter((n): n is Phase => !!n).sort((a, b) => a.order - b.order);
  const subs = inn(ix, w.id, 'REALIZED_BY').filter(e => node(ix, e.from)?.type === 'SubCapability')
    .map(e => ({ s: node<SubCapability>(ix, e.from)!, spec: e.spec ?? '' }));
  const ws = inn(ix, w.id, 'EXERCISES').map(e => node<Workstream>(ix, e.from)).filter((n): n is Workstream => !!n);
  return [
    ...section('Capacité', [
      ...cap.map(c => ({ id: c.id, badge: `${c.id} · principale`, titre: c.label, texte: c.objectif })),
      ...contrib.map(c => ({ id: c.id, badge: `${c.id} · contribution`, titre: c.label, texte: c.objectif })),
    ]),
    ...section('Phases du flux', phases.map(p => {
      const dedans = steps.filter(x => x.zone === p.id);
      return { id: p.id, badge: `${dedans.length} étape${dedans.length > 1 ? 's' : ''}`, titre: p.label, texte: dedans.map(x => `${x.num} ${x.label}`).join(' · ') };
    })),
    ...section('Décisions', steps.filter(x => x.decision).map(x => ({ ...stepItem(x, `◆ ${x.num}`), note: issuesLabel(issuesOf(ix, x.id)) }))),
    ...section('Sous-capacités réalisées', subs.map(({ s, spec }) => subItem(s, spec))),
    ...section('Indicateurs', indicatorsOf(ix, w.id).map(indItem)),
    ...section('Mis à l\'épreuve en Phase 0 par', ws.map(wsItem)),
  ];
}

function subFiche(ix: GraphIndex, s: SubCapability): FicheSection[] {
  const ws = inn(ix, s.id, 'EXERCISES').map(e => node<Workstream>(ix, e.from)).filter((n): n is Workstream => !!n);
  return [
    ...section('Réalisée par', workflowsOfSub(ix, s.id).map(({ wf, spec }) => ({ id: wf.id, badge: wf.key, titre: wf.label, texte: spec }))),
    ...section('Mise à l\'épreuve en Phase 0 par', ws.map(wsItem)),
  ];
}

function indicatorFiche(ix: GraphIndex, i: Indicator): FicheSection[] {
  const wf = node<Workflow>(ix, `wf:${i.workflow}`);
  const steps = wf ? stepsOf(ix, wf.id).filter(s => indicatorsAtStep(ix, s).some(x => x.id === i.id)) : [];
  return [
    ...section('Où il se mesure', [
      ...(wf ? [{ id: wf.id, badge: wf.key, titre: wf.label, texte: i.at }] : []),
      ...steps.map(s => stepItem(s)),
    ]),
  ];
}

function pointFiche(ix: GraphIndex, p: ArchitecturePoint): FicheSection[] {
  const concerne = out(ix, p.id, 'CONCERNS').map(e => node(ix, e.to)).filter((n): n is GraphNode => !!n);
  const ws = inn(ix, p.id, 'ADDRESSES').map(e => node<Workstream>(ix, e.from)).filter((n): n is Workstream => !!n);
  return [
    ...section('Ce qu\'il concerne', concerne.map(n => ({ id: n.id, badge: n.type === 'Service' ? `${n.workflow} ${n.ref}` : n.type === 'Workflow' ? n.key : n.id, titre: n.label, texte: summaryOf(n) }))),
    ...section('Instruit en Phase 0 par', ws.map(wsItem)),
  ];
}

function workstreamFiche(ix: GraphIndex, w: Workstream): FicheSection[] {
  const cibles = (t: GraphEdge['type']) => out(ix, w.id, t).map(e => node(ix, e.to)).filter((n): n is GraphNode => !!n);
  const jalons = (ix.byType.get('Gate') ?? []) as Gate[];
  return [
    ...section('Jalons qu\'elle nourrit', jalons.filter(g => feedersOf(ix, g.id).some(x => x.id === w.id)).sort((a, b) => a.order - b.order).map(gateItem)),
    ...section('Livrables produits', cibles('PRODUCES').map(d => ({ id: d.id, badge: `Livrable ${(d as Deliverable).order}`, titre: d.label, texte: summaryOf(d) }))),
    ...section('Points d\'architecture instruits', cibles('ADDRESSES').filter((n): n is ArchitecturePoint => n.type === 'ArchitecturePoint').map(pointItem)),
    ...section('Logigrammes et sous-capacités mis à l\'épreuve', cibles('EXERCISES').map(n => (
      n.type === 'SubCapability' ? subItem(n) : { id: n.id, badge: n.type === 'Workflow' ? n.key : n.id, titre: n.label, texte: summaryOf(n) }))),
    ...section('Lignes de base établies', cibles('BASELINES').map(n => ({ id: n.id, badge: (n as E2EIndicator).sens, titre: n.label, texte: summaryOf(n) }))),
  ];
}

function gateFiche(ix: GraphIndex, g: Gate): FicheSection[] {
  return [
    ...section('Ce que le jalon exige', requiredBy(ix, g.id).map(x => x.type === 'Deliverable'
      ? { id: x.id, badge: `Livrable ${x.order}`, titre: x.label, texte: x.contenu, note: `Produit par : ${producersOf(ix, x.id).map(w => w.label).join(' ; ')}` }
      : wsItem(x))),
    ...section('Composantes qui y mènent', feedersOf(ix, g.id).map(wsItem)),
  ];
}

function deliverableFiche(ix: GraphIndex, d: Deliverable): FicheSection[] {
  const jalon = inn(ix, d.id, 'REQUIRES').map(e => node<Gate>(ix, e.from)).filter((n): n is Gate => !!n);
  return [
    ...section('Produit par', producersOf(ix, d.id).map(wsItem)),
    ...section('Exigé par', jalon.map(gateItem)),
  ];
}

function e2eFiche(ix: GraphIndex, e: E2EIndicator): FicheSection[] {
  const ws = inn(ix, e.id, 'BASELINES').map(x => node<Workstream>(ix, x.from)).filter((n): n is Workstream => !!n);
  return section('Ligne de base établie en Phase 0 par', ws.map(wsItem));
}

/** La fiche d'un objet : des sections tirées du graphe, vides si le type n'en demande pas. */
export function ficheOf(ix: GraphIndex, id: string): FicheSection[] {
  const n = ix.byId.get(id);
  if (!n) return [];
  switch (n.type) {
    case 'Step': return stepFiche(ix, n);
    case 'Service': return serviceFiche(ix, n);
    case 'Workflow': return workflowFiche(ix, n);
    case 'SubCapability': return subFiche(ix, n);
    case 'Indicator': return indicatorFiche(ix, n);
    case 'ArchitecturePoint': return pointFiche(ix, n);
    case 'Workstream': return workstreamFiche(ix, n);
    case 'Gate': return gateFiche(ix, n);
    case 'Deliverable': return deliverableFiche(ix, n);
    case 'E2EIndicator': return e2eFiche(ix, n);
    default: return [];
  }
}

