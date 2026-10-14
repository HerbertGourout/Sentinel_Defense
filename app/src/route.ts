/**
 * Adresse de l'explorateur : **où l'on est** et **ce qui est désigné**.
 *
 * Couche pure — ni React, ni DOM, ni horloge, ni graphe chargé : l'index est reçu en paramètre. C'est
 * ce qui rend le module testable sans navigateur, comme `split.ts` et `prefs.ts` (test/ui.test.ts).
 *
 * Navigation par **fragment** (`#/…`) et non par `history.pushState` : le serveur ne voit jamais le
 * fragment, donc `GET /` suffit toujours et le dossier construit reste servable tel quel par n'importe
 * quel serveur statique, sans règle de réécriture. Le HTML construit référence `/assets/…` et
 * `/fonts/…` en chemins absolus : avec `pushState`, une adresse à deux segments casserait à la fois les
 * routes et les ressources. Bénéfice direct : un lien `#/…` navigue sans le moindre `onClick`, donc
 * Ctrl+clic, clic du milieu et « ouvrir dans un nouvel onglet » fonctionnent parce qu'on ne s'interpose pas.
 *
 * Frontière avec `prefs.ts`, à tenir : `prefs.ts` porte la **façon de regarder** (thème, partage de
 * l'espace, vitesse), persistée dans le navigateur, sans aucune donnée du corpus. `route.ts` porte **ce
 * qu'on regarde**, dans l'adresse, avec des identifiants du corpus — et n'est jamais persisté. Aucune
 * route dans `localStorage`, aucune préférence dans l'URL.
 *
 *   #/                        accueil
 *   #/carte                   carte des capacités
 *   #/garanties               garanties transverses
 *   #/registre                registre des points d'architecture
 *   #/phase0                  Phase 0 : composantes, livrables, jalons
 *   #/capacite/CS01           focus d'une capacité
 *   #/capacite/CS01/CS01.3    focus, sous-capacité dépliée
 *   #/parcours/CS01           parcours d'une capacité : ses logigrammes et ce qui passe de l'un à l'autre
 *   #/comparer/CS01/CS02      comparaison de deux capacités
 *   #/flux/orientation        flux d'un workflow
 *   …?n=<identifiant>         nœud désigné ; absent = le sujet propre de la vue
 */
import type { GraphIndex } from './graph/types';

export type ViewState =
  | { view: 'home' }
  | { view: 'map' }
  | { view: 'registre' }
  | { view: 'garanties' }
  | { view: 'phase0' }
  | { view: 'focus'; cs: string; sub?: string }
  | { view: 'parcours'; cs: string }
  | { view: 'compare'; a: string; b: string }
  | { view: 'workflow'; wf: string };

export type NavPatch = Partial<{ view: ViewState['view']; cs: string; cs2: string; sub: string; wf: string; select: string }>;

/** Ce que l'adresse décrit entièrement : la vue, et le nœud désigné. */
export interface Route { state: ViewState; sel: string }

export const HOME: Route = { state: { view: 'home' }, sel: '' };

/**
 * Jeu de caractères des identifiants du corpus. Les nœuds du corpus n'emploient que `:`, `.` et `_` en plus
 * de l'alphanumérique — tous licites dans un fragment, donc aucun encodage n'est nécessaire et l'adresse
 * reste lisible dans un document. Un test le vérifie sur le graphe réel.
 */
export const ID_SAFE = /^[A-Za-z0-9:._]+$/;

/** Sujet propre d'une vue : ce qu'elle désigne d'elle-même, et que l'adresse n'a donc pas à répéter. */
export function subjectOf(state: ViewState): string {
  if (state.view === 'focus') return state.sub ?? state.cs;
  if (state.view === 'parcours') return state.cs;
  if (state.view === 'workflow') return state.wf;
  return '';
}

/** Adresse de la vue seule — sert à comparer deux routes « à vue égale ». */
export function viewHash(state: ViewState): string {
  switch (state.view) {
    case 'home': return '#/';
    case 'map': return '#/carte';
    case 'garanties': return '#/garanties';
    case 'registre': return '#/registre';
    case 'phase0': return '#/phase0';
    case 'focus': return state.sub ? `#/capacite/${state.cs}/${state.sub}` : `#/capacite/${state.cs}`;
    case 'parcours': return `#/parcours/${state.cs}`;
    case 'compare': return `#/comparer/${state.a}/${state.b}`;
    case 'workflow': return `#/flux/${state.wf.startsWith('wf:') ? state.wf.slice(3) : state.wf}`;
  }
}

/** Adresse canonique, « # » compris. Un `?n=` vide signifie « rien n'est désigné » et doit être écrit. */
export function toHash(route: Route): string {
  const base = viewHash(route.state);
  return route.sel === subjectOf(route.state) ? base : `${base}?n=${route.sel}`;
}

