/**
 * Bandeau de tête : identité du produit, contexte, indicateurs du graphe et recherche.
 *
 * Les trois indicateurs sont lus dans `graph.meta` — ce sont des comptes, pas des chiffres de valeur :
 * le corpus interdit d'afficher un gain sans ligne de base mesurée (point d'architecture 22).
 */
import { useState, type ChangeEvent } from 'react';
import { GRAPH } from '../graph/load';
import { capabilities, search } from '../graph/queries';
import type { Nav } from '../App';
import { opensElsewhere } from '../route';

export function AppHeader({ nav }: { nav: Nav }) {
  const [q, setQ] = useState('');
  const hits = q.length >= 2 ? search(GRAPH, q, 12) : [];
  const meta = GRAPH.graph.meta;

  return (
    <header className="sd-header">
      {/* un vrai lien plutôt qu'un div muni de role/tabIndex/onKeyDown : le navigateur fait le reste */}
      <a className="sd-identity" href={nav.href({ view: 'home' })} title="Revenir à l'accueil">
        <h1>SENTINEL DEFENSE</h1>
        <p>Blueprint d'architecture de capacités <span className="sd-dot">·</span> corpus du {meta.corpus}</p>
      </a>

      <div className="sd-kpis" aria-label="Volumétrie du graphe">
        <span className="sd-kpi"><b>{meta.nodes.toLocaleString('fr-FR')}</b> nœuds</span>
        <span className="sd-kpi"><b>{meta.edges.toLocaleString('fr-FR')}</b> liens</span>
        <span className="sd-kpi"><b>{capabilities(GRAPH).length}</b> capacités</span>
      </div>

      <div className="sd-search">
        <input placeholder="Rechercher (CS04.2, brq C05, alerte…)" aria-label="Rechercher dans le graphe"
          value={q} onChange={(e: ChangeEvent<HTMLInputElement>) => setQ(e.target.value)} />
        {hits.length > 0 && (
          <ul className="sd-hits">
            {hits.map(h => (
              // le champ ne se vide que si le clic navigue ici : un Ctrl+clic ouvre un onglet et laisse la recherche en place
              <li key={h.id}>
                <a href={nav.href({ select: h.id })} onClick={e => { if (!opensElsewhere(e)) setQ(''); }}>
                  <b>{h.type}</b> {h.id} - {h.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  );
}
