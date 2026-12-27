import { unconfirmed } from './fact';
import type { Platform } from './bookingLinks';
import type { Lang } from '~/lib/i18n';

export type ReviewSource = Platform | 'google';

export type Theme = 'view' | 'welcome' | 'calm' | 'clean' | 'place' | 'comfort' | 'access' | 'town' | 'stay';

export interface Review {
  /** Ce que l'avis met en valeur : affiché au-dessus de la citation. */
  theme: Theme;
  /** Extrait exact, fautes comprises. « … » signale une phrase coupée. */
  text: string;
  /** Traduction affichée dans l'autre langue, signalée comme telle. */
  translation: string;
  /** Prénom et initiale. Le prénom seul quand la plateforme ne montre que lui. */
  author: string;
  year: number;
  /** Note donnée par ce client, sur l'échelle de la plateforme (10 pour Booking, 5 ailleurs). */
  rating: number;
  source: ReviewSource;
  lang: Lang;
}

/**
 * Conditions de reprise des avis, à valider avant l'ouverture.
 * Tant que ce fait reste à `null`, le mode INDEXABLE=true refuse de construire le site.
 */
export const reuseCleared = unconfirmed<boolean>('À confirmer');

/** Notes globales affichées par les plateformes. À relever de temps en temps, avec la date ci-dessous. */
export const ratingsChecked = '2026-12-27';
export const ratings: { source: ReviewSource; value: number; count: number }[] = [
  { source: 'booking', value: 8.8, count: 86 },
  { source: 'airbnb', value: 4.5, count: 12 },
  { source: 'google', value: 5, count: 3 },
];
export const scale: Record<ReviewSource, number> = { booking: 10, airbnb: 5, google: 5 };

/** Avis réels, dans l'ordre d'affichage. */
const all: Review[] = [
  { theme: 'view', text: '…le spectacle a été réellement splendide à notre réveil.', translation: '…the sight when we woke up was truly splendid.', author: 'Françoise E.', year: 2026, rating: 5, source: 'google', lang: 'fr' },
  { theme: 'welcome', text: 'Séjour parfait. Stéphanie est un amour. Très très réactive.', translation: 'A perfect stay. Stéphanie is a darling. Very, very responsive.', author: 'Géraldine', year: 2026, rating: 5, source: 'airbnb', lang: 'fr' },
  { theme: 'calm', text: 'chambre très agréable, avec une superbe vue, dans un quartier calme idéalement situé', translation: 'very pleasant room, with a superb view, in a quiet, ideally located neighbourhood', author: 'Andy', year: 2026, rating: 10, source: 'booking', lang: 'fr' },
  { theme: 'comfort', text: 'Confortable , chaleureuse et très propre !', translation: 'Comfortable, warm and very clean!', author: 'Delphine', year: 2026, rating: 5, source: 'airbnb', lang: 'fr' },
  { theme: 'access', text: 'L’accès est très facile et le parking juste à côté est vraiment pratique.', translation: 'Access is very easy and the car park right next door is really convenient.', author: 'Mathilde', year: 2026, rating: 10, source: 'booking', lang: 'fr' },
  { theme: 'welcome', text: '…et surtout Stéphanie qui répond au téléphone […] et conseille sur les restaurants !', translation: '…and above all Stéphanie, who answers the phone […] and gives restaurant advice!', author: 'Joelle D.', year: 2026, rating: 5, source: 'google', lang: 'fr' },
  { theme: 'clean', text: 'Excellent contact téléphonique accueillant. Chambre d’une propreté irréprochable.', translation: 'Excellent, welcoming contact by phone. Spotlessly clean room.', author: 'Bruno', year: 2026, rating: 10, source: 'booking', lang: 'fr' },
  { theme: 'stay', text: 'Nous avons passé un excellent séjour. […] Nous n’avons absolument rien à redire!', translation: 'We had an excellent stay. […] We have absolutely nothing to fault!', author: 'Alizée', year: 2026, rating: 5, source: 'airbnb', lang: 'fr' },
  { theme: 'view', text: 'The location was very good a view of the river, old town and the Roman bridge', translation: 'Très bon emplacement, une vue sur la rivière, la vieille ville et le pont romain', author: 'David', year: 2026, rating: 10, source: 'booking', lang: 'en' },
  { theme: 'place', text: 'Très bien placé. Propre et confortable. Je conseille vivement.', translation: 'Very well located. Clean and comfortable. I highly recommend it.', author: 'Santiago', year: 2026, rating: 5, source: 'airbnb', lang: 'fr' },
  { theme: 'town', text: "…c'est une ville qu'il faut absolument découvrir…", translation: '…it is a town you absolutely must discover…', author: 'Monika', year: 2026, rating: 10, source: 'booking', lang: 'fr' },
  { theme: 'place', text: 'Emplacement magnifique, chambre très propre et confortable', translation: 'Magnificent location, very clean and comfortable room', author: 'Véronique', year: 2026, rating: 10, source: 'booking', lang: 'fr' },
];

/** Sélection à partir de 4 étoiles sur 5 (8 sur 10) ; la page indique qu'il s'agit d'une sélection. */
export const reviews = all.filter((r) => r.rating / scale[r.source] >= 0.8);
