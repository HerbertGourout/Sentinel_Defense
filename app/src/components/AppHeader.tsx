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

export function AppHeader({ nav }: { nav: Nav }) {
  const [q, setQ] = useState('');
  const hits = q.length >= 2 ? search(GRAPH, q, 12) : [];
  const meta = GRAPH.graph.meta;

  return (
    <header className="sd-header">
      <div className="sd-identity" onClick={() => nav({ view: 'home' })} role="button" tabIndex={0}
        title="Revenir à l'accueil"
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nav({ view: 'home' }); } }}>
        <h1>SENTINEL DEFENSE</h1>
        <p>Blueprint d'architecture de capacités <span className="sd-dot">·</span> corpus du {meta.corpus}</p>
      </div>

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
              <li key={h.id}><a onClick={() => { setQ(''); nav({ select: h.id }); }}><b>{h.type}</b> {h.id} — {h.label}</a></li>
            ))}
          </ul>
        )}
      </div>
    </header>
  );
}
