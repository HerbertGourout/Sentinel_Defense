/**
 * Inspecteur : propriétés du nœud sélectionné (texte du corpus, sans reformulation) et voisinage typé.
 *
 * Organisé en cartes — en-tête collant, résumé, propriétés, points d'architecture, relations — plutôt
 * qu'en liste continue. Aucune donnée n'est ajoutée ni reformulée : seule la mise en forme change.
 */
import { useState } from 'react';
import { GRAPH } from '../graph/load';
import { neighboursGrouped, pointsConcerning } from '../graph/queries';
import { ficheOf, summaryOf, type FicheSection } from '../graph/fiche';
import type { DossierSection, EdgeType, GraphNode } from '../graph/types';
import { C, csOf, csPalette } from '../theme';
import type { Nav } from '../App';

const EDGE_LABEL: Record<EdgeType, [string, string]> = {
  HAS_SUBCAPABILITY: ['Sous-capacités', 'Capacité'],
  DEPENDS_ON: ['Alimente', 'Alimentée par'],
  GUARANTEES: ['Garanties assurées', 'Assurée par'],
  REALIZED_BY: ['Réalisée par', 'Réalise'],
  CONTRIBUTES_TO: ['Contribue à', 'Contributions de'],
  HAS_PHASE: ['Phases', 'Logigramme'],
  HAS_STEP: ['Étapes', 'Logigramme'],
  FLOWS_TO: ['Étape suivante', 'Étape précédente'],
  LOOPS_TO: ['Boucle vers', 'Boucle depuis'],
  PASSES_TO: ['Passe à un autre logigramme', "Reçoit d'un autre logigramme"],
  HAS_SERVICE: ['Services habilitants', 'Logigramme'],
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
  HAS_WORKSTREAM: ['Composantes', 'Programme'],
  HAS_GATE: ['Jalons', 'Programme'],
  PRODUCES: ['Produit', 'Produit par'],
  REQUIRES: ['Exige', 'Exigé par le jalon'],
  ADDRESSES: ['Instruit en Phase 0', 'Traité en Phase 0 par'],
  EXERCISES: ["Met à l'épreuve", 'Éprouvé en Phase 0 par'],
  BASELINES: ['Établit la ligne de base de', 'Ligne de base établie en Phase 0 par'],
};
const TYPE_LABEL: Record<GraphNode['type'], string> = {
  Capability: 'Capacité', SubCapability: 'Sous-capacité', Workflow: 'Logigramme', Phase: 'Phase', Step: 'Étape', Service: 'Service habilitant',
  Indicator: 'Indicateur', Guarantee: 'Garantie transverse', Maillon: 'Maillon de la chaîne analytique', DashboardFamily: 'Famille de tableaux de bord',
  Dashboard: 'Tableau de bord', E2EIndicator: 'Indicateur de bout en bout', AgentTeam: "Équipe d'agents (option de réalisation)",
  PlatformLayer: 'Couche de plateforme (option de réalisation)', ArchitecturePoint: "Point d'architecture",
  DecisionSheet: 'Fiche de décision : question ouverte',
  Programme: 'Phase 0 (proposition)', Workstream: 'Composante de la Phase 0', Deliverable: 'Famille de livrables de la Phase 0',
  Gate: 'Jalon de la Phase 0',
};
// propriétés affichées en premier, par type ; le reste est listé de façon générique
const HIDDEN = new Set(['id', 'type', 'label', 'ordreLecture', 'phases', 'slug', 'order', 'pal', 'zone', 'capability', 'workflow', 'dossier']);
const LONG = new Set(['objectif', 'enonce', 'desc', 'subtitle', 'detail', 'def', 'pourquoi', 'perimetre', 'agents', 'ecart', 'corpus', 'contenu', 'produits', 'manques', 'manque', 'note', 'controles', 'acteurs', 'donnees', 'beneficiaires', 'hypothese', 'valeur', 'roles', 'question', 'couvert', 'nonCouvert', 'competent', 'eclairage', 'effets', 'activites', 'livrables', 'condition', 'raison', 'sortie']);

