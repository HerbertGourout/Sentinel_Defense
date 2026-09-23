/**
 * Écran d'accueil : les quatre niveaux de l'architecture, l'état du registre, et trois portes d'entrée.
 *
 * Tout ce qui est chiffré est **compté dans le graphe** au moment du rendu — aucun nombre n'est écrit
 * ici. Ajouter un workflow au corpus met cet écran à jour sans qu'on y touche.
 */
import { useMemo } from 'react';
import { GRAPH } from '../graph/load';
import { capabilities, capabilityCounts, guaranteesOf, ofType } from '../graph/queries';
import type { ArchitecturePoint, Capability, Guarantee, NodeType, Workflow } from '../graph/types';
import { C, csPalette } from '../theme';
import type { Nav } from '../App';

const NIVEAUX = [
  { n: 'Niveau 1', type: 'Capability' as const, nom: 'Capacités souveraines', quoi: "ce que l'État acquiert, formulé en effets et stable dans le temps" },
  { n: 'Niveau 2', type: 'SubCapability' as const, nom: 'Sous-capacités', quoi: 'la décomposition en résultats, jamais en technologies' },
  { n: 'Niveau 3', type: 'Workflow' as const, nom: 'Workflows', quoi: 'les processus, considérés comme des réalisations qui supportent les capacités' },
  { n: 'Niveau 4', type: 'Service' as const, nom: 'Services habilitants', quoi: "ce que la plateforme apporte à chaque étape — et le seul endroit où la technologie apparaît" },
];

/**
 * Accord au pluriel des natures portées par le corpus — capacités et points d'architecture.
 * Purement linguistique : le libellé reste celui du corpus, seul l'accord change. Une nature ajoutée
 * au corpus et absente d'ici s'affiche telle quelle, en minuscules : jamais fausse, seulement moins fluide.
 */
const PLURIEL: Record<string, string> = {
  Arbitrage: 'arbitrages',
  Hypothèse: 'hypothèses',
  'Décision prise': 'décisions prises',
  Manque: 'manques',
  'À confirmer': 'points à confirmer',
  'Cœur de mission': 'de cœur de mission',
  Habilitante: 'habilitantes',
  Transverse: 'transverses',
};

/** « 7 de cœur de mission », « 2 hypothèses » — le compte du graphe, accordé. */
const accorde = (kind: string, n: number): string =>
  `${n} ${n > 1 ? PLURIEL[kind] ?? kind.toLowerCase() : kind.toLowerCase()}`;

