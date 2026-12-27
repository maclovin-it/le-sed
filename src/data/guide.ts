import type { Lang } from '~/lib/i18n';
import type { PhotoId } from './photos';

/**
 * Le Carnet du Sed’ : une entrée par lieu.
 *
 * kind « public »  : lieu documenté par une source officielle (patrimoine, marché, nature). Pas d'avis personnel.
 * kind « adresse » : recommandation choisie par les propriétaires. `why` est alors obligatoire, dans leurs mots.
 * published false  : l'entrée n'apparaît nulle part.
 */
export type Theme = 'breakfast' | 'table' | 'sights' | 'river' | 'beyond';
type Text = Record<Lang, string>;

interface Base {
  id: string;
  theme: Theme;
  published: boolean;
  name: Text;
  text: Text;
  /** Développement affiché seulement sur la page du thème, quand elle existe. */
  more?: Text;
  address: Text;
  /** Destination envoyée à Google Maps. */
  maps: string;
  /** Trajet vérifié depuis Le Sed’. Absent : rien n'est affiché. */
  travel?: { mode: 'walk' | 'drive'; minutes: number; metres: number; source: string };
  link?: { kind: 'site' | 'info'; href: Text };
  photo?: PhotoId;
  source: string;
}
export type Place = Base & ({ kind: 'public'; why?: never } | { kind: 'adresse'; why: Text });

export const themes: Theme[] = ['breakfast', 'table', 'sights', 'river', 'beyond'];
/** Une page par thème n'existe qu'à partir de ce nombre de lieux publiés. En dessous, le thème reste sur la page du Carnet. */
export const pageThemes = ['breakfast', 'table', 'beyond'] as const;
export type PageTheme = (typeof pageThemes)[number];
const MIN_FOR_PAGE = 3;

const osm = 'Itinéraire OSRM sur OpenStreetMap, 27/12/2026';
const walk = (minutes: number, metres: number) => ({ mode: 'walk' as const, minutes, metres, source: osm });
const drive = (minutes: number, metres: number) => ({ mode: 'drive' as const, minutes, metres, source: osm });
const AT = 'https://albret-tourisme.com';
const same = (href: string): Text => ({ fr: href, en: href });

