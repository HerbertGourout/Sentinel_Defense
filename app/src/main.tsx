import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { cssVariables } from './theme';
import { loadPrefs } from './prefs';
import './styles.css';

// Les variables de couleur des deux thèmes sont dérivées de PALETTES (theme.ts) : une seule source,
// pas de valeur recopiée dans la feuille de style.
const themeStyle = document.createElement('style');
themeStyle.dataset.sd = 'theme';
themeStyle.textContent = cssVariables();
document.head.prepend(themeStyle);

// Le thème est posé **avant** le premier rendu. Quand App s'en chargeait dans un effet, la page
// s'affichait d'abord dans le thème de `:root` puis basculait : un clignotement à chaque
// rafraîchissement, pour qui n'utilise pas le thème par défaut.
document.documentElement.dataset.theme = loadPrefs().view.theme;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* dernier recours : ce que le garde-fou de la scène ne peut pas rattraper — la barre elle-même */}
    <ErrorBoundary scope="l'application">
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
