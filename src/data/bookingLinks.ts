import type { Lang } from '~/lib/i18n';
import type { RoomSlug } from './rooms';

export type Platform = 'booking' | 'airbnb';

/**
 * Point unique à modifier si une annonce change d'adresse.
 * Paramètres de dates testés dans un navigateur le 27/12/2026.
 *
 * `general` : la plateforme a une page pour toute la maison. Airbnb n'en a pas : chaque chambre y a sa propre annonce,
 * et aucune ne doit être présentée comme celle du Sed’. Sans chambre choisie, aucun lien Airbnb n'est donc proposé.
 */
export const bookingLinks: Record<Platform, { label: string; general: boolean; url: Record<Lang, string> }> = {
  booking: {
    label: 'Booking.com',
    general: true,
    url: {
      fr: 'https://www.booking.com/hotel/fr/le-sed.fr.html',
      en: 'https://www.booking.com/hotel/fr/le-sed.en-gb.html',
    },
  },
  airbnb: {
    label: 'Airbnb',
    general: false,
    url: { fr: 'https://www.airbnb.fr/rooms/', en: 'https://www.airbnb.com/rooms/' },
  },
};

/**
 * Identifiant de chaque chambre sur les plateformes : Booking confirmé par le propriétaire (brief V3), Airbnb vérifié le 27/12/2026.
 * `null` : le lien de chambre disparaît et le bouton n'est pas affiché pour elle.
 */
export const roomIds: Record<RoomSlug, Record<Platform, string | null>> = {
  lys: { booking: '1578844802', airbnb: '1634193365332746147' },
  gueyze: { booking: '1578844804', airbnb: '1648696592475284530' },
  padere: { booking: '1578844803', airbnb: '1634250508044972663' },
  baron: { booking: '1578844805', airbnb: '1707472276142484455' },
};

/**
 * Noms des paramètres attendus par chaque plateforme. `extra` complète une recherche avec dates.
 * Airbnb ne réserve qu'une chambre à la fois : pas de paramètre `rooms`, les liens Airbnb visent toujours une chambre précise.
 */
export const stayParams: Record<Platform, { arrival: string; departure: string; guests: string; rooms?: string; extra: Record<string, string> }> = {
  booking: { arrival: 'checkin', departure: 'checkout', guests: 'group_adults', rooms: 'no_rooms', extra: { group_children: '0' } },
  airbnb: { arrival: 'check_in', departure: 'check_out', guests: 'adults', extra: {} },
};
