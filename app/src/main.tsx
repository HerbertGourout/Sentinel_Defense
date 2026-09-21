import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { cssVariables } from './theme';
import './styles.css';

// Les variables de couleur des deux thèmes sont dérivées de PALETTES (theme.ts) : une seule source,
// pas de valeur recopiée dans la feuille de style. Le thème actif est posé par App sur <html data-theme>.
const themeStyle = document.createElement('style');
themeStyle.dataset.sd = 'theme';
themeStyle.textContent = cssVariables();
document.head.prepend(themeStyle);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
