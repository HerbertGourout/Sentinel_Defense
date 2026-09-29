/**
 * Écran d'accueil : les quatre niveaux de l'architecture, l'état du registre, et trois portes d'entrée.
 *
 * Tout ce qui est chiffré est **compté dans le graphe** au moment du rendu — aucun nombre n'est écrit
 * ici. Ajouter un workflow au corpus met cet écran à jour sans qu'on y touche.
 */
import { useMemo } from 'react';
import { GRAPH } from '../graph/load';
import { capabilities, capabilityCounts, gates, guaranteesOf, ofType, programme, workstreams } from '../graph/queries';
import type { ArchitecturePoint, Capability, Guarantee, NodeType, Workflow } from '../graph/types';
import { C, csPalette } from '../theme';
import type { Nav } from '../App';

const NIVEAUX = [
  { n: 'Niveau 1', type: 'Capability' as const, nom: 'Capacités souveraines', quoi: "ce que l'État acquiert, formulé en effets et stable dans le temps" },
  { n: 'Niveau 2', type: 'SubCapability' as const, nom: 'Sous-capacités', quoi: 'la décomposition en résultats, et non en technologies' },
  { n: 'Niveau 3', type: 'Workflow' as const, nom: 'Logigrammes', quoi: 'les processus, considérés comme des réalisations qui supportent les capacités' },
  { n: 'Niveau 4', type: 'Service' as const, nom: 'Services habilitants', quoi: "ce que la plateforme apporte à chaque étape ; c'est le seul endroit où la technologie apparaît" },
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

  // Phase 0 : comptée dans le graphe comme le reste — composantes, jalons, livrables, et combien de
  // points encore ouverts du registre une composante au moins instruit (arête ADDRESSES)
  const ph0 = useMemo(() => {
    const prog = programme(GRAPH);
    if (!prog) return null;
    const ouverts = ofType<ArchitecturePoint>(GRAPH, 'ArchitecturePoint').filter(p => p.kind !== 'Décision prise');
    const traites = ouverts.filter(p => (GRAPH.inn.get(p.id) ?? []).some(e => e.type === 'ADDRESSES')).length;
    return {
      duree: prog.duree, composantes: workstreams(GRAPH).length, jalons: gates(GRAPH).length,
      livrables: compte('Deliverable'), ouverts: ouverts.length, traites,
    };
  }, []);
  const constat = meta.constat;

  return (
    <div className="sd-home">
      <div className="sd-home-inner">
        <header className="sd-home-hero">
          <p className="sd-home-eyebrow">Blueprint d'architecture de capacités · corpus du {meta.corpus}</p>
          <h1>Quelles capacités souveraines<br />l'État acquiert-il ?</h1>
          <p className="sd-home-lede">
            Une question de décideur, avant toute question de mise en œuvre.
          </p>
        </header>

        {/* le constat du dossier de projet : il ouvre le propos, il ne se rattache à aucun nœud */}
        {constat && (
          <section className="sd-home-constat" aria-label="Constat">
            <h2 className="sd-home-caps-t">{constat.titre}</h2>
            <p className="sd-home-caps-note">{constat.intro}</p>
            <ul className="sd-home-constat-l">
              {constat.difficultes.map(d => (
                <li key={d.titre}><b>{d.titre}</b><span>{d.texte}</span></li>
              ))}
            </ul>
            <p className="sd-home-constat-c">{constat.conclusion}</p>
          </section>
        )}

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
            Ces chiffres sont des dénombrements du graphe et non des notes : le corpus ne mesure ni criticité ni maturité
            atteinte, et l'écran n'en invente pas. Les {compte('Workflow')} logigrammes et
            les {compte('Service').toLocaleString('fr-FR')} services se répartissent sans recouvrement.
          </p>
          {caps.map(c => {
            const n = capabilityCounts(GRAPH, c.id);
            return (
              <a key={c.id} className="sd-home-cap" href={nav.href({ view: 'focus', cs: c.id })}
                style={{ borderLeftColor: csPalette(c.id).stroke }} title={(c as Capability).objectif}>
                <span className="sd-home-cap-head">
                  <span className="sd-home-cap-id" style={{ background: csPalette(c.id).badge }}>{c.id}</span>
                  <span className="sd-home-cap-kind">{c.kind}</span>
                </span>
                <span className="sd-home-cap-label">{c.label}</span>
                <span className="sd-home-cap-counts">
                  <b>{n.subs}</b> sous-cap. <b>{n.workflows}</b> logigramme{n.workflows > 1 ? 's' : ''}
                  {n.external > 0 && <i> (+{n.external} d'autres)</i>} <b>{n.services}</b> services
                  {n.open > 0 && <em><b>{n.open}</b> point{n.open > 1 ? 's' : ''} ouvert{n.open > 1 ? 's' : ''}</em>}
                </span>
              </a>
            );
          })}
        </section>

        <section className="sd-home-doors" aria-label="Portes d'entrée">
          <a className="sd-home-door" href={nav.href({ view: 'map' })}>
            <span className="sd-home-door-t">La carte des capacités</span>
            <span className="sd-home-door-d">
              Les {compte('Capability')} capacités par nature ({natures}) et les flux qui les relient,
              du produit consommé en aval à la boucle de retour.
            </span>
            <span className="sd-home-door-go">Ouvrir la carte</span>
          </a>
          <a className="sd-home-door" href={nav.href({ view: 'focus', cs: caps[0]?.id ?? 'CS01' })}>
            <span className="sd-home-door-t">Le détail d'une capacité</span>
            <span className="sd-home-door-d">
              Une capacité, ses sous-capacités dans l'ordre de lecture, les logigrammes qui la réalisent
              et les services habilitants de chacune.
            </span>
            <span className="sd-home-door-go">Entrer par {caps[0]?.id}</span>
          </a>
          <a className="sd-home-door" href={nav.href({ view: 'garanties' })}>
            <span className="sd-home-door-t">Les garanties transverses</span>
            <span className="sd-home-door-d">
              Les {garanties.length} garanties du cadrage confrontées aux {caps.length} capacités :
              {' '}{etats.portee} portées en propre, {etats.deleguee} assurées ailleurs,
              {' '}{etats.aconfirmer} encore à confirmer.
            </span>
            <span className="sd-home-door-go">Ouvrir la matrice</span>
          </a>
          <a className="sd-home-door" href={nav.href({ view: 'workflow', wf: wfs[0]?.id ?? '' })}>
            <span className="sd-home-door-t">Un processus, étape par étape</span>
            <span className="sd-home-door-d">
              {compte('Workflow')} logigrammes, {compte('Step').toLocaleString('fr-FR')} étapes avec leurs décisions,
              leurs contrôles humains et leurs verrous de gouvernance.
            </span>
            <span className="sd-home-door-go">Entrer par « {wfs[0]?.label} »</span>
          </a>
          {ph0 && (
            <a className="sd-home-door" href={nav.href({ view: 'phase0' })}>
              <span className="sd-home-door-t">La Phase 0 : préfiguration et expérimentation</span>
              <span className="sd-home-door-d">
                {ph0.composantes} composantes sur {ph0.duree} mois, {ph0.jalons} jalons, {ph0.livrables} familles
                de livrables. {ph0.traites === ph0.ouverts
                  ? `Les ${ph0.ouverts} points encore ouverts du registre y sont tous instruits.`
                  : `${ph0.traites} des ${ph0.ouverts} points encore ouverts du registre y sont instruits.`}
              </span>
              <span className="sd-home-door-go">Ouvrir le calendrier</span>
            </a>
          )}
        </section>

        <footer className="sd-home-foot">
          {/* un vrai lien : ni role, ni tabIndex, ni onKeyDown à tenir à jour */}
          <a className="sd-home-foot-go" href={nav.href({ view: 'registre' })}
            title="Ouvrir le registre des points d'architecture">
            <span className="sd-home-foot-t">Ce que le corpus ne tranche pas</span>
            <span className="sd-home-foot-d">
              {registre.map(([kind, n]) => accorde(kind, n)).join(' · ')}
              {'. '}Le registre des points d'architecture les présente, chacun avec ce qu'il concerne dans le graphe.
            </span>
          </a>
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
