import type { ImageMetadata } from 'astro';
import type { Lang } from '~/lib/i18n';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.jpg', { eager: true });

/** Textes alternatifs. */
const alts = {
  'lys-chambre': {
    fr: 'Chambre Lys : lit double, coussins bleu nuit et fenêtre donnant sur les façades de l’autre rive',
    en: 'Lys room: double bed, midnight-blue cushions and a window facing the houses across the river',
  },
  'lys-fenetre': {
    fr: 'Fenêtre ouverte de la chambre Lys sur la Baïse et les maisons de la rive opposée',
    en: 'Open window in the Lys room overlooking the Baïse and the houses on the far bank',
  },
  'lys-fauteuils': {
    fr: 'Deux fauteuils ronds en velours gris et un petit bureau près de la fenêtre de la chambre Lys',
    en: 'Two round grey velvet armchairs and a small desk beside the window of the Lys room',
  },
  'lys-vue': {
    fr: 'Haute fenêtre de la chambre Lys, la rivière et les maisons de Nérac derrière les carreaux',
    en: 'Tall window in the Lys room, with the river and the houses of Nérac beyond the panes',
  },
  'lys-bain': {
    fr: 'Salle de bains de la chambre Lys, murs rose ancien et carrelage blanc',
    en: 'Bathroom of the Lys room, with dusty pink walls and white tiles',
  },
  'gueyze-baldaquin': {
    fr: 'Lit à baldaquin en bois vert sombre et tentures fleuries dans la chambre Gueyze',
    en: 'Dark green wooden four-poster bed with floral drapes in the Gueyze room',
  },
  'gueyze-lumiere': {
    fr: 'Lumière du soleil sur le lit à baldaquin de la chambre Gueyze',
    en: 'Sunlight falling across the four-poster bed in the Gueyze room',
  },
  'gueyze-bain': {
    fr: 'Salle de bains de la chambre Gueyze, plan de toilette blanc et serviettes sombres',
    en: 'Bathroom of the Gueyze room, with a white washstand and dark towels',
  },
  'padere-chambre': {
    fr: 'Chambre Padère : lit double, couvre-lit fleuri et rideaux bleu canard',
    en: 'Padère room: double bed with a floral bedspread and teal curtains',
  },
  'padere-fauteuils': {
    fr: 'Fauteuils en patchwork près de la fenêtre de la chambre Padère, côté rue',
    en: 'Patchwork armchairs by the street-side window of the Padère room',
  },
  'padere-bain': {
    fr: 'Salle de bains de la chambre Padère, murs vert d’eau et grand miroir',
    en: 'Bathroom of the Padère room, with sea-green walls and a wide mirror',
  },
  'baron-ensemble': {
    fr: 'Chambre Baron : lit double en pin, trois fenêtres à volets verts et lit superposé',
    en: 'Baron room: pine double bed, three windows with green shutters and a bunk bed',
  },
  'baron-lit': {
    fr: 'Lit double en bois de la chambre Baron, entre deux lampes de chevet',
    en: 'Wooden double bed in the Baron room between two bedside lamps',
  },
  'baron-superposes': {
    fr: 'Lit superposé en bois et deux petits fauteuils bleus dans la chambre Baron',
    en: 'Wooden bunk bed and two small blue armchairs in the Baron room',
  },
  facade: {
    fr: 'Façade en pierre du Sed’ et ses volets vert amande, rue Séderie à Nérac',
    en: 'Stone façade of Le Sed’ with its pale green shutters, on rue Séderie in Nérac',
  },
  entree: {
    fr: 'Entrée du Sed’ au numéro 7 : encadrement de pierre et porte vitrée',
    en: 'Entrance to Le Sed’ at number 7: carved stone doorway and glazed door',
  },
  quais: {
    fr: 'Quai de la Baïse à Nérac, maison à galerie de bois et laurier-rose en fleurs',
    en: 'Baïse quayside in Nérac, with a timber-galleried house and an oleander in bloom',
  },
  'vieux-pont': {
    fr: 'Maisons anciennes de Nérac et pont de pierre se reflétant dans la Baïse',
    en: 'Old houses of Nérac and a stone bridge reflected in the Baïse',
  },
} satisfies Record<string, Record<Lang, string>>;

/**
 * Photos dont l'origine ou l'accord de l'auteur reste à confirmer. Elles restent visibles en préproduction
 * et bloquent tout build officiel (SITE_URL). Retirer une ligne vaut confirmation : noter la preuve dans PHOTO_INVENTORY.md.
 */
export const awaitingRights: (keyof typeof alts)[] = ['quais'];

export type PhotoId = keyof typeof alts;

export const getPhoto = (id: PhotoId, lang: Lang) => {
  const file = files[`../assets/photos/${id}.jpg`];
  if (!file) throw new Error(`Photo dérivée absente : ${id}. Lancer « npm run photos ».`);
  return { src: file.default, alt: alts[id][lang] };
};
