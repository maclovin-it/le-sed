import type { Lang } from '~/lib/i18n';
import type { PhotoId } from './photos';

/**
 * Le Carnet du Sed’ : une entrée par lieu. Guide permanent, pas un blog.
 *
 * kind « public »  : lieu documenté par une source officielle (patrimoine, marché, nature).
 * kind « adresse » : commerce ou table choisi par les propriétaires. `recommended` : recommandé par eux, dit comme tel.
 *                    Jamais présenté comme le coup de cœur personnel de quelqu'un sans son accord.
 * published false  : l'entrée n'apparaît nulle part.
 * Coordonnées et trajets : travel.ts, sous le même identifiant. Sans entrée là-bas, aucun trajet ni repère n'est affiché.
 */
export type Theme = 'breakfast' | 'table' | 'sights' | 'river' | 'beyond';
type Text = Record<Lang, string>;

export interface Place {
  id: string;
  theme: Theme;
  kind: 'public' | 'adresse';
  recommended?: boolean;
  published: boolean;
  name: Text;
  /** Nature du lieu : « Boulangerie », « Brasserie »… */
  category?: Text;
  text: Text;
  /** Développement affiché seulement sur la page du thème, quand elle existe. */
  more?: Text;
  /** Précision pratique, affichée partout. */
  tip?: Text;
  address: Text;
  /** Destination envoyée à Google Maps : adresse exacte ou coordonnées. */
  maps: string;
  phone?: { e164: string; fr: string; intl: string };
  link?: { kind: 'site' | 'info'; href: Text };
  /** Facultative : la carte garde la même tenue avec ou sans photo. */
  photo?: PhotoId;
  source: string;
}

export const themes: Theme[] = ['breakfast', 'table', 'sights', 'river', 'beyond'];
/** Une page par thème n'existe qu'à partir de ce nombre de lieux publiés. En dessous, le thème reste sur la page du Carnet. */
export const pageThemes = ['breakfast', 'table', 'beyond'] as const;
export type PageTheme = (typeof pageThemes)[number];
const MIN_FOR_PAGE = 2;

const AT = 'https://albret-tourisme.com';
const same = (href: string): Text => ({ fr: href, en: href });
const phone = (n: string) => ({ e164: `+33${n.replace(/ /g, '').slice(1)}`, fr: n, intl: `+33 ${n.slice(1)}` });

