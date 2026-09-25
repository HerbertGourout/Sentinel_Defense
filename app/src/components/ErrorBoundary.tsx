/**
 * Garde-fou : une exception de rendu n'efface plus l'écran.
 *
 * Sans lui, la moindre erreur dans un composant démonte tout l'arbre React et laisse une page vide,
 * sans message ni recours — en soutenance, sans moyen de reprendre la main. Ici l'erreur est cantonnée
 * à la zone qui l'a levée : le garde-fou posé autour de la scène laisse l'en-tête et la barre de
 * commandes intacts, donc on change de vue et on continue.
 *
 * **Seul composant de classe du dépôt**, et par obligation : React ne donne pas de crochet équivalent
 * à `getDerivedStateFromError`. Ce n'est pas une entorse à la convention des composants fonctionnels,
 * c'est la seule façon d'écrire un garde-fou.
 *
 * `resetKey` rend la reprise automatique : l'adresse sert de clé, donc naviguer ailleurs efface
 * l'erreur sans que l'utilisateur ait à demander quoi que ce soit. Si la vue suivante échoue à son
 * tour, le message revient — ce qui est le comportement souhaité : on ne masque pas une panne durable.
 *
 * Le message ne prétend rien : il ne dit pas ce qui a échoué ni ce qu'il faut faire, il dit ce qui est
 * arrivé, montre le détail technique replié pour un signalement, et offre deux issues.
 */
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  /** ce qui, en changeant, efface l'erreur — l'adresse courante */
  resetKey?: string;
  /** nommé dans le message : « la scène », « l'application » */
  scope: string;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // la console reste le seul journal : aucune télémétrie, aucune requête vers l'extérieur
    console.error(`[${this.props.scope}]`, error, info.componentStack);
  }

  componentDidUpdate(prev: ErrorBoundaryProps): void {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  private accueil = (): void => {
    // l'adresse d'abord, l'effacement ensuite : App relit le fragment et rend l'accueil
    window.location.hash = '#/';
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div className="sd-panne" role="alert">
        <div className="sd-panne-in">
          <span className="sd-panne-t">Cette vue n'a pas pu s'afficher</span>
          <p className="sd-panne-d">
            Le reste de l'explorateur fonctionne : les autres vues restent accessibles, et le corpus
            n'est pas en cause — rien n'y est écrit depuis l'application.
          </p>
          <div className="sd-panne-go">
            <button type="button" className="sd-panne-b1" onClick={this.accueil}>Revenir à l'accueil</button>
            <button type="button" onClick={() => window.location.reload()}>Recharger la page</button>
          </div>
          <details className="sd-panne-x">
            <summary>Détail technique</summary>
            <pre>{error.name}: {error.message}</pre>
          </details>
        </div>
      </div>
    );
  }
}
