/**
 * Trajets depuis l'entrée du Sed’ (7 rue Séderie), calculés une fois et stockés : aucun appel pendant la visite du site.
 * Service : itinéraires de la Géoplateforme IGN (BD TOPO), Licence Ouverte 2.0. À pied : chemin le plus court ; en voiture : le plus rapide.
 * Contrôle : second calcul avec OpenStreetMap. Tableau complet et points à vérifier : DISTANCES.md.
 */
export type Mode = 'walk' | 'drive';
export interface Leg { metres: number; minutes: number }
export interface Travel {
  lat: number;
  lng: number;
  /** Absent : trajet non calculé ou sans intérêt, rien n'est affiché. */
  walk?: Leg;
  drive?: Leg;
  /** Mode mis en avant. « here » : le lieu est au 7 rue Séderie. */
  best: Mode | 'here';
  checked: string;
  status: 'verifie' | 'a-verifier';
}

export const travelSource = 'IGN Géoplateforme, itinéraires BD TOPO';
export const start = { lat: 44.136206, lng: 0.342017 };
export const parking = { lat: 44.13553, lng: 0.34166 };

const checked = '2026-12-27';
const leg = (metres: number, minutes: number): Leg => ({ metres, minutes });
const place = (lat: number, lng: number, best: Travel['best'], walk?: Leg, drive?: Leg, status: Travel['status'] = 'verifie'): Travel => ({ lat, lng, best, walk, drive, checked, status });

export const travel: Record<string, Travel> = {
  monteil: place(44.134737, 0.339505, 'walk', leg(346, 6), leg(751, 4)),
  'caverne-de-mel': place(44.135846, 0.338558, 'walk', leg(415, 7), leg(885, 5)),
  'rives-du-petit-nerac': place(start.lat, start.lng, 'here'),
  'escadron-volant': place(44.135034, 0.340178, 'walk', leg(278, 5), leg(820, 5)),
  'monsieur-guss': place(44.134628, 0.339866, 'walk', leg(317, 5), leg(780, 5)),
  oze: place(44.136006, 0.340982, 'walk', leg(249, 4), leg(761, 5)),
  marche: place(44.135465, 0.338681, 'walk', leg(440, 7), leg(838, 5)),
  'vieux-pont': place(44.13683, 0.341807, 'walk', leg(98, 2)),
  chateau: place(44.135211, 0.340585, 'walk', leg(246, 4), leg(650, 4)),
  'saint-nicolas': place(44.13562, 0.340575, 'walk', leg(289, 5), leg(692, 5)),
  garenne: place(44.1327886, 0.3424724, 'walk', leg(420, 7)),
  croisiere: place(44.135312, 0.341563, 'walk', leg(138, 2)),
  // IGN : 16 min ; OpenStreetMap : 10 min. Le temps le plus long est affiché, à vérifier sur place.
  'moulin-des-tours': place(44.1699373, 0.2895773, 'drive', undefined, leg(7778, 16), 'a-verifier'),
  vianne: place(44.196888, 0.32037, 'drive', undefined, leg(9391, 15)),
  mezin: place(44.056423, 0.257597, 'drive', undefined, leg(13558, 22)),
  buzet: place(44.255723, 0.30144, 'drive', undefined, leg(18405, 24)),
  // Voie Verte : aucun point d'accès officiel vérifié dans Nérac. Voir DISTANCES.md.
};
