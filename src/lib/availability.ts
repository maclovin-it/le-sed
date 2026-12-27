import type { Platform } from '~/data/bookingLinks';
import type { RoomSlug } from '~/data/rooms';

/**
 * Contrat de la future synchronisation iCal (phase 2). Rien n'est branché : aucun état n'est affiché sur le site.
 * Étapes, limites et règles de confidentialité : README, « Calendriers iCal ».
 */
export type AvailabilityState = 'unknown' | 'possible' | 'blocked';

/** Nuits bloquées : arrivée incluse, départ exclu, dates locales Europe/Paris (AAAA-MM-JJ). */
export interface BlockedRange { from: string; to: string }

export interface RoomCalendar {
  room: RoomSlug;
  source: Platform;
  /** Heure de la dernière lecture réussie. `null` : l'état public reste « unknown ». */
  syncedAt: string | null;
  blocked: BlockedRange[];
}

/** Nom de la variable secrète, côté serveur uniquement, contenant l'adresse .ics d'une chambre. */
export const calendarSecret = (room: RoomSlug, source: Platform) => `ICAL_${source}_${room}`.toUpperCase();
