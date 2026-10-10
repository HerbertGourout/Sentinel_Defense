import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { AppHeader } from './components/AppHeader';
import { CommandRail } from './components/CommandRail';
import { FlowCanvas } from './components/FlowCanvas';
import { DetailPanel } from './components/DetailPanel';
import { PhaseRail } from './components/PhaseRail';
import { PresentationBar } from './components/PresentationBar';
import { SplitPane } from './components/SplitPane';
import { HomeScreen } from './components/HomeScreen';
import { CompareView } from './components/CompareView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GRAPH } from './graph/load';
import { capabilityMapLayout, focusLayout, guaranteesLayout, parcoursLayout, phase0Layout, registryLayout, workflowLayout } from './graph/layout';
import type { Layout } from './graph/layout';
import { activePhase, atLeast, chapterBounds, gateCards, LEGEND_HEADROOM, phaseCards } from './graph/phases';
import { isolatePath, pathLabel, stepNeighbourhood } from './graph/paths';
import { orient, type ViewOptions } from './graph/viewOptions';
import { loadPrefs, savePrefs, type PlaybackPrefs, type Prefs } from './prefs';
import { DEFAULT_SPLIT, togglePane, type SplitState } from './split';
import { usePlayback } from './usePlayback';
import { revealedLabels } from './graph/reveal';
import {
  applyPatch, isDeselection, routeFromHash, selectIn, toHash, viewHash,
  type NavPatch, type Route,
} from './route';

// `ViewState` et `NavPatch` vivent désormais dans route.ts, avec la logique de navigation devenue
// pure et testable. On les ré-exporte : les composants continuent de les importer depuis '../App'.
export type { ViewState, NavPatch } from './route';

/**
 * Naviguer, et savoir où mène chaque navigation.
 *
 * `href` et `at` sont calculés par la **même** fonction que l'effet du clic (`applyPatch`) : il devient
 * impossible qu'un lien pointe ailleurs que là où il conduit. C'est ce qui permet de convertir les
 * commandes en vrais liens sans faire redescendre la route en propriété dans cinq composants.
 */
export interface Nav {
  (patch: NavPatch): void;
  /** adresse de cette navigation, pour en faire un lien ouvrable dans un onglet */
  href: (patch: NavPatch) => string;
  /** vrai si cette navigation mène à la vue déjà affichée, pour `aria-current` */
  at: (patch: NavPatch) => boolean;
}

