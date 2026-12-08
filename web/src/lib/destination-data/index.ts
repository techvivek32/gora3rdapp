/**
 * Every destination, assembled from the regional files.
 *
 * See ./README.md for what belongs here, why `from` is short, and the rules
 * the prose follows.
 */
import { ANDHRA_TELANGANA } from './andhra-telangana';
import { CENTRAL } from './central';
import { EAST } from './east';
import { GOA_WEST_COAST } from './goa-west-coast';
import { GUJARAT } from './gujarat';
import { HIMACHAL } from './himachal';
import { JAMMU_LADAKH } from './jammu-ladakh';
import { KERALA_KARNATAKA } from './kerala-karnataka';
import { MAHARASHTRA } from './maharashtra';
import { NORTHEAST } from './northeast';
import { PUNJAB_HARYANA } from './punjab-haryana';
import { RAJASTHAN } from './rajasthan';
import { TAMIL_NADU } from './tamil-nadu';
import { UTTARAKHAND } from './uttarakhand';
import { UTTAR_PRADESH } from './uttar-pradesh';
import { DESTINATION_SETS, type DestinationSet } from './sets';
import {
  resolveDestination,
  type Destination,
  type DestinationSetId,
  type ResolvedDestination,
} from './types';

export const DESTINATIONS: Destination[] = [
  ...GUJARAT,
  ...RAJASTHAN,
  ...MAHARASHTRA,
  ...CENTRAL,
  ...UTTAR_PRADESH,
  ...UTTARAKHAND,
  ...HIMACHAL,
  ...JAMMU_LADAKH,
  ...PUNJAB_HARYANA,
  ...EAST,
  ...NORTHEAST,
  ...GOA_WEST_COAST,
  ...TAMIL_NADU,
  ...KERALA_KARNATAKA,
  ...ANDHRA_TELANGANA,
];

export const RESOLVED_DESTINATIONS: ResolvedDestination[] =
  DESTINATIONS.map(resolveDestination);

const BY_SLUG = new Map(RESOLVED_DESTINATIONS.map((d) => [d.slug, d]));

/**
 * Two slugs for one place would publish two competing pages, and the duplicate
 * would be the kind of thing nobody notices for months. Caught at module load
 * so a bad merge fails the build rather than the ranking.
 */
if (BY_SLUG.size !== RESOLVED_DESTINATIONS.length) {
  const seen = new Set<string>();
  const dupes = RESOLVED_DESTINATIONS.filter((d) => !seen.add(d.slug)).map((d) => d.slug);
  throw new Error(`Duplicate destination slug(s): ${dupes.join(', ')}`);
}

/** The destination for a slug, or undefined when the slug is an ordinary city. */
export function destinationBySlug(slug: string): ResolvedDestination | undefined {
  return BY_SLUG.get(slug);
}

/** True when this slug has curated destination editorial. */
export function isDestinationSlug(slug: string): boolean {
  return BY_SLUG.has(slug);
}

/**
 * The canonical sets, with their members resolved.
 *
 * A set listing a slug that no destination defines would render a set page
 * with a hole in it — "the 12 Jyotirlingas" showing eleven. The throw below
 * makes that a build failure. It also checks the reverse: a destination that
 * declares itself in a set the set does not list, which is how a member goes
 * missing from an itinerary while still looking correct on its own page.
 */
export interface ResolvedSet extends Omit<DestinationSet, 'members'> {
  members: ResolvedDestination[];
}

export const RESOLVED_SETS: ResolvedSet[] = DESTINATION_SETS.map((set) => {
  const missing = set.members.filter((slug) => !BY_SLUG.has(slug));
  if (missing.length) {
    throw new Error(`Set "${set.id}" lists unknown destination(s): ${missing.join(', ')}`);
  }

  const listed = new Set(set.members);
  const claiming = RESOLVED_DESTINATIONS.filter((d) => d.sets?.includes(set.id)).map((d) => d.slug);
  const unlisted = claiming.filter((slug) => !listed.has(slug));
  if (unlisted.length) {
    throw new Error(
      `Destination(s) ${unlisted.join(', ')} claim set "${set.id}" but are not in its members list`,
    );
  }

  return {
    ...set,
    // The declared order, not alphabetical — it is the order of the yatra.
    members: set.members.map((slug) => BY_SLUG.get(slug) as ResolvedDestination),
  };
});

const SET_BY_ID = new Map(RESOLVED_SETS.map((s) => [s.id, s]));

export function resolvedSet(id: string): ResolvedSet | undefined {
  return SET_BY_ID.get(id as DestinationSetId);
}

/** The sets a destination belongs to, for its own page. */
export function setsOf(d: Pick<ResolvedDestination, 'sets'>): ResolvedSet[] {
  if (!d.sets?.length) return [];
  return d.sets.map((id) => SET_BY_ID.get(id)).filter((s): s is ResolvedSet => Boolean(s));
}

export { DESTINATION_SETS } from './sets';
export type { DestinationSet } from './sets';
export {
  DESTINATION_KIND_HEADING,
  DESTINATION_KIND_LABEL,
  DESTINATION_KIND_ORDER,
  TRADITION_LABEL,
} from './types';
export type {
  Destination,
  DestinationKind,
  DestinationSetId,
  ResolvedDestination,
  Tradition,
} from './types';
