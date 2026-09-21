import { useState, type ChangeEvent } from 'react';
import { GRAPH } from '../graph/load';
import { capabilities, ofType, search } from '../graph/queries';
import type { Workflow } from '../graph/types';
import type { Nav, ViewState } from '../App';
import type { SplitState } from '../split';
import { C } from '../theme';

export interface ToolbarProps {
  state: ViewState;
  nav: Nav;
  split: SplitState;
  /** plein écran sur l'un des deux panneaux, ou retour au partage */
  onPane: (pane: 'canvas' | 'text') => void;
  onResetSplit: () => void;
}

export function Toolbar({ state, nav, split, onPane, onResetSplit }: ToolbarProps) {
  const [q, setQ] = useState('');
  const hits = q.length >= 2 ? search(GRAPH, q, 12) : [];
  const wfs = ofType<Workflow>(GRAPH, 'Workflow');
  return (
    <header className="sd-toolbar">
      <div className="sd-brand">
        <span style={{ background: C.accent, color: C.white, fontWeight: 800, padding: '2px 8px', borderRadius: 3, fontSize: 12 }}>SENTINEL DEFENSE</span>
        <span style={{ color: C.muted, fontSize: 12 }}>Blueprint · {GRAPH.graph.meta.corpus} · {GRAPH.graph.meta.nodes} nœuds · {GRAPH.graph.meta.edges} liens</span>
      </div>
      <nav className="sd-views">
        <button className={state.view === 'map' ? 'on' : ''} onClick={() => nav({ view: 'map' })}>Carte des capacités</button>
        <select value={state.view === 'focus' ? state.cs : ''} onChange={(e: ChangeEvent<HTMLSelectElement>) => e.target.value && nav({ view: 'focus', cs: e.target.value })}>
          <option value="">Focus capacité…</option>
          {capabilities(GRAPH).map(c => <option key={c.id} value={c.id}>{c.id} — {c.label}</option>)}
        </select>
        <select value={state.view === 'workflow' ? state.wf : ''} onChange={(e: ChangeEvent<HTMLSelectElement>) => e.target.value && nav({ view: 'workflow', wf: e.target.value })}>
          <option value="">Flux d'un workflow…</option>
          {wfs.map(w => <option key={w.id} value={w.id}>{w.label}</option>)}
        </select>
      </nav>
      <nav className="sd-views sd-panes" aria-label="Disposition">
        <button className={split.mode === 'canvas' ? 'on' : ''} onClick={() => onPane('canvas')}
          title="Schéma seul (masque le panneau de détail)">Schéma seul</button>
        <button className={split.mode === 'text' ? 'on' : ''} onClick={() => onPane('text')}
          title="Texte seul (masque le schéma)">Texte seul</button>
        <button onClick={onResetSplit} title="Revenir au partage 50 / 50">50/50</button>
      </nav>
      <div className="sd-search">
        <input placeholder="Rechercher (CS04.2, brq C05, alerte…)" value={q} onChange={(e: ChangeEvent<HTMLInputElement>) => setQ(e.target.value)} />
        {hits.length > 0 && (
          <ul className="sd-hits">
            {hits.map(h => <li key={h.id}><a onClick={() => { setQ(''); nav({ select: h.id }); }}><b>{h.type}</b> {h.id} — {h.label}</a></li>)}
          </ul>
        )}
      </div>
    </header>
  );
}
