import { fact, unconfirmed, type Fact } from './fact';
import type { PhotoId } from './photos';

export type RoomSlug = 'lys' | 'gueyze' | 'padere' | 'baron';

export type Bathroom = 'bath' | 'shower' | 'bath-shower';
/** Principaux : montrés avec un pictogramme. Les autres vont dans la liste « À disposition ». */
export const mainAmenities = ['tv', 'coffee', 'kettle', 'fan', 'heating', 'hairdryer'] as const;
export type Amenity = (typeof mainAmenities)[number] | 'wardrobe' | 'linen' | 'towels' | 'toiletries' | 'wc' | 'socket' | 'carpet' | 'no-smoking';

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
  /**
   * Voyageurs acceptés par Booking et Airbnb pour cette chambre. Borne la recherche, n'est pas publié comme une capacité.
   * Inférieur à `capacity` : la fiche invite à appeler. À relever ici dès que les annonces changent.
   */
  platformMax: number;
  bathroom: Fact<Bathroom>;
  amenities: Fact<Amenity[]>;
}

const todo = {
  capacity: unconfirmed<number>('Capacité à confirmer dans les extranets'),
  bedSize: unconfirmed<string>('Dimensions du lit à confirmer'),
  platformMax: 2,
};

/** Lus un par un sur la fiche Booking de chacune des quatre chambres le 27/12/2026 : la liste y est identique. */
const listed: Amenity[] = ['tv', 'coffee', 'kettle', 'fan', 'heating', 'hairdryer', 'wardrobe', 'linen', 'towels', 'toiletries', 'wc', 'socket', 'carpet', 'no-smoking'];
const amenities = (id: string) => fact(listed, 'source-publique', `Fiche Booking #room_${id}`);
const surface = (m2: number) => fact(m2, 'proprietaire', 'Brief V3 ; Booking');

export const rooms: Room[] = [
  {
    slug: 'lys',
    name: 'Lys',
    published: true,
    outlook: fact('river', 'cahier', 'Section 2, « bord de rivière » ; photo lys-fenetre'),
    beds: fact('double', 'photo', 'photos-originales/lys'),
    cover: 'lys-chambre',
    gallery: ['lys-chambre', 'lys-fenetre', 'lys-fauteuils', 'lys-vue', 'lys-bain'],
    surface: surface(18),
    bathroom: fact('bath', 'photo', 'photo lys-bain'),
    amenities: amenities('1578844802'),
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
    surface: surface(18),
    bathroom: fact('bath', 'photo', 'photo gueyze-bain'),
    amenities: amenities('1578844804'),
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
    surface: surface(18),
    bathroom: unconfirmed('Baignoire ou douche : non visible sur la photo, Booking dit « douche ou baignoire »'),
    amenities: amenities('1578844803'),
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
    surface: surface(24),
    bathroom: fact('bath', 'source-publique', 'Booking, « Chambre Familiale avec Baignoire »'),
    amenities: amenities('1578844805'),
    ...todo,
    capacity: fact(4, 'proprietaire', 'Message du 27/12/2026'),
  },
];

export const getRoom = (slug: RoomSlug) => rooms.find((r) => r.slug === slug)!;
