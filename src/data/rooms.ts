import { fact, unconfirmed, type Fact } from './fact';
import type { PhotoId } from './photos';

export type RoomSlug = 'lys' | 'gueyze' | 'padere' | 'baron';

export type Bathroom = 'bath' | 'shower' | 'bath-shower';
export type Amenity = 'desk' | 'tv' | 'coffee' | 'kettle' | 'hairdryer' | 'fan' | 'separate-wc';

export interface Room {
  slug: RoomSlug;
  name: string;
  /** false : ni fiche, ni lien ; la chambre reste présentée sur la page commune. */
  published: boolean;
  outlook: Fact<'river' | 'street'>;
  /** Couchage visible sur les photos. */
  beds: Fact<'double' | 'fourposter' | 'double-bunk'>;
  cover: PhotoId;
  gallery: PhotoId[];
  /** Les champs ci-dessous s'affichent partout (fiche et comparatif) dès qu'ils sont confirmés. */
  capacity: Fact<number>;
  /** En m². */
  surface: Fact<number>;
  /** Dimensions en centimètres, par exemple « 140 × 190 cm ». */
  bedSize: Fact<string>;
  bathroom: Fact<Bathroom>;
  amenities: Fact<Amenity[]>;
}

const todo = {
  capacity: unconfirmed<number>('Capacité à confirmer dans les extranets'),
  surface: unconfirmed<number>('Surface à confirmer'),
  bedSize: unconfirmed<string>('Dimensions du lit à confirmer'),
  bathroom: unconfirmed<Bathroom>('Baignoire ou douche à confirmer'),
  amenities: unconfirmed<Amenity[]>('Équipements à valider par chambre'),
};

export const rooms: Room[] = [
  {
    slug: 'lys',
    name: 'Lys',
    published: true,
    outlook: fact('river', 'cahier', 'Section 2, « bord de rivière » ; photo lys-fenetre'),
    beds: fact('double', 'photo', 'photos-originales/lys'),
    cover: 'lys-chambre',
    gallery: ['lys-chambre', 'lys-fenetre', 'lys-fauteuils', 'lys-vue', 'lys-bain'],
    ...todo,
  },
  {
    slug: 'gueyze',
    name: 'Gueyze',
    published: true,
    outlook: fact('river', 'proprietaire', 'Message du 27/12/2026 ; Airbnb, « Lit à baldaquin et vue sur rivière »'),
    beds: fact('fourposter', 'photo', 'photos-originales/gueyze'),
    cover: 'gueyze-baldaquin',
    gallery: ['gueyze-baldaquin', 'gueyze-lumiere', 'gueyze-bain'],
    ...todo,
  },
  {
    slug: 'padere',
    name: 'Padère',
    published: true,
    outlook: fact('street', 'cahier', 'Section 2'),
    beds: fact('double', 'photo', 'photos-originales/padere'),
    cover: 'padere-chambre',
    gallery: ['padere-chambre', 'padere-fauteuils', 'padere-bain'],
    ...todo,
  },
  {
    slug: 'baron',
    name: 'Baron',
    published: true,
    outlook: fact('street', 'cahier', 'Section 2'),
    beds: fact('double-bunk', 'photo', 'Dossier Baron/ ; Booking et Airbnb, chambre familiale'),
    cover: 'baron-ensemble',
    gallery: ['baron-ensemble', 'baron-lit', 'baron-superposes'],
    ...todo,
  },
];

export const getRoom = (slug: RoomSlug) => rooms.find((r) => r.slug === slug)!;
