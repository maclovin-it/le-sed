/**
 * Un fait publié porte toujours son origine. Un fait non confirmé garde `value: null` :
 * il n'existe alors nulle part dans le site, et la question reste ouverte.
 */
export type Origin =
  | 'proprietaire' // confirmé par le commanditaire
  | 'cahier' // cahier des charges, section 2
  | 'source-publique' // source publique consultée
  | 'photo'; // visible sur une photo classée par le propriétaire

export type Fact<T> =
  | { value: T; origin: Origin; source: string; checked: string }
  | { value: null; note: string };

export const fact = <T>(value: T, origin: Origin, source: string, checked = '2026-12-27'): Fact<T> => ({
  value,
  origin,
  source,
  checked,
});
export const unconfirmed = <T>(note: string): Fact<T> => ({ value: null, note });
