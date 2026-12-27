# Le Sed’ – site officiel

Site statique bilingue (Astro, TypeScript). Aucun compte, paiement, cookie ni service tiers.

## Démarrer
```bash
npm install
npm run dev
```
Site de développement : http://localhost:4321

| Commande | Rôle |
|---|---|
| `npm run build` | Contrôle des types, puis site construit dans `dist/` |
| `npm run preview` | Sert `dist/` localement |
| `npm run test:site` | Liens, métadonnées, parité FR/EN, images (`-- --external` pour les liens sortants) |
| `npm run test:browser` | Tests dans Chrome : largeur, accessibilité, réservation, menus, sans JavaScript (après `build`) |

## Modifier le site
- Textes : `src/content/fr.ts` et `src/content/en.ts`
- Coordonnées et faits généraux : `src/data/property.ts`
- Chambres : `src/data/rooms.ts` (`published: false` retire la fiche et ses liens)
- Liens Booking et Airbnb, identifiants des chambres : `src/data/bookingLinks.ts`
- Le Carnet et la page bienvenue : `src/data/guide.ts`
- Avis et notes du bandeau d'accueil : `src/data/reviews.ts` (mettre à jour `ratingsChecked` avec les notes)
- Blog : copier `src/journal/modele.md`, écrire, puis passer `draft: false`. Pages, lien de pied de page et sitemap apparaissent alors seuls

## Environnements
| Branche | Environnement Vercel | Indexation |
|---|---|---|
| `preproduction` | Preview | Toujours `noindex` |
| `main` | Production | `noindex` jusqu'à `INDEXABLE=true` |

Les réglages sont dans `vercel.json`. Aucune variable n'est nécessaire avant l'ouverture ; `SITE_URL`, `INDEXABLE` et `GA4_ID` se renseignent alors pour la production uniquement. Le build refuse l'indexation tant que des informations obligatoires manquent.

## Calendriers iCal (phase 2, non développée)
Rien n'est branché et le site n'affiche aucune disponibilité. Le contrat de données est dans `src/lib/availability.ts`.
1. Exporter une adresse `.ics` par chambre et par plateforme, et la garder en secret serveur (`ICAL_BOOKING_LYS`…) : ces adresses révèlent les réservations.
2. Prévoir une fonction serveur qui lit les calendriers et ne renvoie que des nuits bloquées, sans nom ni référence.
3. Sans lecture récente réussie, l'état reste « inconnu ». Un calendrier libre ne garantit ni le prix ni la disponibilité : la plateforme confirme toujours.

## Mesure d'audience (préparée, inactive)
Tant que `GA4_ID` est vide, les pages ne contiennent ni script, ni bandeau, ni cookie. Renseigné, un bandeau demande l'accord avant tout chargement ; refuser est aussi simple qu'accepter.
Événements : `booking_click` (plateforme, chambre), `phone_click`, `directions_click` (lieu), `room_view`. Un clic vers une plateforme n'est pas une réservation. L'activation demande l'accord du propriétaire et la page de confidentialité.

## Sécurité des dépendances
`npm audit` ne signale rien. Le bloc `overrides` de `package.json` force des versions corrigées de trois dépendances de `svgo`, utilisées à la construction. Le retirer quand Astro les intégrera. Ne pas lancer `npm audit fix --force`.

## Logos
Dossier `logos/` : logo sombre, logo clair (fonds foncés) et icône, en SVG et PNG. Lettres vectorisées, aucune police à installer.

## Droits
Les textes, photographies et logos appartiennent à leurs auteurs. Leur présence dans ce dépôt n'autorise pas leur réutilisation. Plan : © contributeurs OpenStreetMap, ODbL.
