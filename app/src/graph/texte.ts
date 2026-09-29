/**
 * Mesure du texte, pure et déterministe : combien de lignes un texte occupe dans une largeur donnée.
 *
 * Les cartes du focus et du flux portent désormais le contenu entier des logigrammes (éléments d'un
 * service, valeur ajoutée, issues d'une décision, description d'une étape) au lieu de le couper. Leur
 * hauteur doit donc suivre le texte, et elle se calcule ici, hors navigateur, pour que la mise en page
 * reste pure et testable. L'écran (nodes.tsx) rend avec **les mêmes tailles et interlignes** (`TXT`) :
 * c'est ce qui garantit que la hauteur calculée suffit.
 *
 * La largeur moyenne d'un caractère est volontairement surestimée : une ligne estimée trop courte
 * laisse un peu de blanc, une ligne estimée trop longue couperait le texte.
 */

/** Largeur moyenne d'un caractère d'Inter, en fraction de la taille de police (surestimée). */
const CHAR_EM = 0.56;

/** Coupure gloutonne par mots en lignes d'au plus `max` caractères. */
export function wrap(s: string, max: number): string[] {
  const words = s.split(/\s+/), lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Taille de police et interligne (px) de chaque texte des cartes, partagés par la mise en page et l'écran. */
export const TXT = {
  titreEtape: { size: 12.5, line: 16 },
  desc: { size: 10.5, line: 14 },
  issues: { size: 10.5, line: 14 },
  titreService: { size: 10.5, line: 14 },
  element: { size: 10, line: 13 },
  valeur: { size: 9.5, line: 13 },
  titreCarte: { size: 12, line: 15.5 },
  mention: { size: 9.5, line: 13 },
  cadreTitre: { size: 11.5, line: 15 },
  cadreDesc: { size: 10, line: 13.5 },
  cellule: { size: 10, line: 13.5 },
  titrePoint: { size: 12, line: 15 },
  titrePh0: { size: 12.5, line: 15.5 },
  textePh0: { size: 10, line: 13 },
} as const;
export type TxtKind = keyof typeof TXT;

/** Nombre de lignes d'un texte rendu dans `width` px avec le style `kind`. */
export const lines = (text: string, width: number, kind: TxtKind): number =>
  text ? wrap(text, Math.max(8, Math.floor(width / (TXT[kind].size * CHAR_EM)))).length : 0;

/** Hauteur (px) d'un texte rendu dans `width` px avec le style `kind`. */
export const textHeight = (text: string, width: number, kind: TxtKind): number => lines(text, width, kind) * TXT[kind].line;

/** Retrait d'un élément de liste (puce « • » et son espace), en px. */
export const PUCE = 12;