const all: Place[] = [
  {
    id: 'marche', theme: 'table', kind: 'public', published: true,
    name: { fr: 'Le marché du samedi', en: 'The Saturday market' },
    text: {
      fr: 'Fruits, légumes, viandes et fromages de producteurs, le samedi matin toute l’année. Un petit marché se tient aussi le vendredi matin ; en juillet et août, un marché nocturne a lieu le mardi soir.',
      en: 'Fruit, vegetables, meat and cheese from local producers, on Saturday mornings all year round. There is a small market on Friday mornings too, and a night market on Tuesdays in July and August.',
    },
    address: { fr: 'Cours Romas et allées du Centre', en: 'Cours Romas and Allées du Centre' },
    maps: 'Cours Romas, 47600 Nérac', travel: walk(6, 420),
    link: { kind: 'info', href: same(`${AT}/marches/`) },
    source: `${AT}/que-faire-a-nerac/ ; ${AT}/marches/`,
  },
  {
    id: 'vieux-pont', theme: 'sights', kind: 'public', published: true,
    name: { fr: 'Le Vieux Pont et le port', en: 'The Old Bridge and the port' },
    text: {
      fr: 'Le pont relie le Petit Nérac au centre historique. De part et d’autre : les quais, les anciennes tanneries et les maisons de la rue Séderie.',
      en: 'The bridge links Petit Nérac to the historic centre. On either side are the quays, the former tanneries and the houses of rue Séderie.',
    },
    address: { fr: 'Au bout de la rue Séderie', en: 'At the end of rue Séderie' },
    maps: 'Vieux Pont, 47600 Nérac', travel: walk(2, 125),
    link: { kind: 'info', href: same(`${AT}/port-de-nerac/`) },
    source: `${AT}/nerac/ ; ${AT}/port-de-nerac/`,
  },
  {
    id: 'chateau', theme: 'sights', kind: 'public', published: true,
    name: { fr: 'Le château-musée Henri IV', en: 'The Henri IV castle museum' },
    text: {
      fr: 'L’aile nord et sa galerie de colonnes torses, où vécut la cour de Navarre. Comptez 45 minutes de visite. Le musée n’ouvre qu’une partie de l’année : regardez son site avant de vous déplacer.',
      en: 'The north wing and its gallery of twisted columns, once home to the court of Navarre. Allow 45 minutes. The museum only opens for part of the year, so check its website first.',
    },
    address: { fr: 'Rue Henri IV', en: 'Rue Henri IV' },
    maps: 'Château-musée Henri IV, 47600 Nérac', travel: walk(5, 335),
    link: { kind: 'site', href: same('https://chateau-nerac.fr/') },
    source: `${AT}/chateau-henri-iv/ ; https://chateau-nerac.fr/`,
  },
  {
    id: 'saint-nicolas', theme: 'sights', kind: 'public', published: true,
    name: { fr: 'L’église Saint-Nicolas', en: 'Saint-Nicolas church' },
    text: {
      fr: 'Une église néoclassique du XVIIIe siècle, avec des vitraux et des peintures murales du XIXe. Son esplanade domine le port et les toits du Petit Nérac.',
      en: 'A neoclassical church from the 18th century, with 19th-century stained glass and murals. Its esplanade looks over the port and the rooftops of Petit Nérac.',
    },
    address: { fr: 'Place Saint-Nicolas', en: 'Place Saint-Nicolas' },
    maps: 'Église Saint-Nicolas, 47600 Nérac', travel: walk(5, 365),
    link: { kind: 'info', href: same(`${AT}/que-faire-a-nerac/`) },
    source: `${AT}/que-faire-a-nerac/ ; ${AT}/nerac/`,
  },
  {
    id: 'garenne', theme: 'river', kind: 'public', published: true,
    name: { fr: 'Le parc de la Garenne', en: 'La Garenne park' },
    text: {
      fr: 'L’ancien parc royal, au bord de l’eau et à l’ombre. L’aller-retour fait environ 3 km, soit une heure de marche. La fontaine Saint-Jean est à six minutes du Sed’.',
      en: 'The former royal park, shady and beside the water. The walk there and back is about 3 km, or one hour. The Saint-Jean fountain is six minutes from Le Sed’.',
    },
    address: { fr: 'Accès par l’avenue de Lattre de Tassigny', en: 'Access from Avenue de Lattre de Tassigny' },
    maps: 'Fontaine Saint-Jean, Parc de la Garenne, 47600 Nérac', travel: walk(6, 420),
    link: { kind: 'info', href: { fr: `${AT}/3000-pas-vers-les-jardins-du-roi/`, en: `${AT}/3000-footsteps-to-the-kings-garden/` } },
    source: `${AT}/que-faire-a-nerac/`,
  },
  {
    id: 'croisiere', theme: 'river', kind: 'public', published: true,
    name: { fr: 'Une croisière sur la Baïse', en: 'A cruise on the Baïse' },
    text: {
      fr: 'Une heure de promenade commentée sur la rivière, avec le passage d’une écluse. Les départs ont lieu d’avril à octobre, depuis le quai.',
      en: 'A one-hour guided trip along the river, including a lock. Boats leave from the quay, from April to October.',
    },
    address: { fr: 'Quai de la Baïse', en: 'Quai de la Baïse' },
    maps: 'Quai de la Baïse, 47600 Nérac',
    link: { kind: 'info', href: same(`${AT}/que-faire-a-nerac/`) },
    source: `${AT}/que-faire-a-nerac/`,
  },
  {
    id: 'voie-verte', theme: 'river', kind: 'public', published: true,
    name: { fr: 'La Voie Verte de l’Albret', en: 'The Albret Greenway' },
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
    text: {
      fr: 'Un moulin fortifié à quatre tours et son pont roman, au bord de la Gélise, près de Barbaste.',
      en: 'A fortified mill with four towers and a Romanesque bridge, on the River Gélise near Barbaste.',
    },
    more: {
      fr: 'Le moulin date des XIIe, XIIIe et XIVe siècles. À l’intérieur, une exposition occupe trois niveaux, et un escalier médiéval mène à l’ancien chemin de ronde. Il se visite d’avril à octobre. Un circuit de randonnée d’une dizaine de kilomètres part du parking, entre la rivière et les premiers pins des Landes.',
      en: 'The mill dates from the 12th to 14th centuries. Inside, an exhibition fills three floors and a medieval staircase leads up to the former wall walk. It is open from April to October. A hiking loop of about ten kilometres starts from the car park, between the river and the first pines of the Landes forest.',
    },
    address: { fr: 'Rue du Moulin des Tours, entre Nérac et Barbaste', en: 'Rue du Moulin des Tours, between Nérac and Barbaste' },
    maps: 'Moulin des Tours, Barbaste', travel: drive(10, 7100),
    link: { kind: 'info', href: same(`${AT}/le-moulin-des-tours/`) },
    source: `${AT}/le-moulin-des-tours/ ; ${AT}/barbaste/`,
  },
  {
    id: 'vianne', theme: 'beyond', kind: 'public', published: true,
    name: { fr: 'Vianne', en: 'Vianne' },
    text: {
      fr: 'Une bastide du XIIIe siècle au bord de la Baïse, l’une des rares à avoir gardé ses fortifications.',
      en: 'A 13th-century fortified new town, or bastide, beside the Baïse, and one of the few to have kept its walls.',
    },
    more: {
      fr: 'À l’intérieur, les rues à angle droit s’organisent autour de la place centrale. Un sentier fait le tour des remparts par l’extérieur, sur 1 250 mètres. L’église Saint-Christophe, romane, est plus ancienne que la bastide. En été, le vendredi soir, un marché nocturne s’installe dans le village.',
      en: 'Inside, streets laid out at right angles surround the central square. A path follows the outside of the walls for 1,250 metres. The Romanesque church of Saint-Christophe is older than the town itself. In summer, a night market takes over the village on Friday evenings.',
    },
    address: { fr: '47230 Vianne', en: '47230 Vianne' },
    maps: '47230 Vianne', travel: drive(14, 10500),
    link: { kind: 'info', href: same(`${AT}/vianne-que-faire-et-que-visiter/`) },
    source: `${AT}/vianne/ ; ${AT}/vianne-que-faire-et-que-visiter/`,
  },
  {
    id: 'mezin', theme: 'beyond', kind: 'public', published: true,
    name: { fr: 'Mézin', en: 'Mézin' },
    text: {
      fr: 'Un bourg médiéval autour d’une place à arcades, longtemps tourné vers le bouchon de liège.',
      en: 'A medieval town around an arcaded square, long devoted to cork-making.',
    },
    more: {
      fr: 'Mézin s’est développé autour de son église, ancien prieuré bénédictin. Le Musée du liège et du bouchon raconte l’industrie qui a fait vivre le village. Armand Fallières, président de la République de 1906 à 1913, y est né : la place centrale porte son nom.',
      en: 'Mézin grew up around its church, once a Benedictine priory. The Musée du liège et du bouchon tells the story of the cork industry that kept the town alive. Armand Fallières, President of France from 1906 to 1913, was born here, and the main square bears his name.',
    },
    address: { fr: '47170 Mézin', en: '47170 Mézin' },
    maps: '47170 Mézin', travel: drive(17, 13900),
    link: { kind: 'info', href: same(`${AT}/mezin-que-faire-et-que-visiter/`) },
    source: `${AT}/mezin/`,
  },
  {
    id: 'buzet', theme: 'beyond', kind: 'public', published: true,
    name: { fr: 'Buzet-sur-Baïse', en: 'Buzet-sur-Baïse' },
    text: {
      fr: 'Le village des vins de Buzet, là où la Baïse rejoint le canal latéral à la Garonne.',
      en: 'The village of Buzet wines, where the Baïse meets the Garonne side canal.',
    },
    more: {
      fr: 'Le vin de Buzet est classé en appellation d’origine contrôlée depuis 1973. Deux chambres du Sed’, Gueyze et Padère, portent le nom de châteaux de cette appellation. Au port, une double écluse fait passer les bateaux de la rivière au canal.',
      en: 'Buzet wine has held its controlled appellation since 1973. Two of the rooms at Le Sed’, Gueyze and Padère, are named after châteaux of that appellation. At the port, a double lock takes boats from the river to the canal.',
    },
    address: { fr: '47160 Buzet-sur-Baïse', en: '47160 Buzet-sur-Baïse' },
    maps: '47160 Buzet-sur-Baïse', travel: drive(23, 18900),
    link: { kind: 'info', href: same(`${AT}/buzet-sur-baise/`) },
    source: `${AT}/buzet-sur-baise/`,
  },
];

export const places = (theme: Theme) => all.filter((p) => p.published && p.theme === theme);
export const activeThemes = themes.filter((t) => places(t).length > 0);
export const activePages = pageThemes.filter((t) => places(t).length >= MIN_FOR_PAGE);
export const hasPage = (theme: Theme): theme is PageTheme => (activePages as string[]).includes(theme);

export const directionsUrl = (p: Place) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.maps)}${p.travel ? `&travelmode=${p.travel.mode === 'walk' ? 'walking' : 'driving'}` : ''}`;