/** Intitulés lisibles des propriétés du corpus ; une clé absente s'affiche telle quelle. */
const PROP_LABEL: Record<string, string> = {
  desc: 'Description', objectif: 'Objectif', enonce: 'Énoncé', apport: 'Ce que la capacité apporte',
  conditions: 'Conditions de réussite', hypothese: 'Hypothèse', maturite: 'Niveaux de maturité',
  effets: 'Effets attendus', beneficiaires: 'Bénéficiaires', kind: 'Nature', num: 'Numéro',
  nature: 'Nature', decision: 'Point de décision', governance: 'Verrou de gouvernance', human: 'Contrôle humain',
  ref: 'Référence', bullets: 'Contenu', valeur: 'Valeur ajoutée', steps: 'Étapes enrichies',
  title: 'Titre', subtitle: 'Sous-titre', acteurs: 'Acteurs', produits: 'Produits', donnees: 'Données',
  controles: 'Contrôles', note: 'Note', nSteps: 'Étapes', nServices: 'Services', nDecisions: 'Décisions',
  nBranches: 'Parcours', maillon: 'Maillon', famille: 'Famille', familleTB: 'Famille de tableaux',
  sens: 'Sens', at: 'Point de mesure', wf: 'Plage de réalisation', question: 'Question posée',
  couvert: 'Ce que le corpus couvre', nonCouvert: "Ce qu'il ne couvre pas", competent: 'Qui est compétent',
  options: 'Options', eclairage: 'Ce que le corpus établit', effets_: 'Effets', point: "Point d'architecture",
  detail: 'Détail', origine: 'Origine', corpus: 'Fondement dans le corpus', manques: 'Manques',
  manque: 'Manque', contenu: 'Contenu', niveau: 'Niveau', roles: 'Rôles', perimetre: 'Périmètre',
  agents: 'Agents', ecart: 'Choix de découpage et points de vigilance', orig: 'Dénomination technique', cs: 'Capacités', sub: 'Détail',
  statut: 'Statut', def: 'Définition', pourquoi: 'Pourquoi', de: 'De', a: 'À', palette: 'Palette',
  indicateurs: 'Indicateurs', parNature: 'Par nature', order: 'Ordre', external: 'Externe', key: 'Clé',
  sousTitre: 'Intitulé', duree: 'Durée (mois)', raison: 'Ce que la Phase 0 achète', raisons: 'Pourquoi une phase de préfiguration',
  resultats: 'Quatre résultats', sortie: 'À la sortie', activites: 'Activités clés', livrables: 'Livrables (dossier de projet)',
  debut: 'Début (mois)', fin: 'Fin (mois)', mois: 'Mois du jalon', condition: 'Condition de franchissement',
};
const labelOf = (k: string) => PROP_LABEL[k] ?? k;

const Chip = ({ text, color }: { text: string; color: string }) => (
  <span style={{
    background: color, color: C.white, fontSize: 10, fontWeight: 700, borderRadius: 999,
    padding: '2px 9px', marginRight: 8, letterSpacing: .3,
  }}>{text}</span>
);

function Value({ v }: { v: unknown }) {
  if (Array.isArray(v)) {
    if (!v.length) return <em style={{ color: C.muted2 }}>non renseigné dans le corpus</em>;
    if (typeof v[0] === 'object') return <ol style={{ margin: '2px 0 0 16px', padding: 0, lineHeight: 1.5 }}>{(v as Record<string, unknown>[]).map((o, i) => <li key={i}><b style={{ color: C.ink }}>{String(o.nom ?? o.label ?? o.titre ?? '')}</b> : {String(o.desc ?? o.consequences ?? o.couvre ?? o.texte ?? '')}</li>)}</ol>;
    return <ul style={{ margin: '2px 0 0 16px', padding: 0, lineHeight: 1.5 }}>{v.map((x, i) => <li key={i}>{String(x)}</li>)}</ul>;
  }
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    // forme « titre + description » (entrée et effet d'une capacité) : le titre porte le sens.
    // Le repli générique recrachait les noms de propriétés du corpus — « titre Entrée — … desc … ».
    if (typeof o.titre === 'string') {
      return <><b style={{ color: C.ink }}>{o.titre}</b>{typeof o.desc === 'string' && o.desc ? <><br />{o.desc}</> : null}</>;
    }
    return <dl className="sd-kv">{Object.entries(o).map(([k, x]) => <div key={k}><dt>{labelOf(k)}</dt><dd>{String(x)}</dd></div>)}</dl>;
  }
  if (v === '' || v === null || v === undefined) return <em style={{ color: C.muted2 }}>non renseigné dans le corpus</em>;
  if (typeof v === 'boolean') return <span>{v ? 'Oui' : 'Non'}</span>;
  return <span>{String(v)}</span>;
}

/**
 * Ce que la vue courante permet, quand rien n'est sélectionné.
 *
 * L'inspecteur vide occupe la moitié de l'écran sur chaque vue : autant qu'il serve à faire connaître
 * les gestes qui existent déjà — isoler un chemin, survoler une étape, suivre un lien typé. Ce sont des
 * indications sur l'interface, jamais du contenu de corpus.
 */
