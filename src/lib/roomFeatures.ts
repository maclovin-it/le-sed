import { content } from '~/content';
import { property } from '~/data/property';
import { mainAmenities, type Amenity, type Room } from '~/data/rooms';
import type { Lang } from './i18n';

export interface Feature { key: string; label: string; value: string }

/** Ne renvoie que les caractéristiques confirmées ; un fait à `null` disparaît de l'interface. */
export function roomFeatures(room: Room, lang: Lang): Feature[] {
  const c = content[lang];
  const l = c.room.labels;
  const out: Feature[] = [];
  const add = (key: keyof typeof l, value: string | number | boolean | null | undefined) => {
    if (typeof value === 'string' && value) out.push({ key, label: l[key], value });
  };
  add('capacity', room.capacity.value && c.room.guests.replace('%', String(room.capacity.value)));
  add('surface', room.surface.value && `${room.surface.value}\u00a0m²`);
  add('outlook', room.outlook.value && c.outlook[room.outlook.value]);
  add('beds', room.beds.value && [c.beds[room.beds.value], room.bedSize.value].filter(Boolean).join(', '));
  add('bathroom', property.privateBathrooms.value && [c.bathroom, room.bathroom.value && c.bathrooms[room.bathroom.value]].filter(Boolean).join(', '));
  add('floor', property.stairsOnly.value && l.floorValue);
  add('wifi', property.wifi.value && l.wifiValue);
  add('parking', property.freeParkingNearby.value && l.parkingValue);
  return out;
}

/** Colonnes du comparatif : seulement si les quatre chambres sont renseignées ; un point commun à toutes n'y figure pas. */
export function compare(rooms: Room[], lang: Lang) {
  const rows = rooms.map((room) => ({ room, features: roomFeatures(room, lang) }));
  const keys = ['capacity', 'surface', 'outlook', 'beds', 'bathroom'].filter((key) => {
    // Tant qu'une salle de bains reste à préciser, la colonne laisserait croire à une différence.
    if (key === 'bathroom' && rooms.some((r) => r.bathroom.value === null)) return false;
    const values = rows.map((r) => r.features.find((f) => f.key === key)?.value);
    return values.every(Boolean) && (key === 'capacity' || key === 'surface' || new Set(values).size > 1);
  });
  return { columns: keys.map((key) => rows[0]!.features.find((f) => f.key === key)!), rows };
}

/** Équipements confirmés d'une chambre : les principaux, avec pictogramme, puis les autres. */
export function roomAmenities(room: Room, lang: Lang) {
  const c = content[lang];
  const has = room.amenities.value ?? [];
  const main = mainAmenities.filter((a) => has.includes(a));
  const label = (a: Amenity) => c.amenities[a];
  return {
    main: [
      ...(property.wifi.value ? [{ icon: 'wifi' as const, label: c.room.labels.wifiValue }] : []),
      ...(property.privateBathrooms.value ? [{ icon: 'bathroom' as const, label: c.room.labels.bathroomShort }] : []),
      ...main.map((a) => ({ icon: a, label: label(a) })),
    ],
    more: has.filter((a) => !(mainAmenities as readonly string[]).includes(a)).map(label),
  };
}
