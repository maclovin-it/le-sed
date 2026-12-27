import { fact, unconfirmed, type Fact } from './fact';

export interface Legal {
  publisher: string;
  status: string;
  siret?: string;
  address: string;
  email: string;
  /** Directeur ou directrice de la publication. */
  director: string;
  host: { name: string; address: string; phone: string };
}

export const property = {
  name: 'Le Sed’',
  address: {
    street: '7 rue Séderie',
    postalCode: '47600',
    city: 'Nérac',
    region: 'Nouvelle-Aquitaine',
    country: 'FR',
  },
  phone: { e164: '+33689404349', fr: '06 89 40 43 49', intl: '+33 6 89 40 43 49' },
  geo: { lat: 44.136229, lng: 0.3418132 },
  mapsUrl: 'https://maps.app.goo.gl/gAA3A4YijGzPSzeT8',
  roomCount: fact(4, 'proprietaire', 'Cahier des charges, section 0'),
  breakfast: fact(false, 'proprietaire', 'Cahier des charges, section 0 ; Airbnb'),
  parkingPlace: fact('Espace d’Albret', 'proprietaire', 'Message du 27/12/2026 ; Booking ; photo aérienne IGN'),
  /** Passer à fact(true, …) quand le texte `host` est écrit et validé : la section apparaît alors sur l'accueil. */
  hostApproved: unconfirmed<boolean>('À confirmer'),
  roomNames: fact('Vins locaux', 'proprietaire', 'Message du 27/12/2026 ; Vignerons de Buzet, Guide Hachette'),
  /** Public, gratuit, à une minute à pied, nombreuses places. Jamais de place garantie. */
  freeParkingNearby: fact(true, 'proprietaire', 'Brief V3, « une minute à pied » ; cahier des charges, section 0 ; Booking'),
  wifi: fact(true, 'cahier', 'Section 2 ; Booking ; Airbnb ; Cirkwi'),
  selfCheckIn: fact(true, 'cahier', 'Section 2 ; Airbnb ; Cirkwi'),
  /** Les quatre chambres sont au premier étage, par un escalier, sans ascenseur. À dire avant toute réservation. */
  stairsOnly: fact(true, 'proprietaire', 'Brief V3'),
  privateBathrooms: fact(true, 'cahier', 'Section 2 ; Booking ; Cirkwi'),

  // À confirmer : aucune valeur provisoire ici.
  checkInOut: unconfirmed<{ from: string; until: string; out: string }>('À confirmer'),
  pets: unconfirmed<boolean>('À confirmer'),
  email: unconfirmed<string>('À confirmer'),
  /** Renseigné : les pages légales, leurs liens et leurs URL apparaissent d'eux-mêmes. */
  legal: unconfirmed<Legal>('À confirmer'),
} satisfies Record<string, unknown> & { legal: Fact<unknown> };