const GESTES: Record<string, { titre: string; items: string[] }> = {
  map: {
    titre: 'Sur la carte',
    items: [
      'Cliquez une capacité pour lire son objectif, ses effets attendus et ses niveaux de maturité.',
      "La nature de chaque dépendance est en légende ; son texte intégral est sur l'arête « Alimente » de l'inspecteur.",
      'Depuis une capacité, « Ouvrir le focus » descend à ses sous-capacités.',
    ],
  },
  focus: {
    titre: 'Dans le focus',
    items: [
      'Cliquez une sous-capacité pour déplier les services habilitants qui la portent.',
      "Un logigramme marqué « autre capacité » appartient à une autre capacité et n'est pas compté dans la sienne.",
      'Cliquez un logigramme pour ouvrir son flux étape par étape.',
    ],
  },
  workflow: {
    titre: 'Dans un flux',
    items: [
      "Survolez une étape : ce qui y entre et ce qui en sort reste net, le reste s'atténue.",
      'Cliquez une étape pour ses services habilitants, sa sous-capacité et ses points d\'architecture.',
      '« Isoler le chemin » ne garde que son amont et son aval, ce qui aide à lire une branche de décision.',
      'Les chapitres sous le schéma suivent la sélection et la révélation progressive.',
    ],
  },
  parcours: {
    titre: 'Dans le parcours',
    items: [
      "Un couloir par logigramme de la capacité, dans l'ordre de lecture de ses sous-capacités ; une étape qui ouvre une sous-capacité en porte l'identifiant.",
      "Les flèches orange relient deux logigrammes : pleines, la sortie de l'un devient l'entrée de l'autre ; tiretées, l'étape puise dans ce que l'autre met à disposition.",
      "En haut, ce qui entre depuis une autre capacité ; en bas, ce qui sort, vers quelle capacité et quel logigramme. Une carte en tireté signale un flux déclaré qu'aucun passage n'établit.",
      "Cliquez une étape : l'inspecteur cite le texte qui justifie chacun de ses passages.",
    ],
  },
  phase0: {
    titre: 'Dans la Phase 0',
    items: [
      "La Phase 0 se lit jalon par jalon : ⏭ ou un jalon du rail fait apparaître le suivant, cadré en taille lisible. « Tout » puis « Ajuster » donnent la vue d'ensemble.",
      "Dans chaque bloc : les mois de la fenêtre, les composantes qui s'y engagent, le jalon et ses livrables. Le calendrier est indicatif, les composantes se chevauchent.",
      "Cliquez une composante pour les points d'architecture qu'elle instruit, les logigrammes qu'elle met à l'épreuve et les livrables qu'elle produit.",
      "Chaque jalon est posé au mois qui le libère (fin de la dernière composante qui produit ce qu'il exige) et porte ses livrables.",
      "Aucun montant ici : le budget relève de la proposition, pas de l'architecture.",
    ],
  },
  registre: {
    titre: 'Dans le registre',
    items: [
      "Cliquez un point pour son texte intégral et les objets qu'il concerne, tous navigables.",
      'Les nombres sont des dénombrements du graphe : ils disent l\'étendue d\'un point, pas sa gravité.',
      'Un point marqué « fiche de décision » est instruit (question, options et conséquences) sans être tranché.',
    ],
  },
};

/**
 * Le détail du dossier de projet (composantes et jalon final de la Phase 0), section par section, tel
 * que le corpus le porte. La réserve `dossier` suit : ces seuils et volumes sont à vérifier, pas promis.
 */
function Dossier({ sections }: { sections: DossierSection[] }) {
  if (!sections.length) return null;
  return (
    <>
      {sections.map(s => (
        // repliable : le dossier d'une composante tient parfois une dizaine de sections
        <details className="sd-card sd-dossier" key={s.titre} open>
          <summary><h3>{s.titre}</h3><span className="sd-dossier-n">{s.items.length}</span></summary>
          {s.intro && <p className="sd-dossier-intro">{s.intro}</p>}
          {s.items.map(it => (
            <div className="sd-fiche-item" key={it.titre}>
              <b>{it.titre}</b>
              {it.texte && <p>{it.texte}</p>}
              {it.liste && <ul>{it.liste.map(x => <li key={x}>{x}</li>)}</ul>}
            </div>
          ))}
        </details>
      ))}
      {GRAPH.graph.meta.notes?.dossier && <div className="sd-card"><p className="sd-reserve">{GRAPH.graph.meta.notes.dossier}</p></div>}
    </>
  );
}

/**
 * La fiche : ce que le graphe relie à l'objet, lu section par section (graph/fiche.ts). Chaque élément
 * qui désigne un nœud est un lien.
 */