export default function App() {
  // L'adresse porte la navigation : le bouton Précédent du navigateur rejoue le parcours, et chaque vue
  // s'ouvre dans un onglet. L'initialiseur lit le fragment **avant le premier rendu**, de sorte qu'une
  // adresse collée ouvre directement la bonne vue, sans passer par l'accueil.
  const [route, setRoute] = useState<Route>(() => routeFromHash(GRAPH, window.location.hash));
  const state = route.state;
  const selected = route.sel;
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

  const aller = useCallback((patch: NavPatch) => setRoute(prev => applyPatch(GRAPH, prev, patch)), []);
  const nav = useMemo<Nav>(() => Object.assign(aller, {
    href: (patch: NavPatch) => toHash(applyPatch(GRAPH, route, patch)),
    at: (patch: NavPatch) => viewHash(applyPatch(GRAPH, route, patch).state) === viewHash(route.state),
  }), [aller, route]);

  // désigner sur la scène : un clic sur un nœud ne change pas de vue, sauf une sous-capacité en focus
  const onSelect = useCallback((id: string) => setRoute(prev => selectIn(GRAPH, prev, id)), []);

  // Lecture de l'adresse : Précédent, Suivant, et toute modification manuelle de la barre d'adresse.
  useEffect(() => {
    const onHash = () => setRoute(prev => routeFromHash(GRAPH, window.location.hash, prev));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  /**
   * Écriture de l'adresse. Deux verrous empêchent la boucle : on n'écrit pas si l'adresse porte déjà la
   * route, et `routeFromHash` rend l'objet précédent lui-même quand l'adresse décrit la même route —
   * React abandonne alors le rendu.
   *
   * Tout empile une entrée d'historique, sauf la normalisation initiale et une désélection pure : un
   * clic sur le fond de la scène ne doit pas saturer le bouton Précédent.
   */
  const ecrite = useRef(route);
  useEffect(() => {
    const h = toHash(route);
    const avant = ecrite.current;
    ecrite.current = route;
    if (window.location.hash === h) return;
    if (avant === route || isDeselection(avant, route)) {
      try { window.history.replaceState(null, '', h); return; } catch { /* file:// : on empile */ }
    }
    window.location.hash = h;
  }, [route]);

  /**
   * Le titre de l'onglet suit la vue.
   *
   * Sans cela, dix onglets ouverts depuis les liens porteraient tous « SENTINEL DEFENSE — Blueprint »
   * et seraient indiscernables. Le libellé vient du corpus, jamais d'une reformulation.
   */
  useEffect(() => {
    const nomme = (id: string) => GRAPH.byId.get(id)?.label ?? '';
    const court = state.view === 'home' ? "Blueprint d'architecture de capacités"
      : state.view === 'map' ? 'Carte des capacités'
      : state.view === 'garanties' ? 'Garanties transverses'
      : state.view === 'registre' ? "Registre des points d'architecture"
      : state.view === 'phase0' ? 'Phase 0 : préfiguration et expérimentation'
      : state.view === 'compare' ? `Comparer ${state.a} et ${state.b}`
      : state.view === 'focus' ? `${state.sub ?? state.cs} ${nomme(state.sub ?? state.cs)}`.trim()
      : state.view === 'parcours' ? `Parcours de ${state.cs}`
      : nomme(state.wf);
    document.title = court ? `${court} - SENTINEL DEFENSE` : 'SENTINEL DEFENSE';
  }, [state]);

  // la mise en page est calculée dans son sens naturel, puis réorientée si l'utilisateur l'a demandé
  const base = useMemo<Layout>(() => {
    if (state.view === 'focus') return focusLayout(GRAPH, state.cs, state.sub);
    if (state.view === 'workflow') return workflowLayout(GRAPH, state.wf);
    if (state.view === 'parcours') return parcoursLayout(GRAPH, state.cs);
    if (state.view === 'registre') return registryLayout(GRAPH);
    if (state.view === 'garanties') return guaranteesLayout(GRAPH);
    if (state.view === 'phase0') return phase0Layout(GRAPH);
    return capabilityMapLayout(GRAPH); // carte, et socle inutilisé sur l'accueil
  }, [state]);
  // un calendrier se lit de gauche à droite : réorienté, deux mois tomberaient l'un sur l'autre
  const layout = useMemo<Layout>(
    () => (options.direction && state.view !== 'phase0' ? orient(base, options.direction) : base),
    [base, options.direction, state.view],
  );
  const playback = usePlayback(layout, prefs.playback, setPlaybackPrefs);

  // chapitres de lecture : les phases d'un flux, les jalons de la Phase 0
  const phases = useMemo(
    () => (state.view === 'workflow' ? phaseCards(GRAPH, state.wf) : state.view === 'phase0' ? gateCards(GRAPH) : []),
    [state],
  );
  // Phase 0 : la lecture avance jalon par jalon, et le jalon courant est celui du pas de lecture —
  // pas celui de la sélection, sinon cliquer un livrable d'un jalon passé déplacerait le cadrage
  const parJalon = state.view === 'phase0' && !prefs.playback.showAll;
  const phaseId = parJalon ? phases[playback.index]?.id ?? '' : activePhase(phases, selected, playback.revealed.nodes);

  // une adresse qui désigne un objet de la Phase 0 ouvre la lecture sur son jalon
  const { goTo } = playback;
  useEffect(() => {
    if (state.view !== 'phase0' || !selected) return;
    const i = phases.findIndex(c => c.steps.includes(selected));
    if (i > 0) goTo(i);
    // uniquement à l'arrivée sur la vue (`phases` ne change qu'avec elle) : ensuite, c'est la lecture qui mène
  }, [phases]);

  // cliquer un chapitre : dans un flux, désigner sa première étape ; dans la Phase 0, y amener aussi la lecture
  const onChapter = useCallback((id: string) => {
    onSelect(id);
    if (state.view === 'phase0') goTo(phases.findIndex(c => c.steps.includes(id)));
  }, [onSelect, state.view, goTo, phases]);

  /**
   * En présentation, la scène suit la lecture chapitre par chapitre.
   *
   * Un flux de vingt étapes ajusté d'un bloc à un écran de salle tombe à quatre pixels de texte
   * (mesuré). Cadrée sur le chapitre courant, chaque étape redevient lisible, et la vue avance comme
   * le récit. Hors présentation, ou tant que « Tout » est coché, on ne touche pas au cadrage : le
   * lecteur garde la vue d'ensemble et son zoom.
   */
  const focusBox = useMemo(() => {
    // la Phase 0 se lit cadrée jalon par jalon, en présentation comme à l'écran
    if ((!presenting && state.view !== 'phase0') || prefs.playback.showAll) return undefined;
    const card = phases.find(c => c.id === phaseId);
    // la réserve laisse la légende au-dessus du chapitre plutôt que par-dessus ses premières étapes
    const b = card ? chapterBounds(layout.nodes, card, LEGEND_HEADROOM) : undefined;
    // un jalon d'un seul mois serait cadré au zoom maximal : on le garde à l'échelle des autres
    return b && state.view === 'phase0' ? atLeast(b, 760, 520) : b;
  }, [presenting, state.view, prefs.playback.showAll, phases, phaseId, layout]);

  // chemin isolé : amont et aval de l'étape, calculés sur les arêtes du graphe
  useEffect(() => { setIsolated(''); setHovered(''); }, [viewHash(state)]);
  const path = useMemo(() => (isolated ? isolatePath(GRAPH, isolated) : undefined), [isolated]);
  // l'isolement l'emporte sur le survol : on n'empile pas deux atténuations
  const hoverPath = useMemo(() => {
    if (isolated || !hovered) return undefined;
    const p = stepNeighbourhood(GRAPH, hovered);
    // un voisinage réduit à l'étape seule n'apprend rien : on n'atténue pas le reste pour rien
    return p.upstream + p.downstream > 0 ? p : undefined;
  }, [isolated, hovered]);

  const title = state.view === 'focus' ? `${state.cs} : entrée, sous-capacités, logigrammes et services habilitants ; effet souverain produit`
    : state.view === 'workflow' ? `${GRAPH.byId.get(state.wf)?.label ?? ''} : flux étape par étape (décisions, branches, boucles)`
    : state.view === 'parcours' ? `Parcours de ${state.cs} : ses logigrammes, ce qui passe de l'un à l'autre, ce qui entre et ce qui sort`
    : state.view === 'registre' ? "Registre des points d'architecture : ce que le corpus ne tranche pas, par nature"
    : state.view === 'garanties' ? 'Garanties transverses : les sept garanties du cadrage, capacité par capacité'
    : state.view === 'phase0' ? 'Phase 0 : composantes, jalons et livrables, mois par mois'
    : state.view === 'compare' ? `Comparaison de ${state.a} et ${state.b}`
    : 'Carte des capacités : dix capacités et les flux qui les relient';
  const viewKey = (state.view === 'focus' ? `focus:${state.cs}` : state.view === 'parcours' ? `parcours:${state.cs}` : state.view === 'workflow' ? `wf:${state.wf}` : state.view)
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
    // Phase 0 : un pas fait apparaître tout un jalon — le chapitre suffit, la liste serait illisible
    const labels = state.view === 'phase0' ? [] : revealedLabels(layout, playback.steps, playback.index);
    const chapitre = phases.find(c => c.id === phaseId);
    if (!labels.length && !chapitre) return null;
    return { chapitre: chapitre ? `${chapitre.rank} · ${chapitre.title}`.replace(/^ · /, '') : '', labels };
  }, [presenting, prefs.playback.showAll, layout, playback.steps, playback.index, phases, phaseId, state.view]);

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
          Chemin isolé : {pathLabel(GRAPH, path)}
          <button type="button" onClick={() => setIsolated('')}>Afficher tout le flux</button>
        </div>
      )}
      <div className="sd-stage">
        <FlowCanvas layout={layout} selectedId={selected} onSelect={onSelect} viewKey={viewKey}
          options={options} revealed={playback.revealed} path={path}
          hoverPath={hoverPath} onHover={setHovered} bare={presenting} focus={focusBox} />
      </div>
      <PhaseRail cards={phases} activeId={phaseId} onSelect={onChapter} />
    </div>
  );

  return (
    <ReactFlowProvider>
      <div className={`sd-app${presenting ? ' presenting' : ''}`}>
        {/*
          Lien d'évitement. React Flow rend chaque nœud focalisable : sur un flux, cinquante-trois
          arrêts séparent la barre de commandes de l'inspecteur, et la liste des liens typés — le
          principal moyen de parcourir le corpus — était hors de portée pour qui navigue au clavier.
          C'est un bouton et non un lien : il ne mène nulle part, il déplace le focus. Une ancre
          `href="#…"` serait de toute façon lue comme une adresse de vue et ramènerait à l'accueil.
        */}
        {!presenting && state.view !== 'home' && (
          <button type="button" className="sd-skip"
            onClick={() => document.getElementById('sd-inspecteur')?.focus()}>
            Aller au panneau de détail
          </button>
        )}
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
        {/*
          L'erreur est cantonnée à la scène : l'en-tête et la barre de commandes survivent, donc on
          change de vue et on reprend. L'adresse sert de clé de reprise — naviguer ailleurs efface
          l'erreur de lui-même.
        */}
        <div className="sd-main">
          <ErrorBoundary scope="la scène" resetKey={toHash(route)}>
            {state.view === 'home' ? <HomeScreen nav={nav} />
              : state.view === 'compare' ? <CompareView nav={nav} a={state.a} b={state.b} />
              : presenting ? stage : (
              <SplitPane
                state={prefs.split}
                onChange={setSplit}
                onReset={resetSplit}
                labels={{ first: 'le schéma', second: 'le panneau de détail' }}
                first={stage}
                second={
                  <aside className="sd-side" id="sd-inspecteur" tabIndex={-1}>
                    <DetailPanel id={selected} nav={nav} view={state.view} isolated={isolated} onIsolate={setIsolated} />
                  </aside>
                }
              />
            )}
          </ErrorBoundary>
        </div>
        {presenting && (
          <PresentationBar playback={playback} prefs={prefs.playback} onPrefs={setPlaybackPrefs}
            title={title} nav={nav} onExit={() => setPresenting(false)} />
        )}
      </div>
    </ReactFlowProvider>
  );
}
