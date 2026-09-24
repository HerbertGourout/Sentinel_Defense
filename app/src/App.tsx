import { useCallback, useEffect, useMemo, useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { AppHeader } from './components/AppHeader';
import { CommandRail } from './components/CommandRail';
import { FlowCanvas } from './components/FlowCanvas';
import { DetailPanel } from './components/DetailPanel';
import { PhaseRail } from './components/PhaseRail';
import { PresentationBar } from './components/PresentationBar';
import { SplitPane } from './components/SplitPane';
import { HomeScreen } from './components/HomeScreen';
import { GRAPH } from './graph/load';
import { capabilityMapLayout, focusLayout, guaranteesLayout, registryLayout, workflowLayout } from './graph/layout';
import type { Layout } from './graph/layout';
import { activePhase, chapterBounds, phaseCards } from './graph/phases';
import { isolatePath, pathLabel, stepNeighbourhood } from './graph/paths';
import { orient, type ViewOptions } from './graph/viewOptions';
import { loadPrefs, savePrefs, type PlaybackPrefs, type Prefs } from './prefs';
import { DEFAULT_SPLIT, togglePane, type SplitState } from './split';
import { usePlayback } from './usePlayback';
import { revealedLabels } from './graph/reveal';

export type ViewState =
  | { view: 'home' }
  | { view: 'map' }
  | { view: 'registre' }
  | { view: 'garanties' }
  | { view: 'focus'; cs: string; sub?: string }
  | { view: 'workflow'; wf: string };

export type NavPatch = Partial<{ view: ViewState['view']; cs: string; sub: string; wf: string; select: string }>;
export type Nav = (patch: NavPatch) => void;

/**
 * Vue « naturelle » d'un nœud quand il est sélectionné depuis le panneau ou la recherche.
 *
 * Le cas par défaut ne peut pas rester sur l'accueil : celui-ci n'a pas d'inspecteur, et une recherche
 * portant sur un indicateur, une garantie ou un point d'architecture n'aurait alors aucun effet visible.
 */
function viewFor(id: string, current: ViewState): ViewState {
  const n = GRAPH.byId.get(id);
  if (!n) return current;
  switch (n.type) {
    case 'Capability': return current.view === 'map' ? current : { view: 'focus', cs: n.id };
    case 'SubCapability': return { view: 'focus', cs: n.capability, sub: n.id };
    case 'Workflow': return { view: 'workflow', wf: n.id };
    case 'Step': return { view: 'workflow', wf: `wf:${n.workflow}` };
    case 'Service': return current.view === 'focus' ? current : { view: 'workflow', wf: `wf:${n.workflow}` };
    // ces types vivent dans un flux : on y emmène le lecteur plutôt que de le laisser sans contexte
    case 'Indicator': case 'Phase': return { view: 'workflow', wf: `wf:${n.workflow}` };
    case 'ArchitecturePoint': return { view: 'registre' };
    default: return current.view === 'home' ? { view: 'map' } : current;
  }
}

export default function App() {
  const [state, setState] = useState<ViewState>({ view: 'home' });
  const [selected, setSelected] = useState<string>('');
  const [presenting, setPresenting] = useState(false);
  // étape dont le chemin est isolé ; remis à zéro dès qu'on change de vue
  const [isolated, setIsolated] = useState('');
  // étape survolée : son amont et son aval s'éclairent, le reste s'atténue légèrement
  const [hovered, setHovered] = useState('');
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
      if (patch.view === 'home') return { view: 'home' };
      if (patch.view === 'map') return { view: 'map' };
      if (patch.view === 'registre') return { view: 'registre' };
      if (patch.view === 'garanties') return { view: 'garanties' };
      if (patch.view === 'focus' && patch.cs) return { view: 'focus', cs: patch.cs, sub: patch.sub };
      if (patch.view === 'workflow' && patch.wf) return { view: 'workflow', wf: patch.wf };
      if (patch.select !== undefined && !patch.view) return viewFor(patch.select, prev);
      return prev;
    });
    if (patch.select !== undefined) setSelected(patch.select);
    else if (patch.view === 'focus' && patch.cs) setSelected(patch.sub ?? patch.cs);
    else if (patch.view === 'workflow' && patch.wf) setSelected(patch.wf);
    else if (patch.view === 'map' || patch.view === 'home' || patch.view === 'registre' || patch.view === 'garanties') setSelected('');
  }, []);

  // dans le focus, cliquer une sous-capacité déplie ses services
  const onSelect = useCallback((id: string) => {
    const n = GRAPH.byId.get(id);
    if (n?.type === 'SubCapability' && state.view === 'focus') setState({ view: 'focus', cs: state.cs, sub: id });
    setSelected(id);
  }, [state]);

  // la mise en page est calculée dans son sens naturel, puis réorientée si l'utilisateur l'a demandé
  const base = useMemo<Layout>(() => {
    if (state.view === 'focus') return focusLayout(GRAPH, state.cs, state.sub);
    if (state.view === 'workflow') return workflowLayout(GRAPH, state.wf);
    if (state.view === 'registre') return registryLayout(GRAPH);
    if (state.view === 'garanties') return guaranteesLayout(GRAPH);
    return capabilityMapLayout(GRAPH); // carte, et socle inutilisé sur l'accueil
  }, [state]);
  const layout = useMemo<Layout>(() => (options.direction ? orient(base, options.direction) : base), [base, options.direction]);
  const playback = usePlayback(layout, prefs.playback, setPlaybackPrefs);

  // chapitres de lecture : seules les vues de flux en portent
  const phases = useMemo(() => (state.view === 'workflow' ? phaseCards(GRAPH, state.wf) : []), [state]);
  const phaseId = activePhase(phases, selected, playback.revealed.nodes);

  /**
   * En présentation, la scène suit la lecture chapitre par chapitre.
   *
   * Un flux de vingt étapes ajusté d'un bloc à un écran de salle tombe à quatre pixels de texte
   * (mesuré). Cadrée sur le chapitre courant, chaque étape redevient lisible, et la vue avance comme
   * le récit. Hors présentation, ou tant que « Tout » est coché, on ne touche pas au cadrage : le
   * lecteur garde la vue d'ensemble et son zoom.
   */
  const focusBox = useMemo(() => {
    if (!presenting || prefs.playback.showAll) return undefined;
    const card = phases.find(c => c.id === phaseId);
    return card ? chapterBounds(layout.nodes, card) : undefined;
  }, [presenting, prefs.playback.showAll, phases, phaseId, layout]);

  // chemin isolé : amont et aval de l'étape, calculés sur les arêtes du graphe
  useEffect(() => { setIsolated(''); setHovered(''); }, [state]);
  const path = useMemo(() => (isolated ? isolatePath(GRAPH, isolated) : undefined), [isolated]);
  // l'isolement l'emporte sur le survol : on n'empile pas deux atténuations
  const hoverPath = useMemo(() => {
    if (isolated || !hovered) return undefined;
    const p = stepNeighbourhood(GRAPH, hovered);
    // un voisinage réduit à l'étape seule n'apprend rien : on n'atténue pas le reste pour rien
    return p.upstream + p.downstream > 0 ? p : undefined;
  }, [isolated, hovered]);

  const title = state.view === 'focus' ? `${state.cs} — de l'entrée à l'effet souverain : sous-capacités dans l'ordre de lecture et segments de workflow`
    : state.view === 'workflow' ? `${GRAPH.byId.get(state.wf)?.label ?? ''} — flux étape par étape (décisions, branches, boucles)`
    : state.view === 'registre' ? "Registre des points d'architecture — ce que le corpus ne tranche pas, par nature"
    : state.view === 'garanties' ? 'Garanties transverses — les sept garanties du cadrage, capacité par capacité'
    : 'Carte des capacités — dix capacités, flux entre capacités';
  const viewKey = (state.view === 'focus' ? `focus:${state.cs}` : state.view === 'workflow' ? `wf:${state.wf}` : state.view)
    + `:${layout.direction}:${presenting ? 'p' : 'n'}`;

  /**
   * Légende de présentation : ce que l'étape courante vient de faire apparaître, en toutes lettres.
   *
   * En salle, le schéma se lit de loin mais le commentaire manque. La légende nomme le chapitre puis
   * l'étape révélée — deux textes du corpus, rien de rédigé ici. Elle ne s'affiche qu'en présentation,
   * et seulement quand on déroule : schéma entier, elle n'aurait rien de courant à désigner.
   */
  const legende = useMemo(() => {
    if (!presenting || prefs.playback.showAll) return null;
    const labels = revealedLabels(layout, playback.steps, playback.index);
    const chapitre = phases.find(c => c.id === phaseId);
    if (!labels.length && !chapitre) return null;
    return { chapitre: chapitre ? `${chapitre.rank} · ${chapitre.title}`.replace(/^ · /, '') : '', labels };
  }, [presenting, prefs.playback.showAll, layout, playback.steps, playback.index, phases, phaseId]);

  const stage = (
    <div className="sd-canvas">
      {!presenting && <div className="sd-title">{title}</div>}
      {legende && (legende.chapitre || legende.labels.length > 0) && (
        <div className="sd-legende">
          {legende.chapitre && <span className="sd-legende-ch">{legende.chapitre}</span>}
          {legende.labels.length > 0 && <span className="sd-legende-t">{legende.labels.join(' · ')}</span>}
        </div>
      )}
      {path && (
        <div className="sd-isolated">
          Chemin isolé — {pathLabel(GRAPH, path)}
          <button type="button" onClick={() => setIsolated('')}>Afficher tout le flux</button>
        </div>
      )}
      <div className="sd-stage">
        <FlowCanvas layout={layout} selectedId={selected} onSelect={onSelect} viewKey={viewKey}
          options={options} revealed={playback.revealed} path={path}
          hoverPath={hoverPath} onHover={setHovered} bare={presenting} focus={focusBox} />
      </div>
      <PhaseRail cards={phases} activeId={phaseId} onSelect={onSelect} />
    </div>
  );

  return (
    <ReactFlowProvider>
      <div className={`sd-app${presenting ? ' presenting' : ''}`}>
        {!presenting && <AppHeader nav={nav} />}
        {!presenting && (
          <CommandRail
            state={state} nav={nav} layout={layout} title={title}
            options={options} onOptions={setOption}
            split={prefs.split} onPane={onPane} onResetSplit={resetSplit}
            playback={playback} playbackPrefs={prefs.playback} onPlaybackPrefs={setPlaybackPrefs}
            onPresent={() => setPresenting(true)}
          />
        )}
        <div className="sd-main">
          {state.view === 'home' ? <HomeScreen nav={nav} /> : presenting ? stage : (
            <SplitPane
              state={prefs.split}
              onChange={setSplit}
              onReset={resetSplit}
              labels={{ first: 'le schéma', second: 'le panneau de détail' }}
              first={stage}
              second={<aside className="sd-side"><DetailPanel id={selected} nav={nav} view={state.view} isolated={isolated} onIsolate={setIsolated} /></aside>}
            />
          )}
        </div>
        {presenting && (
          <PresentationBar playback={playback} prefs={prefs.playback} onPrefs={setPlaybackPrefs}
            title={title} nav={nav} onExit={() => setPresenting(false)} />
        )}
      </div>
    </ReactFlowProvider>
  );
}
