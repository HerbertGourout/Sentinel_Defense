/**
 * Types TypeScript du Blueprint Graph Model V1 (corpus/graph/schema.md).
 * Ils décrivent graph.json tel que produit par corpus/graph/build_graph.js — aucun champ n'est inventé ici.
 */

export type CapabilityKind = 'Cœur de mission' | 'Habilitante' | 'Transverse';
export type Sens = 'À augmenter' | 'À réduire';
export type DashboardStatus = 'produit' | 'indicateurs' | 'partiel' | 'à créer' | 'plateforme';
export type PointOrigin = 'capacites' | 'agentique' | 'analytique';

interface Base<T extends string> { id: string; type: T; label: string }

export interface Capability extends Base<'Capability'> {
  kind: CapabilityKind;
  objectif: string;
  beneficiaires: string;
  effets: string[];
  enonce: string;
  apport: string[];
  conditions: string[];
  hypothese: string;
  maturite: { niveau: number; nom: string; desc: string }[];
  slug: string;
  entree: { titre: string; desc?: string } | null;
  effet: { titre: string; desc?: string } | null;
  ordreLecture: string[];
  phases: { at: string; label: string }[];
}
export interface SubCapability extends Base<'SubCapability'> { desc: string; wf: string; capability: string }
export interface Workflow extends Base<'Workflow'> {
  key: string; title: string; subtitle: string; capability: string;
  acteurs: string; produits: string; donnees: string; controles: string; note: string;
  nSteps: number; nServices: number; nDecisions: number; nBranches: number;
  maillon: string; famille: string;
}
export interface Phase extends Base<'Phase'> { at: string; palette: string; workflow: string; order: number }
export interface Step extends Base<'Step'> {
  num: string; desc: string; nature: string; workflow: string; order: number; zone: string;
  decision: boolean; governance: boolean; human: boolean;
  /** capacité de l'étape, calculée à l'export : plage de sous-capacité unique, sinon capacité principale du logigramme */
  capability: string;
}
export interface Service extends Base<'Service'> { ref: string; bullets: string[]; valeur: string; workflow: string; steps: string[] }
export interface Indicator extends Base<'Indicator'> { at: string; famille: string; sens: Sens; workflow: string; familleTB: string; maillon: string }
export interface Guarantee extends Base<'Guarantee'> {}
export interface Maillon extends Base<'Maillon'> { question: string; cs: string; sub: string; order: number; indicateurs: number }
export interface DashboardFamily extends Base<'DashboardFamily'> {
  orig: string; roles: string; pal: string; maillons: string; produits: string; manques: string;
  indicateurs: number; parNature: Record<string, number>;
}
export interface Dashboard extends Base<'Dashboard'> { famille: string; maillon: string; corpus: string; statut: DashboardStatus; note: string; order: number }
export interface E2EIndicator extends Base<'E2EIndicator'> {
  def: string; de: string; a: string; donnees: string; famille: string; sens: Sens; pourquoi: string; order: number;
}
export interface AgentTeam extends Base<'AgentTeam'> { orig: string; cs: string; pal: string; perimetre: string; agents: string; ecart: string }
export interface PlatformLayer extends Base<'PlatformLayer'> { contenu: string; corpus: string; manque: string; niveau: string; order: number }
export interface ArchitecturePoint extends Base<'ArchitecturePoint'> { kind: string; detail: string; origine: PointOrigin; order: number }
/** Fiche qui instruit un point d'architecture resté ouvert, sans le trancher (decisions_content.js). */
export interface DecisionSheet extends Base<'DecisionSheet'> {
  question: string; couvert: string; nonCouvert: string; competent: string;
  options: { titre: string; consequences: string }[];
  eclairage: string; effets: string; point: number; cs: string; order: number;
}

/**
 * Phase 0 du dossier de projet (projet_content.js) : une proposition, pas la trajectoire — `RoadmapItem`
 * reste vide. Le budget n'est pas dans le graphe.
 */