function Fiche({ sections, nav }: { sections: FicheSection[]; nav: Nav }) {
  return (
    <>
      {sections.map(s => (
        <div className="sd-card" key={s.titre}>
          <h3>{s.titre}</h3>
          {s.items.map((it, i) => (
            <div className="sd-fiche-item" key={(it.id ?? it.titre) + i}>
              <div className="sd-fiche-head">
                {it.badge && <span className="sd-fiche-badge">{it.badge}</span>}
                {it.id ? <a href={nav.href({ select: it.id })}>{it.titre}</a> : <b>{it.titre}</b>}
              </div>
              {it.texte && <p>{it.texte}</p>}
              {it.liste && it.liste.length > 0 && <ul>{it.liste.map(x => <li key={x}>{x}</li>)}</ul>}
              {it.note && <p className="sd-fiche-note">{it.note}</p>}
            </div>
          ))}
        </div>
      ))}
    </>
  );
}

/**
 * Copier l'adresse de ce qui est affiché — pour la coller dans un document du dossier.
 *
 * L'adresse est celle de la barre du navigateur : elle désigne la vue **et** le nœud sélectionné.
 * `navigator.clipboard` exige un contexte sécurisé ; `127.0.0.1` en est un, mais l'appel est protégé.
 */
function CopierLeLien() {
  const [copie, setCopie] = useState(false);
  return (
    <button type="button" title="Copier l'adresse de cette vue"
      onClick={async () => {
        try { await navigator.clipboard.writeText(window.location.href); setCopie(true); setTimeout(() => setCopie(false), 2000); }
        catch { /* presse-papiers indisponible : l'adresse reste lisible dans la barre */ }
      }}>{copie ? 'Lien copié' : 'Copier le lien'}</button>
  );
}

export interface DetailPanelProps {
  id: string;
  nav: Nav;
  /** vue courante : l'inspecteur vide y adapte ce qu'il annonce */
  view?: string;
  /** étape dont le chemin est isolé, s'il y en a une */
  isolated?: string;
  onIsolate?: (stepId: string) => void;
}