export function HomeScreen({ nav }: { nav: Nav }) {
  const meta = GRAPH.graph.meta;
  const caps = capabilities(GRAPH);
  const wfs = ofType<Workflow>(GRAPH, 'Workflow');

  const registre = useMemo(() => {
    const pts = ofType<ArchitecturePoint>(GRAPH, 'ArchitecturePoint');
    const by = new Map<string, number>();
    for (const p of pts) by.set(p.kind, (by.get(p.kind) ?? 0) + 1);
    return [...by.entries()].sort((a, b) => b[1] - a[1]);
  }, []);

  const compte = (t: NodeType) => GRAPH.byType.get(t)?.length ?? 0;

  // les trois états de la matrice des garanties, comptés dans le graphe comme tout le reste de l'écran
  const garanties = ofType<Guarantee>(GRAPH, 'Guarantee');
  const etats = useMemo(() => {
    const n = { portee: 0, deleguee: 0, aconfirmer: 0 };
    for (const c of caps) for (const g of guaranteesOf(GRAPH, c.id)) n[g.status]++;
    return n;
  }, [caps]);

  // la répartition par nature est lue dans le graphe, jamais écrite ici : le corpus en porte trois
  // aujourd'hui (cœur de mission, habilitante, transverse) et peut en porter d'autres demain
  const natures = useMemo(() => {
    const by = new Map<string, number>();
    for (const c of caps) by.set(c.kind, (by.get(c.kind) ?? 0) + 1);
    return [...by.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => accorde(k, n)).join(', ');
  }, [caps]);

  return (
    <div className="sd-home">
      <div className="sd-home-inner">
        <header className="sd-home-hero">
          <p className="sd-home-eyebrow">Blueprint d'architecture de capacités · corpus du {meta.corpus}</p>
          <h1>Quelles capacités souveraines<br />l'État acquiert-il ?</h1>
          <p className="sd-home-lede">
            Une question de décideur, pas une question de mise en œuvre.
          </p>
        </header>

        <section className="sd-home-levels" aria-label="Les quatre niveaux">
          {NIVEAUX.map(l => (
            <article key={l.type} className="sd-home-level">
              <span className="sd-home-level-n">{l.n}</span>
              <span className="sd-home-level-c">{compte(l.type).toLocaleString('fr-FR')}</span>
              <span className="sd-home-level-nom">{l.nom}</span>
              <span className="sd-home-level-quoi">{l.quoi}</span>
            </article>
          ))}
        </section>

        <section className="sd-home-caps" aria-label="Les dix capacités">
          <h2 className="sd-home-caps-t">Les {caps.length} capacités, et ce que chacune porte</h2>
          <p className="sd-home-caps-note">
            Des dénombrements du graphe, pas des notes : le corpus ne mesure ni criticité ni maturité
            atteinte, et l'écran n'en invente pas. Les {compte('Workflow')} workflows et
            les {compte('Service').toLocaleString('fr-FR')} services se répartissent sans recouvrement.
          </p>
          {caps.map(c => {
            const n = capabilityCounts(GRAPH, c.id);
            return (
              <button key={c.id} className="sd-home-cap" onClick={() => nav({ view: 'focus', cs: c.id })}
                style={{ borderLeftColor: csPalette(c.id).stroke }} title={(c as Capability).objectif}>
                <span className="sd-home-cap-head">
                  <span className="sd-home-cap-id" style={{ background: csPalette(c.id).badge }}>{c.id}</span>
                  <span className="sd-home-cap-kind">{c.kind}</span>
                </span>
                <span className="sd-home-cap-label">{c.label}</span>
                <span className="sd-home-cap-counts">
                  <b>{n.subs}</b> sous-cap. <b>{n.workflows}</b> workflow{n.workflows > 1 ? 's' : ''}
                  {n.external > 0 && <i> (+{n.external} d'autres)</i>} <b>{n.services}</b> services
                  {n.open > 0 && <em><b>{n.open}</b> point{n.open > 1 ? 's' : ''} ouvert{n.open > 1 ? 's' : ''}</em>}
                </span>
              </button>
            );
          })}
        </section>

        <section className="sd-home-doors" aria-label="Portes d'entrée">
          <button className="sd-home-door" onClick={() => nav({ view: 'map' })}>
            <span className="sd-home-door-t">La carte des capacités</span>
            <span className="sd-home-door-d">
              Les {compte('Capability')} capacités par nature — {natures} — et les flux qui les relient,
              du produit consommé en aval à la boucle de retour.
            </span>
            <span className="sd-home-door-go">Ouvrir la carte →</span>
          </button>
          <button className="sd-home-door" onClick={() => nav({ view: 'focus', cs: caps[0]?.id ?? 'CS01' })}>
            <span className="sd-home-door-t">Le détail d'une capacité</span>
            <span className="sd-home-door-d">
              Une capacité, ses sous-capacités dans l'ordre de lecture, les workflows qui la réalisent
              et les services habilitants de chacune.
            </span>
            <span className="sd-home-door-go">Entrer par {caps[0]?.id} →</span>
          </button>
          <button className="sd-home-door" onClick={() => nav({ view: 'garanties' })}>
            <span className="sd-home-door-t">Les garanties transverses</span>
            <span className="sd-home-door-d">
              Les {garanties.length} garanties du cadrage confrontées aux {caps.length} capacités :
              {' '}{etats.portee} portées en propre, {etats.deleguee} assurées ailleurs,
              {' '}{etats.aconfirmer} encore à confirmer.
            </span>
            <span className="sd-home-door-go">Ouvrir la matrice →</span>
          </button>
          <button className="sd-home-door" onClick={() => nav({ view: 'workflow', wf: wfs[0]?.id ?? '' })}>
            <span className="sd-home-door-t">Un processus, étape par étape</span>
            <span className="sd-home-door-d">
              {compte('Workflow')} workflows, {compte('Step').toLocaleString('fr-FR')} étapes avec leurs décisions,
              leurs contrôles humains et leurs verrous de gouvernance.
            </span>
            <span className="sd-home-door-go">Entrer par « {wfs[0]?.label} » →</span>
          </button>
        </section>

        <footer className="sd-home-foot">
          <div className="sd-home-foot-go" role="button" tabIndex={0} onClick={() => nav({ view: 'registre' })}
            title="Ouvrir le registre des points d'architecture"
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nav({ view: 'registre' }); } }}>
            <span className="sd-home-foot-t">Ce que le corpus ne tranche pas →</span>
            <span className="sd-home-foot-d">
              {registre.map(([kind, n]) => accorde(kind, n)).join(' · ')}
              {' '}— le registre des points d'architecture, chacun avec ce qu'il concerne dans le graphe.
            </span>
          </div>
          <div>
            <span className="sd-home-foot-t">Ce qui est remis, et ce qui reste au ministère</span>
            <span className="sd-home-foot-d">
              {meta.nodes.toLocaleString('fr-FR')} objets et {meta.edges.toLocaleString('fr-FR')} relations typées,
              dérivés mécaniquement d'une source unique. {meta.emptyLayers?.length ?? 0} couches restent
              déclarées vides :
            </span>
            {meta.emptyLayers && (
              <ul className="sd-home-foot-l">
                {meta.emptyLayers.map(l => <li key={l.types.join()}>{l.titre}</li>)}
              </ul>
            )}
            {meta.notes?.emptyTypes && <span className="sd-home-foot-d">{meta.notes.emptyTypes}</span>}
          </div>
        </footer>
      </div>
      <span className="sd-home-glow" aria-hidden="true" style={{ background: `radial-gradient(60% 60% at 50% 0%, ${C.glow}, transparent 70%)` }} />
    </div>
  );
}
