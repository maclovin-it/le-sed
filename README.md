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
| `npm run test:browser` | Tests dans Chrome : largeur, accessibilité, réservation, menus, sans JavaScript (après `build` ; `PART=1`, `2`, `3,4` ou `5,6` pour lancer les parties en parallèle) |
| `npm run qr` | QR codes du livret, une fois le domaine officiel connu (`SITE_URL`) |

## Modifier le site
- Textes : `src/content/fr.ts` et `src/content/en.ts`
- Coordonnées et faits généraux : `src/data/property.ts`
- Chambres : `src/data/rooms.ts` (`published: false` retire la fiche et ses liens)
- Liens Booking et Airbnb, identifiants des chambres : `src/data/bookingLinks.ts`
- Le Carnet et le livret d'accueil : `src/data/guide.ts` ; distances : `src/data/travel.ts` ; séjours : `src/data/trips.ts`
- Fonds de la carte : `node scripts/prepare-map.mjs` (IGN), à relancer seulement si le cadrage change
- Avis et notes du bandeau d'accueil : `src/data/reviews.ts` (mettre à jour `ratingsChecked` avec les notes) ; `REVIEWS=off` les masque partout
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
Événements : `consultation_chambre`, `selection_chambre`, `recherche_disponibilites`, `clic_booking`, `clic_airbnb`, `clic_telephone`, `clic_itineraire`, `consultation_carnet`, `partage_carnet`, `partage_livret`. Aucune donnée personnelle. Un clic vers une plateforme n'est pas une réservation. L'activation demande l'accord du propriétaire et la page de confidentialité.

## Sécurité
`vercel.json` limite les pages aux fichiers du site (Content-Security-Policy). Google Analytics est prévu ; tout autre service doit y être ajouté. `npm run test:browser` applique les mêmes en-têtes.

`npm audit` ne signale rien. Le bloc `overrides` de `package.json` force des versions corrigées de trois dépendances de `svgo`, utilisées à la construction. Le retirer quand Astro les intégrera. Ne pas lancer `npm audit fix --force`.

## Logos
Dossier `logos/` : logo sombre, logo clair (fonds foncés) et icône, en SVG et PNG. Lettres vectorisées, aucune police à installer.

## Droits
Les textes, photographies et logos appartiennent à leurs auteurs. Leur présence dans ce dépôt n'autorise pas leur réutilisation. Plan du centre : © contributeurs OpenStreetMap, ODbL. Carte du Carnet : IGN, BD TOPO, Licence Ouverte 2.0.