/** Décodage tolérant : un « % » isolé lève `URIError`, comme un stockage corrompu dans `loadPrefs`. */
const decode = (s: string): string | null => {
  try { return decodeURIComponent(s); } catch { return null; }
};

function stateFromParts(p: string[]): ViewState | null {
  if (p.length === 0) return { view: 'home' };
  const [verbe, a, b] = p;
  if (p.length === 1) {
    if (verbe === 'carte') return { view: 'map' };
    if (verbe === 'garanties') return { view: 'garanties' };
    if (verbe === 'registre') return { view: 'registre' };
    if (verbe === 'phase0') return { view: 'phase0' };
    return null;
  }
  if (verbe === 'capacite' && p.length === 2 && ID_SAFE.test(a)) return { view: 'focus', cs: a };
  if (verbe === 'capacite' && p.length === 3 && ID_SAFE.test(a) && ID_SAFE.test(b)) return { view: 'focus', cs: a, sub: b };
  if (verbe === 'parcours' && p.length === 2 && ID_SAFE.test(a)) return { view: 'parcours', cs: a };
  if (verbe === 'comparer' && p.length === 3 && ID_SAFE.test(a) && ID_SAFE.test(b)) return { view: 'compare', a, b };
  if (verbe === 'flux' && p.length === 2 && ID_SAFE.test(a)) return { view: 'workflow', wf: `wf:${a}` };
  return null;
}

/**
 * Lecture **syntaxique** d'une adresse : ne consulte pas le graphe et ne lève jamais.
 *
 * Une forme non reconnue retombe sur l'accueil — un « où » illisible ne mène nulle part. Un `?n=`
 * illisible est en revanche **abandonné seul** : une sélection défectueuse ne doit pas coûter la page.
 */
export function fromHash(hash: string): Route {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  const coupe = raw.indexOf('?');
  const chemin = coupe >= 0 ? raw.slice(0, coupe) : raw;
  const requete = coupe >= 0 ? raw.slice(coupe + 1) : '';

  const parts: string[] = [];
  for (const s of chemin.split('/').filter(x => x.length > 0)) {
    const d = decode(s);
    if (d === null) return HOME;
    parts.push(d);
  }
  const state = stateFromParts(parts);
  if (!state) return HOME;

  let sel = subjectOf(state);
  if (requete.startsWith('n=')) {
    const d = decode(requete.slice(2));
    if (d !== null && (d === '' || ID_SAFE.test(d))) sel = d;
  }
  return { state, sel };
}

/**
 * Lecture **sémantique** : confronte l'adresse au graphe.
 *
 * Règle unique — un « où » inutilisable retombe sur l'accueil, un « quoi » inutilisable est abandonné.
 * Le contrôle de la capacité n'est pas cosmétique : `focusLayout` déréférence le nœud sans vérifier,
 * donc un `#/capacite/CS42` collé produirait un écran blanc.
 */
export function resolveRoute(ix: GraphIndex, route: Route): Route {
  let state = route.state;
  if (state.view === 'focus') {
    const cs = ix.byId.get(state.cs);
    if (!cs || cs.type !== 'Capability') return HOME;
    if (state.sub !== undefined) {
      const sub = ix.byId.get(state.sub);
      const bonne = !!sub && sub.type === 'SubCapability' && sub.capability === state.cs;
      if (!bonne) state = { view: 'focus', cs: state.cs };
    }
  } else if (state.view === 'parcours') {
    if (ix.byId.get(state.cs)?.type !== 'Capability') return HOME;
  } else if (state.view === 'compare') {
    const isCap = (id: string) => ix.byId.get(id)?.type === 'Capability';
    if (!isCap(state.a) || !isCap(state.b) || state.a === state.b) return HOME;
  } else if (state.view === 'workflow') {
    const wf = ix.byId.get(state.wf);
    if (!wf || wf.type !== 'Workflow') return HOME;
  }
  const sel = route.sel === '' || ix.byId.has(route.sel) ? route.sel : subjectOf(state);
  return { state, sel };
}

/**
 * Conservation d'identité — un invariant, pas une optimisation.
 *
 * `state` sert de dépendance à la mise en page, aux chapitres et, indirectement, à la révélation
 * progressive. Si l'objet changeait à chaque clic, la mise en page serait recalculée et **l'entrée en
 * scène rejouerait à chaque sélection**. On rend donc l'objet précédent dès que l'adresse ne change pas,
 * et l'objet de vue précédent dès que la vue ne change pas.
 */
function settle(prev: Route | undefined, next: Route): Route {
  if (!prev) return next;
  if (toHash(prev) === toHash(next)) return prev;
  return viewHash(prev.state) === viewHash(next.state) ? { state: prev.state, sel: next.sel } : next;
}

/** Point d'entrée de App : lecture syntaxique, puis sémantique, puis conservation d'identité. */
export function routeFromHash(ix: GraphIndex, hash: string, prev?: Route): Route {
  return settle(prev, resolveRoute(ix, fromHash(hash)));
}

