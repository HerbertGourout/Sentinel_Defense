/**
 * Panneau de détail : propriétés du nœud sélectionné (texte du corpus, sans reformulation) et voisinage typé.
 * Cliquer un voisin navigue vers lui ; les boutons « Ouvrir » changent de vue.
 */
import { GRAPH } from '../graph/load';
import { neighboursGrouped, pointsConcerning } from '../graph/queries';
import type { EdgeType, GraphNode } from '../graph/types';
import { C, csOf, csPalette } from '../theme';
import type { Nav } from '../App';

const EDGE_LABEL: Record<EdgeType, [string, string]> = {
  HAS_SUBCAPABILITY: ['Sous-capacités', 'Capacité'],
  DEPENDS_ON: ['Alimente', 'Alimentée par'],
  GUARANTEES: ['Garanties assurées', 'Assurée par'],
  REALIZED_BY: ['Réalisée par', 'Réalise'],
  CONTRIBUTES_TO: ['Contribue à', 'Contributions de'],
  HAS_PHASE: ['Phases', 'Workflow'],
  HAS_STEP: ['Étapes', 'Workflow'],
  FLOWS_TO: ['Étape suivante', 'Étape précédente'],
  LOOPS_TO: ['Boucle vers', 'Boucle depuis'],
  HAS_SERVICE: ['Services habilitants', 'Workflow'],
  SUPPORTS: ['Enrichit les étapes', 'Enrichie par'],
  REALIZES: ['Réalise la sous-capacité', 'Étapes'],
  ENABLES: ['Rattaché à', 'Services habilitants'],
  MEASURES: ['Mesure', 'Indicateurs'],
  IN_FAMILY: ['Famille de tableaux de bord', 'Membres'],
  ON_MAILLON: ['Maillon', 'Sur ce maillon'],
  MAILLON_OF: ['Couvre', 'Maillons'],
  BUILT_ON: ['Se nourrit de', 'Familles'],
  SPANS: ['De / à', 'Indicateurs de bout en bout'],
  GROUNDED_ON: ['Fondé sur', 'Cité par'],
  RESPONSIBLE_FOR: ['Responsable de', 'Équipe responsable'],
  CONCERNS: ['Concerne', "Points d'architecture et fiches de décision"],
  INSTRUCTS: ['Instruit le point', 'Instruit par'],
};
const TYPE_LABEL: Record<GraphNode['type'], string> = {
  Capability: 'Capacité', SubCapability: 'Sous-capacité', Workflow: 'Workflow', Phase: 'Phase', Step: 'Étape', Service: 'Service habilitant',
  Indicator: 'Indicateur', Guarantee: 'Garantie transverse', Maillon: 'Maillon de la chaîne analytique', DashboardFamily: 'Famille de tableaux de bord',
  Dashboard: 'Tableau de bord', E2EIndicator: 'Indicateur de bout en bout', AgentTeam: "Équipe d'agents (option de réalisation)",
  PlatformLayer: 'Couche de plateforme (option de réalisation)', ArchitecturePoint: "Point d'architecture",
  DecisionSheet: 'Fiche de décision — question ouverte',
};
// propriétés affichées en premier, par type ; le reste est listé de façon générique
const HIDDEN = new Set(['id', 'type', 'label', 'ordreLecture', 'phases', 'slug', 'order', 'pal', 'zone', 'capability', 'workflow']);
const LONG = new Set(['objectif', 'enonce', 'desc', 'subtitle', 'detail', 'def', 'pourquoi', 'perimetre', 'agents', 'ecart', 'corpus', 'contenu', 'produits', 'manques', 'manque', 'note', 'controles', 'acteurs', 'donnees', 'beneficiaires', 'hypothese', 'valeur', 'roles', 'question']);

const Chip = ({ text, color }: { text: string; color: string }) => (
  <span style={{ background: color, color: C.white, fontSize: 10.5, fontWeight: 700, borderRadius: 3, padding: '1px 6px', marginRight: 6 }}>{text}</span>
);

function Value({ v }: { v: unknown }) {
  if (Array.isArray(v)) {
    if (!v.length) return <em style={{ color: C.muted2 }}>non renseigné dans le corpus</em>;
    if (typeof v[0] === 'object') return <ol style={{ margin: '2px 0 0 16px', padding: 0 }}>{(v as Record<string, unknown>[]).map((o, i) => <li key={i}><b>{String(o.nom ?? o.label ?? '')}</b> — {String(o.desc ?? '')}</li>)}</ol>;
    return <ul style={{ margin: '2px 0 0 16px', padding: 0 }}>{v.map((x, i) => <li key={i}>{String(x)}</li>)}</ul>;
  }
  if (v && typeof v === 'object') return <span>{Object.entries(v as Record<string, unknown>).map(([k, x]) => `${k} ${String(x)}`).join(' · ')}</span>;
  if (v === '' || v === null || v === undefined) return <em style={{ color: C.muted2 }}>non renseigné dans le corpus</em>;
  return <span>{String(v)}</span>;
}

