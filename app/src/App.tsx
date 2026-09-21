import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlowCanvas } from './components/FlowCanvas';
import { DetailPanel } from './components/DetailPanel';
import { Toolbar } from './components/Toolbar';
import { GRAPH } from './graph/load';
import { capabilityMapLayout, focusLayout, workflowLayout } from './graph/layout';
import type { Layout } from './graph/layout';
import { DEFAULT_OPTIONS, orient, type ViewOptions } from './graph/viewOptions';

export type ViewState =
  | { view: 'map' }
  | { view: 'focus'; cs: string; sub?: string }
  | { view: 'workflow'; wf: string };

export type NavPatch = Partial<{ view: ViewState['view']; cs: string; sub: string; wf: string; select: string }>;
export type Nav = (patch: NavPatch) => void;

/** Vue « naturelle » d'un nœud quand il est sélectionné depuis le panneau ou la recherche. */
function viewFor(id: string, current: ViewState): ViewState {
  const n = GRAPH.byId.get(id);
  if (!n) return current;
  switch (n.type) {
    case 'Capability': return current.view === 'map' ? current : { view: 'focus', cs: n.id };
    case 'SubCapability': return { view: 'focus', cs: n.capability, sub: n.id };
    case 'Workflow': return { view: 'workflow', wf: n.id };
    case 'Step': return { view: 'workflow', wf: `wf:${n.workflow}` };
    case 'Service': return current.view === 'focus' ? current : { view: 'workflow', wf: `wf:${n.workflow}` };
    default: return current;
  }
}

export default function App() {
  const [state, setState] = useState<ViewState>({ view: 'map' });
  const [selected, setSelected] = useState<string>('');
  const [options, setOptions] = useState<ViewOptions>(DEFAULT_OPTIONS);

  const setOption = useCallback((patch: Partial<ViewOptions>) => setOptions(o => ({ ...o, ...patch })), []);
  useEffect(() => { document.documentElement.dataset.theme = options.theme; }, [options.theme]);

  const nav = useCallback<Nav>((patch) => {
    setState(prev => {
      if (patch.view === 'map') return { view: 'map' };
      if (patch.view === 'focus' && patch.cs) return { view: 'focus', cs: patch.cs, sub: patch.sub };
      if (patch.view === 'workflow' && patch.wf) return { view: 'workflow', wf: patch.wf };
      if (patch.select !== undefined && !patch.view) return viewFor(patch.select, prev);
      return prev;
    });
    if (patch.select !== undefined) setSelected(patch.select);
    else if (patch.view === 'focus' && patch.cs) setSelected(patch.sub ?? patch.cs);
    else if (patch.view === 'workflow' && patch.wf) setSelected(patch.wf);
    else if (patch.view === 'map') setSelected('');
  }, []);

  // dans le focus, cliquer une sous-capacité déplie ses services
  const onSelect = useCallback((id: string) => {
    const n = GRAPH.byId.get(id);
    if (n?.type === 'SubCapability' && state.view === 'focus') setState({ view: 'focus', cs: state.cs, sub: id });
    setSelected(id);
  }, [state]);

  // la mise en page est calculée dans son sens naturel, puis réorientée si l'utilisateur l'a demandé
  const base = useMemo<Layout>(() => {
    if (state.view === 'map') return capabilityMapLayout(GRAPH);
    if (state.view === 'focus') return focusLayout(GRAPH, state.cs, state.sub);
    return workflowLayout(GRAPH, state.wf);
  }, [state]);
  const layout = useMemo<Layout>(() => (options.direction ? orient(base, options.direction) : base), [base, options.direction]);

  const title = state.view === 'map' ? 'Carte des capacités — dix capacités, flux entre capacités'
    : state.view === 'focus' ? `${state.cs} — sous-capacités, workflows et services habilitants de la sous-capacité sélectionnée`
    : `${GRAPH.byId.get(state.wf)?.label ?? ''} — flux étape par étape (décisions, branches, boucles)`;
  const viewKey = (state.view === 'map' ? 'map' : state.view === 'focus' ? `focus:${state.cs}` : `wf:${state.wf}`) + `:${layout.direction}`;

  return (
    <div className="sd-app">
      <Toolbar state={state} nav={nav} />
      <div className="sd-main">
        <div className="sd-canvas">
          <div className="sd-title">{title}</div>
          <FlowCanvas layout={layout} selectedId={selected} onSelect={onSelect} viewKey={viewKey}
            title={title} options={options} onOptionsChange={setOption} />
        </div>
        <aside className="sd-side"><DetailPanel id={selected} nav={nav} /></aside>
      </div>
    </div>
  );
}
