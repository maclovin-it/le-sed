import type { Leg, Mode } from './travel';

/** Deux idées de séjour. Chaque étape porte le trajet depuis la précédente (même source que travel.ts) ; les textes sont dans src/content/. */
export interface Step { place?: string; mode?: Mode; from?: Leg }
export type Trip = 'day' | 'weekend';
const walk = (metres: number, minutes: number) => ({ mode: 'walk' as const, from: { metres, minutes } });
const drive = (metres: number, minutes: number) => ({ mode: 'drive' as const, from: { metres, minutes } });

export const trips: Record<Trip, Step[]> = {
  day: [
    { place: 'vieux-pont', ...walk(98, 2) },
    { place: 'caverne-de-mel', ...walk(316, 5) },
    { place: 'marche', ...walk(47, 1) },
    { place: 'chateau', ...walk(235, 4) },
    { place: 'saint-nicolas', ...walk(76, 1) },
    { place: 'garenne', ...walk(445, 7) },
    { place: 'croisiere', ...walk(313, 5) },
  ],
  weekend: [
    {},
    { place: 'marche', ...walk(440, 7) },
    { place: 'monsieur-guss', ...walk(317, 5) },
    { place: 'moulin-des-tours', ...drive(7778, 16) },
    { place: 'vianne', ...drive(5056, 11) },
    { place: 'buzet', ...drive(7900, 12) },
  ],
};
/** Retour au Sed’ après la dernière étape. */
export const back: Record<Trip, Step> = { day: walk(138, 2), weekend: drive(17280, 26) };
