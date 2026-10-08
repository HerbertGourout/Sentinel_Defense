/**
 * Comparaison de deux capacités, côte à côte.
 *
 * Tout vient de `compareCapabilities` (graph/queries.ts) : l'écran ne calcule rien et n'ajoute aucun
 * texte du corpus. Les dénombrements sont des comptes d'arêtes, jamais des notes.
 */
import { useMemo, type ChangeEvent, type ReactNode } from 'react';
import { GRAPH } from '../graph/load';
import { capabilities, compareCapabilities } from '../graph/queries';
import type { Capability } from '../graph/types';
import type { Nav } from '../App';

const VIDE = 'non renseigné dans le corpus';

const ETATS = { portee: 'portée en propre', deleguee: 'assurée ou non portée ailleurs', aconfirmer: 'à confirmer' } as const;

function Choix({ nav, valeur, autre, libelle, vers }: {
  nav: Nav; valeur: string; autre: string; libelle: string; vers: (id: string) => { cs: string; cs2: string };
}) {
  return (
    <select value={valeur} aria-label={libelle}
      onChange={(e: ChangeEvent<HTMLSelectElement>) => nav({ view: 'compare', ...vers(e.target.value) })}>
      {capabilities(GRAPH).filter(c => c.id === valeur || c.id !== autre).map(c => (
        <option key={c.id} value={c.id}>{c.id} - {c.label}</option>
      ))}
    </select>
  );
}

export function CompareView({ nav, a, b }: { nav: Nav; a: string; b: string }) {
  const cmp = useMemo(() => compareCapabilities(GRAPH, a, b), [a, b]);

  const ligne = (titre: string, va: ReactNode, vb: ReactNode) => (
    <tr key={titre}><th scope="row">{titre}</th><td>{va}</td><td>{vb}</td></tr>
  );
  const texte = (s: string) => s || VIDE;
  const liste = (xs: string[]) => xs.length
    ? <ul>{xs.map(x => <li key={x}>{x}</li>)}</ul>
    : VIDE;
  const compte = (c: Capability, n: number) => <span aria-label={`${n} pour ${c.id}`}>{n}</span>;

  return (
    <article className="sd-compare" aria-label="Comparaison de deux capacités">
      <header className="sd-compare-head">
        <h2>Comparer deux capacités</h2>
        <div className="sd-compare-pick">
          <Choix nav={nav} valeur={a} autre={b} libelle="Première capacité" vers={id => ({ cs: id, cs2: b })} />
          <span aria-hidden="true">et</span>
          <Choix nav={nav} valeur={b} autre={a} libelle="Seconde capacité" vers={id => ({ cs: a, cs2: id })} />
          <button type="button" onClick={() => window.print()} title="Imprimer ou enregistrer en PDF">Imprimer / PDF</button>
        </div>
      </header>

      <table className="sd-compare-table">
        <thead>
          <tr>
            <th scope="col"><span className="sd-sr">Rubrique</span></th>
            <th scope="col"><a href={nav.href({ view: 'focus', cs: cmp.a.id })}>{cmp.a.id} - {cmp.a.label}</a></th>
            <th scope="col"><a href={nav.href({ view: 'focus', cs: cmp.b.id })}>{cmp.b.id} - {cmp.b.label}</a></th>
          </tr>
        </thead>
        <tbody>
          {ligne('Nature', texte(cmp.a.kind), texte(cmp.b.kind))}
          {ligne('Objectif', texte(cmp.a.objectif), texte(cmp.b.objectif))}
          {ligne('Bénéficiaires', texte(cmp.a.beneficiaires), texte(cmp.b.beneficiaires))}
          {ligne('Effets attendus', liste(cmp.a.effets), liste(cmp.b.effets))}
          {ligne('Sous-capacités', compte(cmp.a, cmp.countsA.subs), compte(cmp.b, cmp.countsB.subs))}
          {ligne('Logigrammes propres', compte(cmp.a, cmp.countsA.workflows), compte(cmp.b, cmp.countsB.workflows))}
          {ligne("Logigrammes d'une autre capacité appelés", compte(cmp.a, cmp.countsA.external), compte(cmp.b, cmp.countsB.external))}
          {ligne('Services habilitants', compte(cmp.a, cmp.countsA.services), compte(cmp.b, cmp.countsB.services))}
          {ligne("Points d'architecture ouverts", compte(cmp.a, cmp.countsA.open), compte(cmp.b, cmp.countsB.open))}
        </tbody>
      </table>

      <section aria-labelledby="cmp-liens">
        <h3 id="cmp-liens">Ce qui les relie</h3>
        {cmp.links.length === 0 && cmp.sharedWorkflows.length === 0
          ? <p>Aucun lien de dépendance direct ni logigramme commun dans le corpus.</p>
          : (
            <ul>
              {cmp.links.map(l => (
                <li key={`${l.from.id}>${l.to.id}`}>
                  {l.from.id} vers {l.to.id}{l.edge.nature ? ` (${l.edge.nature})` : ''} : {texte(l.edge.quoi ?? '')}
                </li>
              ))}
              {cmp.sharedWorkflows.map(w => (
                <li key={w.id}>Logigramme commun : <a href={nav.href({ view: 'workflow', wf: w.id })}>{w.label}</a></li>
              ))}
            </ul>
          )}
      </section>

      <section aria-labelledby="cmp-gar">
        <h3 id="cmp-gar">Garanties transverses</h3>
        <table className="sd-compare-table">
          <thead>
            <tr>
              <th scope="col">Garantie</th>
              <th scope="col">{cmp.a.id}</th>
              <th scope="col">{cmp.b.id}</th>
            </tr>
          </thead>
          <tbody>
            {cmp.guarantees.map(g => ligne(
              g.guarantee.label,
              <><b>{ETATS[g.a.status]}</b><br />{g.a.text}</>,
              <><b>{ETATS[g.b.status]}</b><br />{g.b.text}</>,
            ))}
          </tbody>
        </table>
      </section>
    </article>
  );
}
