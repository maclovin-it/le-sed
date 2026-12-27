import { content } from '~/content';
import { property } from '~/data/property';
import type { Room } from '~/data/rooms';
import type { Lang } from './i18n';
import { siteUrl } from './publication';

/** Chambre en schema.org : uniquement des faits confirmés et visibles sur la fiche. Ni prix, ni note, ni disponibilité. */
export const roomJsonLd = (room: Room, lang: Lang, canonical: string | null) => {
  const c = content[lang];
  return {
    '@context': 'https://schema.org',
    '@type': 'Accommodation',
    name: `${room.name} – ${property.name}`,
    description: c.room[room.slug].meta.description,
    ...(canonical && { url: canonical }),
    ...(room.surface.value && { floorSize: { '@type': 'QuantitativeValue', value: room.surface.value, unitCode: 'MTK' } }),
    ...(room.capacity.value && { occupancy: { '@type': 'QuantitativeValue', maxValue: room.capacity.value, unitCode: 'C62' } }),
    ...(property.stairsOnly.value && { floorLevel: '1' }),
    ...(room.amenities.value && {
      amenityFeature: room.amenities.value.map((a) => ({ '@type': 'LocationFeatureSpecification', name: c.amenities[a], value: true })),
    }),
    containedInPlace: { '@type': 'LodgingBusiness', name: property.name, ...(siteUrl && { '@id': `${siteUrl}/#lodging` }) },
  };
};