export interface Programme extends Base<'Programme'> {
  sousTitre: string; duree: number; raison: string;
  raisons: { titre: string; texte: string }[];
  resultats: { titre: string; couvre: string; livrables: string[] }[];
  sortie: string;
}
/** Détail du dossier de projet (projet_content.js `DOSSIER`) : des sections, telles que le dossier les donne. */
export interface DossierSection { titre: string; intro?: string; items: { titre: string; texte?: string; liste?: string[] }[] }
export interface Workstream extends Base<'Workstream'> {
  objectif: string; activites: string; livrables: string; debut: number; fin: number; order: number; dossier: DossierSection[];
}
export interface Deliverable extends Base<'Deliverable'> { contenu: string; order: number }
/** `mois` est calculé par build_graph.js : fin de la dernière composante qui produit ce que le jalon exige. */
export interface Gate extends Base<'Gate'> { condition: string; mois: number; order: number; dossier: DossierSection[] }

export type GraphNode =
  | Capability | SubCapability | Workflow | Phase | Step | Service | Indicator | Guarantee
  | Maillon | DashboardFamily | Dashboard | E2EIndicator | AgentTeam | PlatformLayer | ArchitecturePoint | DecisionSheet
  | Programme | Workstream | Deliverable | Gate;

export type NodeType = GraphNode['type'];

export type EdgeType =
  | 'HAS_SUBCAPABILITY' | 'DEPENDS_ON' | 'GUARANTEES' | 'REALIZED_BY' | 'CONTRIBUTES_TO'
  | 'HAS_PHASE' | 'HAS_STEP' | 'FLOWS_TO' | 'LOOPS_TO' | 'PASSES_TO' | 'HAS_SERVICE' | 'SUPPORTS' | 'REALIZES' | 'ENABLES'
  | 'MEASURES' | 'IN_FAMILY' | 'ON_MAILLON' | 'MAILLON_OF' | 'BUILT_ON' | 'SPANS' | 'GROUNDED_ON'
  | 'RESPONSIBLE_FOR' | 'CONCERNS' | 'INSTRUCTS'
  | 'HAS_WORKSTREAM' | 'HAS_GATE' | 'PRODUCES' | 'REQUIRES' | 'ADDRESSES' | 'EXERCISES' | 'BASELINES';

export interface GraphEdge {
  type: EdgeType;
  from: string;
  to: string;
  // propriétés optionnelles selon le type d'arête (schema.md)
  order?: number; quoi?: string; nature?: string; all?: boolean; text?: string; primary?: boolean;
  spec?: string; steps?: string[]; label?: string; decision?: boolean; at?: string; detail?: boolean; role?: string;
  /** PASSES_TO : citation du texte d'étape qui justifie le passage, étape qui la porte, capacités des deux bouts, écart aux flux déclarés */
  cite?: string; cote?: 'de' | 'vers'; de?: string; vers?: string; hors?: boolean;
  /** DEPENDS_ON : nombre de passages entre logigrammes qui réalisent ce flux (0 = aucun établi dans le texte) */
  passages?: number;
}

export interface GraphMeta {
  name: string; version: string; corpus: string; generator: string; schema: string;
  nodeTypes: Record<string, number>; edgeTypes: Record<string, number>;
  nodes: number; edges: number; emptyTypes: string[];
  /** Les quatre couches que le ministère seul peut construire, et les types qu'elles rempliront. */
  emptyLayers?: { titre: string; types: string[] }[];
  /**
   * Réserves du corpus — à lire en même temps que la valeur qu'elles qualifient.
   * Elles viennent de `corpus/reserves.js`, jamais de l'application : l'écran ne peut pas nuancer ce
   * que la source n'a pas nuancé. Une clé est un nom de propriété (`maturite`), un type de nœud
   * (`Capability`, `Indicator`, `DecisionSheet`) ou une clé de `meta` (`emptyTypes`).
   */
  notes?: Record<string, string>;
  /** Le constat qui ouvre le dossier de projet : il ne se rattache à aucun nœud. */
  constat?: { titre: string; intro: string; difficultes: { titre: string; texte: string }[]; conclusion: string };
}

export interface Graph { meta: GraphMeta; nodes: GraphNode[]; edges: GraphEdge[] }

/** Index en mémoire : accès direct par identifiant, par type, et arêtes sortantes / entrantes. */
export interface GraphIndex {
  graph: Graph;
  byId: Map<string, GraphNode>;
  byType: Map<NodeType, GraphNode[]>;
  out: Map<string, GraphEdge[]>;
  inn: Map<string, GraphEdge[]>;
}