export interface DetailPanelProps {
  id: string;
  nav: Nav;
  /** étape dont le chemin est isolé, s'il y en a une */
  isolated?: string;
  onIsolate?: (stepId: string) => void;
}

export function DetailPanel({ id, nav, isolated = '', onIsolate }: DetailPanelProps) {
  const n = GRAPH.byId.get(id);
  if (!n) return <div className="sd-panel"><p style={{ color: C.muted }}>Sélectionnez un élément du schéma. Le panneau affiche le texte du corpus et les liens typés du graphe.</p></div>;
  const pal = csPalette(csOf(n.id) || ('capability' in n ? String(n.capability) : ''));
  const props = Object.entries(n).filter(([k]) => !HIDDEN.has(k));
  const short = props.filter(([k, v]) => !LONG.has(k) && !Array.isArray(v) && typeof v !== 'object');
  const long = props.filter(([k, v]) => LONG.has(k) || Array.isArray(v) || typeof v === 'object');
  const groups = neighboursGrouped(GRAPH, n.id);
  const points = n.type !== 'ArchitecturePoint' ? pointsConcerning(GRAPH, n.id) : [];

  return (
    <div className="sd-panel">
      <div style={{ marginBottom: 6 }}><Chip text={TYPE_LABEL[n.type]} color={pal.badge} /><span style={{ fontSize: 11, color: C.muted }}>{n.id}</span></div>
      <h2 style={{ margin: '0 0 8px', fontSize: 15, color: C.ink, lineHeight: 1.25 }}>{n.label}</h2>
      <div className="sd-actions">
        {n.type === 'Capability' && <button onClick={() => nav({ view: 'focus', cs: n.id })}>Ouvrir le focus</button>}
        {n.type === 'SubCapability' && <button onClick={() => nav({ view: 'focus', cs: n.capability, sub: n.id })}>Ouvrir dans le focus</button>}
        {n.type === 'Workflow' && <button onClick={() => nav({ view: 'workflow', wf: n.id })}>Ouvrir le flux</button>}
        {n.type === 'Step' && <button onClick={() => nav({ view: 'workflow', wf: `wf:${n.workflow}`, select: n.id })}>Voir dans le flux</button>}
        {n.type === 'Step' && onIsolate && (
          <button onClick={() => onIsolate(isolated === n.id ? '' : n.id)}>
            {isolated === n.id ? 'Afficher tout le flux' : 'Isoler le chemin'}
          </button>
        )}
        {n.type === 'Service' && <button onClick={() => nav({ view: 'workflow', wf: `wf:${n.workflow}`, select: `step:${n.workflow}:${n.steps[0]}` })}>Voir l'étape enrichie</button>}
      </div>
      {short.length > 0 && <dl className="sd-kv">{short.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><Value v={v} /></dd></div>)}</dl>}
      {long.map(([k, v]) => <section key={k}><h3>{k}</h3><div className="sd-text"><Value v={v} /></div></section>)}
      {points.length > 0 && (
        <section><h3>points d'architecture</h3>
          <ul className="sd-links">{points.map(p => <li key={p.id}><a onClick={() => nav({ select: p.id })}>[{p.kind}] {p.label}</a></li>)}</ul>
        </section>
      )}
      <section>
        <h3>liens du graphe</h3>
        {groups.map(g => (
          <details key={g.key} open={g.items.length <= 8}>
            <summary>{EDGE_LABEL[g.edge][g.direction === 'out' ? 0 : 1]} <span style={{ color: C.muted }}>({g.items.length})</span></summary>
            <ul className="sd-links">
              {g.items.map(({ node, edge }) => (
                <li key={node.id + edge.type}>
                  <a onClick={() => nav({ select: node.id })}>{node.type === 'Service' ? `${node.workflow} ${node.ref} — ` : node.type === 'Step' ? `${node.workflow} ét. ${node.num} — ` : ''}{node.label}</a>
                  {edge.spec && <span className="sd-edge"> · {edge.spec}</span>}
                  {edge.quoi && <span className="sd-edge"> · {edge.quoi}</span>}
                  {edge.text && <div className="sd-edge">{edge.text}</div>}
                  {edge.label && <span className="sd-edge"> · {edge.label}</span>}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </section>
    </div>
  );
}