/** Vue naturelle d'un nœud désigné hors de la scène (recherche, inspecteur). */
export function viewFor(ix: GraphIndex, id: string, current: ViewState): ViewState {
  const n = ix.byId.get(id);
  if (!n) return current;
  switch (n.type) {
    case 'Capability': return current.view === 'map' ? current : { view: 'focus', cs: n.id };
    case 'SubCapability': return { view: 'focus', cs: n.capability, sub: n.id };
    case 'Workflow': return { view: 'workflow', wf: n.id };
    // dans un parcours, une étape de la capacité s'y désigne sur place
    case 'Step': return current.view === 'parcours' && n.capability === current.cs ? current : { view: 'workflow', wf: `wf:${n.workflow}` };
    case 'Service': return current.view === 'focus' ? current : { view: 'workflow', wf: `wf:${n.workflow}` };
    // ces types vivent dans un flux : on y emmène le lecteur plutôt que de le laisser sans contexte
    case 'Indicator': case 'Phase': return { view: 'workflow', wf: `wf:${n.workflow}` };
    // un point s'ouvre dans le registre, sauf depuis la Phase 0 où il se lit à côté de ce qui l'instruit
    case 'ArchitecturePoint': return current.view === 'phase0' ? current : { view: 'registre' };
    case 'Programme': case 'Workstream': case 'Deliverable': case 'Gate': return { view: 'phase0' };
    default: return current.view === 'home' ? { view: 'map' } : current;
  }
}

/**
 * « Aller à » — ce que produit un lien ou une commande. Corps de l'ancien `nav`, rendu pur.
 *
 * Comportement repris à l'identique, y compris celui-ci : `{ view: 'focus', cs }` sans `sub` **replie**
 * la sous-capacité ouverte. L'adresse le rend simplement visible, elle ne l'introduit pas.
 */
export function applyPatch(ix: GraphIndex, route: Route, patch: NavPatch): Route {
  let state = route.state;
  if (patch.view === 'home') state = { view: 'home' };
  else if (patch.view === 'map') state = { view: 'map' };
  else if (patch.view === 'registre') state = { view: 'registre' };
  else if (patch.view === 'garanties') state = { view: 'garanties' };
  else if (patch.view === 'phase0') state = { view: 'phase0' };
  else if (patch.view === 'focus' && patch.cs) state = { view: 'focus', cs: patch.cs, sub: patch.sub };
  else if (patch.view === 'parcours' && patch.cs) state = { view: 'parcours', cs: patch.cs };
  else if (patch.view === 'compare' && patch.cs && patch.cs2) state = { view: 'compare', a: patch.cs, b: patch.cs2 };
  else if (patch.view === 'workflow' && patch.wf) state = { view: 'workflow', wf: patch.wf };
  else if (patch.select !== undefined && !patch.view) state = viewFor(ix, patch.select, route.state);

  let sel = route.sel;
  if (patch.select !== undefined) sel = patch.select;
  else if (patch.view === 'focus' && patch.cs) sel = patch.sub ?? patch.cs;
  else if (patch.view === 'workflow' && patch.wf) sel = patch.wf;
  else if (patch.view === 'parcours' && patch.cs) sel = patch.cs;
  else if (patch.view === 'map' || patch.view === 'home' || patch.view === 'registre' || patch.view === 'garanties' || patch.view === 'phase0' || patch.view === 'compare') sel = '';

  return settle(route, resolveRoute(ix, { state, sel }));
}

/** « Désigner sur la scène » — un clic sur un nœud du canevas ne change pas de vue. Corps de `onSelect`. */
export function selectIn(ix: GraphIndex, route: Route, idNoeud: string): Route {
  // un portail de sortie du parcours peut porter l'identifiant de son étape suffixé (layout.ts) : on sélectionne l'étape
  const base = idNoeud.replace(/:sortie$/, '');
  const id = !ix.byId.has(idNoeud) && ix.byId.has(base) ? base : idNoeud;
  const n = ix.byId.get(id);
  // dans le focus, cliquer une sous-capacité déplie ses services
  const state: ViewState = n?.type === 'SubCapability' && route.state.view === 'focus'
    ? { view: 'focus', cs: route.state.cs, sub: id }
    : route.state;
  return settle(route, resolveRoute(ix, { state, sel: id }));
}

/** Un clic modifié appartient au navigateur : nouvel onglet, nouvelle fenêtre, enregistrement. */
export function opensElsewhere(
  e: { button?: number; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean },
): boolean {
  return e.button === 1 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey;
}

/** Une désélection n'est pas une navigation : elle remplace l'entrée d'historique au lieu d'en créer une. */
export function isDeselection(prev: Route, next: Route): boolean {
  return viewHash(prev.state) === viewHash(next.state) && next.sel === '' && prev.sel !== '';
}