export function DetailPanel({ id, nav, view = '', isolated = '', onIsolate }: DetailPanelProps) {
  const n = GRAPH.byId.get(id);
  if (!n) {
    const g = GESTES[view];
    return (
      <div className="sd-panel">
        <p className="sd-empty">
          Sélectionnez un élément du schéma.<br />
          L'inspecteur affiche le texte du corpus et les liens typés du graphe, sans rien reformuler.
        </p>
        {g && (
          <div className="sd-card sd-guide">
            <h3>{g.titre}</h3>
            <ul>{g.items.map((t, i) => <li key={i}>{t}</li>)}</ul>
            {view === 'phase0' && GRAPH.byId.has('ph0:programme') && (
              <p><a href={nav.href({ select: 'ph0:programme' })}>Lire le programme : pourquoi une phase de préfiguration, quatre résultats</a></p>
            )}
          </div>
        )}
      </div>
    );
  }
  const pal = csPalette(csOf(n.id) || ('capability' in n ? String(n.capability) : ''));
  const props = Object.entries(n).filter(([k]) => !HIDDEN.has(k));
  const short = props.filter(([k, v]) => !LONG.has(k) && !Array.isArray(v) && typeof v !== 'object');
  const long = props.filter(([k, v]) => LONG.has(k) || Array.isArray(v) || typeof v === 'object');
  const groups = neighboursGrouped(GRAPH, n.id);
  const points = n.type !== 'ArchitecturePoint' ? pointsConcerning(GRAPH, n.id) : [];
  const fiche = ficheOf(GRAPH, n.id);
  const dossier = 'dossier' in n ? n.dossier : [];

  return (
    <div className="sd-panel">
      <div className="sd-panel-head">
        <div><Chip text={TYPE_LABEL[n.type]} color={pal.badge} /><span style={{ fontSize: 11, color: C.muted2, fontVariantNumeric: 'tabular-nums' }}>{n.id}</span></div>
        <h2>{n.label}</h2>
        <div className="sd-actions">
          {n.type === 'Capability' && <a href={nav.href({ view: 'focus', cs: n.id })}>Ouvrir le focus</a>}
          {n.type === 'Capability' && <a href={nav.href({ view: 'parcours', cs: n.id })}>Ouvrir le parcours</a>}
          {n.type === 'SubCapability' && <a href={nav.href({ view: 'focus', cs: n.capability, sub: n.id })}>Ouvrir dans le focus</a>}
          {n.type === 'Workflow' && <a href={nav.href({ view: 'workflow', wf: n.id })}>Ouvrir le flux</a>}
          {n.type === 'Step' && <a href={nav.href({ view: 'workflow', wf: `wf:${n.workflow}`, select: n.id })}>Voir dans le flux</a>}
          {n.type === 'Step' && onIsolate && (
            <button onClick={() => onIsolate(isolated === n.id ? '' : n.id)}>
              {isolated === n.id ? 'Afficher tout le flux' : 'Isoler le chemin'}
            </button>
          )}
          {(n.type === 'Workstream' || n.type === 'Gate' || n.type === 'Deliverable') && view !== 'phase0' && (
            <a href={nav.href({ view: 'phase0', select: n.id })}>Voir dans le calendrier</a>
          )}
          {n.type === 'Service' && <a href={nav.href({ view: 'workflow', wf: `wf:${n.workflow}`, select: `step:${n.workflow}:${n.steps[0]}` })}>Voir l'étape enrichie</a>}
          <CopierLeLien />
        </div>
      </div>

      {short.length > 0 && (
        <div className="sd-card">
          <h3>Propriétés</h3>
          <dl className="sd-kv">{short.map(([k, v]) => <div key={k}><dt>{labelOf(k)}</dt><dd><Value v={v} /></dd></div>)}</dl>
        </div>
      )}

      {long.map(([k, v]) => (
        <div className="sd-card" key={k}>
          <h3>{labelOf(k)}</h3>
          <div className="sd-text"><Value v={v} /></div>
          {/* réserve portée par la propriété elle-même, écrite dans le corpus : une échelle de maturité
              lue sans elle passerait pour une évaluation de l'institution, ce qu'elle n'est pas */}
          {GRAPH.graph.meta.notes?.[k] && <p className="sd-reserve">{GRAPH.graph.meta.notes[k]}</p>}
        </div>
      ))}

      <Dossier sections={dossier} />
      <Fiche sections={fiche} nav={nav} />

      {/* réserve portée par les passages : leur absence dit ce que le texte ne nomme pas, rien de plus */}
      {GRAPH.graph.meta.notes?.PASSES_TO && [...(GRAPH.out.get(n.id) ?? []), ...(GRAPH.inn.get(n.id) ?? [])].some(e => e.type === 'PASSES_TO') && (
        <div className="sd-card"><p className="sd-reserve">{GRAPH.graph.meta.notes.PASSES_TO}</p></div>
      )}

      {/* réserve portée par le type lui-même : un sens d'indicateur sans elle se lit comme un engagement,
          une fiche de décision comme une question restée sans réponse */}
      {GRAPH.graph.meta.notes?.[n.type] && (
        <div className="sd-card"><p className="sd-reserve">{GRAPH.graph.meta.notes[n.type]}</p></div>
      )}

      {points.length > 0 && (
        <div className="sd-card">
          <h3>Points d'architecture</h3>
          <ul className="sd-links">{points.map(p => <li key={p.id}><a href={nav.href({ select: p.id })}><b style={{ color: C.gov.stroke }}>[{p.kind}]</b> {p.label}</a></li>)}</ul>
        </div>
      )}

      <div className="sd-card">
        <h3>Relations dans le graphe</h3>
        {groups.map(g => (
          <details key={g.key} open={g.items.length <= 8}>
            <summary>{EDGE_LABEL[g.edge][g.direction === 'out' ? 0 : 1]} <span style={{ color: C.muted2, fontWeight: 400 }}>({g.items.length})</span></summary>
            <ul className="sd-links">
              {g.items.map(({ node, edge }) => (
                <li key={node.id + edge.type}>
                  <a href={nav.href({ select: node.id })}>{node.type === 'Service' ? `${node.workflow} ${node.ref} - ` : node.type === 'Step' ? `${node.workflow} ét. ${node.num} — ` : ''}{node.label}</a>
                  {edge.spec && <span className="sd-edge"> · {edge.spec}</span>}
                  {edge.quoi && <span className="sd-edge"> · {edge.quoi}</span>}
                  {edge.text && <div className="sd-edge">{edge.text}</div>}
                  {edge.label && <span className="sd-edge"> · {edge.label}</span>}
                  {edge.cite && <span className="sd-edge"> · « {edge.cite} »</span>}
                  {edge.type === 'DEPENDS_ON' && edge.passages === 0 && !edge.all && edge.nature !== 'transverse' && <span className="sd-edge"> · aucun passage établi dans le texte des logigrammes</span>}
                  {summaryOf(node) && <div className="sd-resume">{summaryOf(node)}</div>}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </div>
  );
}
