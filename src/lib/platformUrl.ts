import { bookingLinks, roomIds, stayParams, type Platform } from '~/data/bookingLinks';
import type { RoomSlug } from '~/data/rooms';
import type { Lang } from './i18n';

export interface Stay { arrival: string; departure: string; guests: number; /** Nombre de chambres souhaité. */ rooms: number }

/** Annonce du Sed’, ou fiche exacte d'une chambre. `null` si la chambre n'a pas de lien connu : jamais de repli vers une autre. */
export function platformUrl(platform: Platform, lang: Lang, room?: RoomSlug): string | null {
  const base = bookingLinks[platform].url[lang];
  if (!room) return base;
  const id = roomIds[room][platform];
  if (!id) return null;
  return platform === 'booking' ? `${base}#room_${id}` : `${new URL(base).origin}/rooms/${id}/room-details?room_id=${id}`;
}

/** Ajoute dates, voyageurs et chambres à un lien, sans toucher à la chambre visée. Utilisé dans le navigateur. */
export function withStay(href: string, platform: Platform, stay: Stay): string {
  const url = new URL(href);
  const names = stayParams[platform];
  url.searchParams.set(names.arrival, stay.arrival);
  url.searchParams.set(names.departure, stay.departure);
  url.searchParams.set(names.guests, String(names.rooms ? stay.guests : Math.ceil(stay.guests / stay.rooms)));
  if (names.rooms) url.searchParams.set(names.rooms, String(stay.rooms));
  for (const [k, v] of Object.entries(names.extra)) url.searchParams.set(k, v);
  return url.href;
}
