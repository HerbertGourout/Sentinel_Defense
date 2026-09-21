import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlowCanvas } from './components/FlowCanvas';
import { DetailPanel } from './components/DetailPanel';
import { Toolbar } from './components/Toolbar';
import { SplitPane } from './components/SplitPane';
import { GRAPH } from './graph/load';
import { capabilityMapLayout, focusLayout, workflowLayout } from './graph/layout';
import type { Layout } from './graph/layout';
import { orient, type ViewOptions } from './graph/viewOptions';
import { loadPrefs, savePrefs, type PlaybackPrefs, type Prefs } from './prefs';
import { DEFAULT_SPLIT, togglePane, type SplitState } from './split';
import { usePlayback } from './usePlayback';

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
  // préférences d'affichage (partage de l'espace, sens de lecture, thème, rythme) : relues au démarrage,
  // réécrites à chaque changement. Elles ne portent aucune donnée du corpus.
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs);
  const options = prefs.view;

  useEffect(() => { savePrefs(prefs); }, [prefs]);
  useEffect(() => { document.documentElement.dataset.theme = options.theme; }, [options.theme]);

  const setOption = useCallback((patch: Partial<ViewOptions>) => setPrefs(p => ({ ...p, view: { ...p.view, ...patch } })), []);
  const setPlaybackPrefs = useCallback((patch: Partial<PlaybackPrefs>) => setPrefs(p => ({ ...p, playback: { ...p.playback, ...patch } })), []);
  const setSplit = useCallback((split: SplitState) => setPrefs(p => ({ ...p, split })), []);
  const resetSplit = useCallback(() => setPrefs(p => ({ ...p, split: DEFAULT_SPLIT })), []);
  const onPane = useCallback((pane: 'canvas' | 'text') => setPrefs(p => ({ ...p, split: togglePane(p.split, pane) })), []);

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
  const playback = usePlayback(layout, prefs.playback);

  const title = state.view === 'map' ? 'Carte des capacités — dix capacités, flux entre capacités'
    : state.view === 'focus' ? `${state.cs} — sous-capacités, workflows et services habilitants de la sous-capacité sélectionnée`
    : `${GRAPH.byId.get(state.wf)?.label ?? ''} — flux étape par étape (décisions, branches, boucles)`;
  const viewKey = (state.view === 'map' ? 'map' : state.view === 'focus' ? `focus:${state.cs}` : `wf:${state.wf}`) + `:${layout.direction}`;

  return (
    <div className="sd-app">
      <Toolbar state={state} nav={nav} split={prefs.split} onPane={onPane} onResetSplit={resetSplit} />
      <div className="sd-main">
        <SplitPane
          state={prefs.split}
          onChange={setSplit}
          onReset={resetSplit}
          labels={{ first: 'le schéma', second: 'le panneau de détail' }}
          first={(
            <div className="sd-canvas">
              <div className="sd-title">{title}</div>
              <FlowCanvas layout={layout} selectedId={selected} onSelect={onSelect} viewKey={viewKey}
                title={title} options={options} onOptionsChange={setOption}
                revealed={playback.revealed} playback={playback}
                playbackPrefs={prefs.playback} onPlaybackPrefs={setPlaybackPrefs} />
            </div>
          )}
          second={<aside className="sd-side"><DetailPanel id={selected} nav={nav} /></aside>}
        />
      </div>
    </div>
  );
}