const all: Place[] = [
  {
    id: 'monteil', theme: 'breakfast', kind: 'adresse', published: true,
    name: same('Boulangerie Monteil'),
    category: { fr: 'Boulangerie, à emporter', en: 'Bakery, takeaway only' },
    text: {
      fr: 'Une boulangerie du centre-ville de Nérac où retrouver pains et viennoiseries pour commencer la journée. Une adresse pratique pour un petit-déjeuner à emporter avant de partir découvrir la ville.',
      en: 'A bakery in the centre of Nérac for bread and pastries first thing. Handy for a breakfast to take away before you set off to explore the town.',
    },
    address: same('13 avenue Mondenard'),
    maps: 'Boulangerie Monteil, 13 avenue Mondenard, 47600 Nérac', phone: phone('05 53 97 55 43'),
    source: 'Brief V3 ; fiche Google Maps, 27/12/2026 ; Base Adresse Nationale',
  },
  {
    id: 'caverne-de-mel', theme: 'breakfast', kind: 'adresse', published: true,
    name: same('La P’tite Caverne de Mél'),
    category: { fr: 'Salon de thé', en: 'Tearoom' },
    text: {
      fr: 'Un salon de thé à l’ambiance chaleureuse, idéal pour prendre le temps de savourer une boisson chaude et une pause gourmande dans le centre de Nérac.',
      en: 'A tearoom with a warm atmosphere, just right for lingering over a hot drink and something sweet in the centre of Nérac.',
    },
    address: same('24 cours Romas'),
    maps: "La P'tite Caverne de Mél, 24 cours Romas, 47600 Nérac", phone: phone('07 68 13 88 35'),
    link: { kind: 'site', href: same('https://www.la-ptite-caverne-de-mel.fr/') },
    source: 'Brief V3 ; site officiel et fiche Google Maps, 27/12/2026',
  },
  {
    id: 'rives-du-petit-nerac', theme: 'table', kind: 'adresse', recommended: true, published: true,
    name: same('Les Rives du Petit Nérac'),
    category: { fr: 'Pizzeria, à emporter', en: 'Pizzeria, takeaway only' },
    text: {
      fr: 'Difficile de faire plus proche ! Située au même endroit que Le Sed’, cette pizzeria propose des pizzas à emporter. Une solution particulièrement pratique après une journée de découverte de l’Albret.',
      en: 'It would be hard to get any closer! At the same address as Le Sed’, this pizzeria makes pizzas to take away. Particularly handy after a day out exploring the Albret.',
    },
    address: same('7 rue Séderie'),
    maps: 'Les Rives du Petit Nérac, 7 rue Séderie, 47600 Nérac', phone: phone('05 35 55 92 35'),
    source: 'Brief V3 (propriétaire) ; fiche Google Maps, 27/12/2026',
  },
  {
    id: 'escadron-volant', theme: 'table', kind: 'adresse', recommended: true, published: true,
    name: same('L’Escadron Volant'),
    category: { fr: 'Brasserie, vue sur le château', en: 'Brasserie, castle view' },
    text: {
      fr: 'Une brasserie située face au château Henri IV, au cœur du patrimoine historique de Nérac. Une belle adresse pour déjeuner ou dîner pendant votre découverte de la vieille ville.',
      en: 'A brasserie facing the Henri IV castle, in the heart of historic Nérac. A good place for lunch or dinner while you explore the old town.',
    },
    address: same('7 rue Henri IV'),
    maps: "L'Escadron Volant, 7 rue Henri IV, 47600 Nérac", phone: phone('05 53 97 19 04'),
    source: 'Brief V3 (propriétaire) ; fiche Google Maps, 27/12/2026',
  },
  {
    id: 'monsieur-guss', theme: 'table', kind: 'adresse', recommended: true, published: true,
    name: same('Monsieur Guss'),
    category: { fr: 'Restaurant gastronomique', en: 'Fine dining' },
    text: {
      fr: 'Pour une occasion particulière ou simplement le plaisir d’une belle table, Monsieur Guss propose une cuisine française contemporaine. Une adresse gastronomique pour prolonger votre découverte de Nérac autour d’un dîner.',
      en: 'For a special occasion, or simply the pleasure of a good table, Monsieur Guss serves contemporary French cooking. A fine-dining restaurant to round off a day in Nérac.',
    },
    tip: { fr: 'Ouvert le soir seulement, d’après son site.', en: 'Evenings only, according to its website.' },
    address: same('7 avenue Mondenard'),
    maps: 'Monsieur Guss, 7 avenue Mondenard, 47600 Nérac', phone: phone('05 47 36 82 75'),
    link: { kind: 'site', href: same('https://mr-guss.fr/') },
    source: 'Brief V3 (propriétaire) ; site officiel et fiche Google Maps, 27/12/2026',
  },
  {
    // Téléphone non publié : deux numéros différents selon les sources (TODO.md).
    id: 'oze', theme: 'table', kind: 'adresse', published: true,
    name: { fr: 'Ozé, restaurant et café céramique', en: 'Ozé, restaurant and ceramics café' },
    category: { fr: 'Cuisine d’inspiration méditerranéenne', en: 'Mediterranean-inspired cooking' },
    text: {
      fr: 'Au bord de la Baïse, Ozé associe cuisine, convivialité et créativité. Le lieu propose une restauration d’inspiration méditerranéenne et des expériences autour de la céramique. Une adresse originale à découvrir pendant votre séjour à Nérac.',
      en: 'Beside the Baïse, Ozé brings together food, good company and creativity, with Mediterranean-inspired cooking and ceramics activities. An unusual place to discover during your stay in Nérac.',
    },
    tip: { fr: 'Restauration et ateliers varient selon la saison : renseignez-vous avant d’y aller.', en: 'Meals and workshops vary with the season, so check before you go.' },
    address: same('4 rue du Prieuré'),
    maps: 'Ozé, 4 rue du Prieuré, 47600 Nérac',
    source: 'Brief V3 ; fiche de l’office de tourisme sur Cirkwi (mise à jour du 10/12/2026) ; fiche Google Maps, 27/12/2026',
  },
  {
    id: 'marche', theme: 'table', kind: 'public', published: true,
    name: { fr: 'Le marché du samedi', en: 'The Saturday market' },
    category: { fr: 'Marché', en: 'Market' },
    text: {
      fr: 'Fruits, légumes, viandes et fromages de producteurs, le samedi matin toute l’année. Un petit marché se tient aussi le vendredi matin ; en juillet et août, un marché nocturne a lieu le mardi soir.',
      en: 'Fruit, vegetables, meat and cheese from local producers, on Saturday mornings all year round. There is a small market on Friday mornings too, and a night market on Tuesdays in July and August.',
    },
    address: { fr: 'Cours Romas et allées du Centre', en: 'Cours Romas and Allées du Centre' },
    maps: 'Cours Romas, 47600 Nérac',
    link: { kind: 'info', href: same(`${AT}/marches/`) },
    source: `${AT}/que-faire-a-nerac/ ; ${AT}/marches/`,
  },
  {
    id: 'vieux-pont', theme: 'sights', kind: 'public', published: true,
    name: { fr: 'Le Vieux Pont et le port', en: 'The Old Bridge and the port' },
    category: { fr: 'Patrimoine', en: 'Heritage' },
    text: {
      fr: 'Le pont relie le Petit Nérac au centre historique. De part et d’autre : les quais, les anciennes tanneries et les maisons de la rue Séderie.',
      en: 'The bridge links Petit Nérac to the historic centre. On either side are the quays, the former tanneries and the houses of rue Séderie.',
    },
    address: { fr: 'Au bout de la rue Séderie', en: 'At the end of rue Séderie' },
    maps: 'Vieux Pont, 47600 Nérac',
    link: { kind: 'info', href: same(`${AT}/port-de-nerac/`) },
    source: `${AT}/nerac/ ; ${AT}/port-de-nerac/`,
  },
  {
    id: 'chateau', theme: 'sights', kind: 'public', published: true,
    name: { fr: 'Le château-musée Henri IV', en: 'The Henri IV castle museum' },
    category: { fr: 'Musée', en: 'Museum' },
    text: {
      fr: 'L’aile nord et sa galerie de colonnes torses, où vécut la cour de Navarre. Comptez 45 minutes de visite. Le musée n’ouvre qu’une partie de l’année : regardez son site avant de vous déplacer.',
      en: 'The north wing and its gallery of twisted columns, once home to the court of Navarre. Allow 45 minutes. The museum only opens for part of the year, so check its website first.',
    },
    address: { fr: 'Rue Henri IV', en: 'Rue Henri IV' },
    maps: 'Château-musée Henri IV, 47600 Nérac', phone: phone('05 53 65 21 11'),
    link: { kind: 'site', href: same('https://chateau-nerac.fr/') },
    source: `${AT}/chateau-henri-iv/ ; https://chateau-nerac.fr/`,
  },
  {
    id: 'saint-nicolas', theme: 'sights', kind: 'public', published: true,
    name: { fr: 'L’église Saint-Nicolas', en: 'Saint-Nicolas church' },
    category: { fr: 'Patrimoine', en: 'Heritage' },
    text: {
      fr: 'Une église néoclassique du XVIIIe siècle, avec des vitraux et des peintures murales du XIXe. Son esplanade domine le port et les toits du Petit Nérac.',
      en: 'A neoclassical church from the 18th century, with 19th-century stained glass and murals. Its esplanade looks over the port and the rooftops of Petit Nérac.',
    },
    address: { fr: 'Place Saint-Nicolas', en: 'Place Saint-Nicolas' },
    maps: 'Église Saint-Nicolas, 47600 Nérac',
    link: { kind: 'info', href: same(`${AT}/que-faire-a-nerac/`) },
    source: `${AT}/que-faire-a-nerac/ ; ${AT}/nerac/`,
  },
  {
    id: 'garenne', theme: 'river', kind: 'public', published: true,
    name: { fr: 'Le parc de la Garenne', en: 'La Garenne park' },
    category: { fr: 'Promenade', en: 'Walk' },
    text: {
      fr: 'L’ancien parc royal, au bord de l’eau et à l’ombre. L’aller-retour fait environ 3 km, soit une heure de marche. L’itinéraire mène à la fontaine Saint-Jean.',
      en: 'The former royal park, shady and beside the water. The walk there and back is about 3 km, or one hour. The directions lead to the Saint-Jean fountain.',
    },
    address: { fr: 'Accès par l’avenue de Lattre de Tassigny', en: 'Access from Avenue de Lattre de Tassigny' },
    maps: '44.132789,0.342472',
    link: { kind: 'info', href: { fr: `${AT}/3000-pas-vers-les-jardins-du-roi/`, en: `${AT}/3000-footsteps-to-the-kings-garden/` } },
    source: `${AT}/que-faire-a-nerac/`,
  },
  {
    id: 'croisiere', theme: 'river', kind: 'public', published: true,
    name: { fr: 'Une croisière sur la Baïse', en: 'A cruise on the Baïse' },
    category: { fr: 'Promenade en bateau', en: 'Boat trip' },
    text: {
      fr: 'Une heure de promenade commentée sur la rivière, avec le passage d’une écluse. Les départs ont lieu d’avril à octobre, sur la rive du Sed’.',
      en: 'A one-hour guided trip along the river, including a lock. Boats leave from April to October, from the same bank as Le Sed’.',
    },
    address: { fr: 'Quai de la Baïse', en: 'Quai de la Baïse' },
    maps: 'Les Croisières du Prince Henry, 47600 Nérac', phone: phone('06 95 86 63 86'),
    link: { kind: 'info', href: same(`${AT}/que-faire-a-nerac/`) },
    source: `${AT}/que-faire-a-nerac/`,
  },
  {
    id: 'voie-verte', theme: 'river', kind: 'public', published: true,
    name: { fr: 'La Voie Verte de l’Albret', en: 'The Albret Greenway' },
    category: { fr: 'À pied ou à vélo', en: 'On foot or by bike' },
    text: {
      fr: 'Une ancienne voie ferrée devenue chemin, pour marcher ou rouler : 27 kilomètres entre Feugarolles et Moncrabeau, en passant par Nérac.',
      en: 'A former railway line, now a path for walking and cycling: 27 kilometres between Feugarolles and Moncrabeau, by way of Nérac.',
    },
    address: { fr: 'De Feugarolles à Moncrabeau', en: 'From Feugarolles to Moncrabeau' },
    maps: 'Voie Verte, 47600 Nérac',
    link: { kind: 'info', href: same(`${AT}/la-voie-verte-en-albret/`) },
    source: `${AT}/la-voie-verte-en-albret/`,
  },
  {
    id: 'moulin-des-tours', theme: 'beyond', kind: 'public', published: true,
    name: { fr: 'Le Moulin des Tours', en: 'The Moulin des Tours' },
    category: { fr: 'Patrimoine', en: 'Heritage' },
    text: {
      fr: 'Un moulin fortifié à quatre tours et son pont roman, au bord de la Gélise, près de Barbaste.',
      en: 'A fortified mill with four towers and a Romanesque bridge, on the River Gélise near Barbaste.',
    },
    more: {
      fr: 'Le moulin date des XIIe, XIIIe et XIVe siècles. À l’intérieur, une exposition occupe trois niveaux, et un escalier médiéval mène à l’ancien chemin de ronde. Il se visite d’avril à octobre. Un circuit de randonnée d’une dizaine de kilomètres part du parking, entre la rivière et les premiers pins des Landes.',
      en: 'The mill dates from the 12th to 14th centuries. Inside, an exhibition fills three floors and a medieval staircase leads up to the former wall walk. It is open from April to October. A hiking loop of about ten kilometres starts from the car park, between the river and the first pines of the Landes forest.',
    },
    address: { fr: 'Rue du Moulin des Tours, entre Nérac et Barbaste', en: 'Rue du Moulin des Tours, between Nérac and Barbaste' },
    maps: '44.169937,0.289577',
    link: { kind: 'info', href: same(`${AT}/le-moulin-des-tours/`) },
    source: `${AT}/le-moulin-des-tours/ ; ${AT}/barbaste/`,
  },
  {
    id: 'vianne', theme: 'beyond', kind: 'public', published: true,
    name: { fr: 'Vianne', en: 'Vianne' },
    category: { fr: 'Bastide', en: 'Walled town' },
    text: {
      fr: 'Une bastide du XIIIe siècle au bord de la Baïse, l’une des rares à avoir gardé ses fortifications.',
      en: 'A 13th-century fortified new town, or bastide, beside the Baïse, and one of the few to have kept its walls.',
    },
    more: {
      fr: 'À l’intérieur, les rues à angle droit s’organisent autour de la place centrale. Un sentier fait le tour des remparts par l’extérieur, sur 1 250 mètres. L’église Saint-Christophe, romane, est plus ancienne que la bastide. En été, le vendredi soir, un marché nocturne s’installe dans le village.',
      en: 'Inside, streets laid out at right angles surround the central square. A path follows the outside of the walls for 1,250 metres. The Romanesque church of Saint-Christophe is older than the town itself. In summer, a night market takes over the village on Friday evenings.',
    },
    address: { fr: '47230 Vianne', en: '47230 Vianne' },
    maps: 'Place des Marronniers, 47230 Vianne',
    link: { kind: 'info', href: same(`${AT}/vianne-que-faire-et-que-visiter/`) },
    source: `${AT}/vianne/ ; ${AT}/vianne-que-faire-et-que-visiter/`,
  },
  {
    id: 'mezin', theme: 'beyond', kind: 'public', published: true,
    name: { fr: 'Mézin', en: 'Mézin' },
    category: { fr: 'Village', en: 'Village' },
    text: {
      fr: 'Un bourg médiéval autour d’une place à arcades, longtemps tourné vers le bouchon de liège.',
      en: 'A medieval town around an arcaded square, long devoted to cork-making.',
    },
    more: {
      fr: 'Mézin s’est développé autour de son église, ancien prieuré bénédictin. Le Musée du liège et du bouchon raconte l’industrie qui a fait vivre le village. Armand Fallières, président de la République de 1906 à 1913, y est né : la place centrale porte son nom.',
      en: 'Mézin grew up around its church, once a Benedictine priory. The Musée du liège et du bouchon tells the story of the cork industry that kept the town alive. Armand Fallières, President of France from 1906 to 1913, was born here, and the main square bears his name.',
    },
    address: { fr: '47170 Mézin', en: '47170 Mézin' },
    maps: 'Place Armand Fallières, 47170 Mézin',
    link: { kind: 'info', href: same(`${AT}/mezin-que-faire-et-que-visiter/`) },
    source: `${AT}/mezin/`,
  },
  {
    id: 'buzet', theme: 'beyond', kind: 'public', published: true,
    name: { fr: 'Buzet-sur-Baïse', en: 'Buzet-sur-Baïse' },
    category: { fr: 'Village et vin', en: 'Village and wine' },
    text: {
      fr: 'Le village des vins de Buzet, là où la Baïse rejoint le canal latéral à la Garonne.',
      en: 'The village of Buzet wines, where the Baïse meets the Garonne side canal.',
    },
    more: {
      fr: 'Le vin de Buzet est classé en appellation d’origine contrôlée depuis 1973. Deux chambres du Sed’, Gueyze et Padère, portent le nom de châteaux de cette appellation. Au port, une double écluse fait passer les bateaux de la rivière au canal.',
      en: 'Buzet wine has held its controlled appellation since 1973. Two of the rooms at Le Sed’, Gueyze and Padère, are named after châteaux of that appellation. At the port, a double lock takes boats from the river to the canal.',
    },
    address: { fr: '47160 Buzet-sur-Baïse', en: '47160 Buzet-sur-Baïse' },
    maps: '47160 Buzet-sur-Baïse',
    link: { kind: 'info', href: same(`${AT}/buzet-sur-baise/`) },
    source: `${AT}/buzet-sur-baise/`,
  },
];

/** Tous les lieux publiés, dans l'ordre des thèmes. Sert aussi à numéroter la carte. */
export const published = themes.flatMap((t) => all.filter((p) => p.published && p.theme === t));
export const places = (theme: Theme) => published.filter((p) => p.theme === theme);
export const getPlace = (id: string) => {
  const p = published.find((x) => x.id === id);
  if (!p) throw new Error(`Lieu absent du Carnet ou non publié : ${id}`);
  return p;
};
export const activeThemes = themes.filter((t) => places(t).length > 0);
export const activePages = pageThemes.filter((t) => places(t).length >= MIN_FOR_PAGE);
export const hasPage = (theme: Theme): theme is PageTheme => (activePages as string[]).includes(theme);
