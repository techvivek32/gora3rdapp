/**
 * The shape of a destination, and the vocabulary the pages group them by.
 *
 * Split out of the data files so that adding a region never touches the type
 * and adding a type never reopens a four-thousand-line list.
 */
import { slugify } from '../seo';

/**
 * What kind of place it is — not which faith it belongs to. A Jain temple and
 * a Shiva temple are both `temple`; what separates them is `tradition`.
 *
 * Kept this way because the two answer different questions. A visitor
 * browsing wants "hill stations"; a visitor searching wants "Jain temples in
 * Rajasthan". Folding them into one field would serve neither.
 */
export type DestinationKind =
  | 'temple'
  | 'pilgrimage'
  | 'hill'
  | 'beach'
  | 'heritage'
  | 'wildlife'
  | 'nature';

export type Tradition = 'hindu' | 'jain' | 'sikh' | 'buddhist' | 'sufi' | 'christian';

/**
 * The canonical collections.
 *
 * These are the single biggest reason this file exists. "12 jyotirlinga tour
 * by car", "char dham yatra taxi", "ashtavinayak darshan one day" are searches
 * with an entire multi-day hire behind them, and no individual temple page can
 * answer one — the query is about the *set*. Each gets its own page at
 * `/destinations/[set]`, and membership is declared here so a set can never
 * silently lose a member or list one twice.
 */
export type DestinationSetId =
  | 'jyotirlinga'
  | 'char-dham'
  | 'chota-char-dham'
  | 'sapta-puri'
  | 'shakti-peetha'
  | 'ashtavinayak'
  | 'pancha-bhoota'
  | 'arupadai-veedu'
  | 'navagraha'
  | 'pancha-kedar'
  | 'sikh-takht'
  | 'buddhist-circuit'
  | 'jain-tirth'
  | 'braj';

export interface Destination {
  /** Display name, and the first half of the geocoder query. */
  name: string;
  state: string;
  /** Overrides the slug derived from the name. Needed more often than you would
   *  think: `pali` is already a city in Rajasthan, and Tripura's Udaipur
   *  collides with Rajasthan's. */
  slug?: string;
  kind: DestinationKind;
  /** Omitted where it is not a religious site at all, like a hill station. */
  tradition?: Tradition;
  /** The canonical sets this place belongs to. */
  sets?: DestinationSetId[];
  /** A few words for a card and for the meta description. */
  knownFor: string;
  /** Two to four sentences of real editorial. See the rules in ./README. */
  blurb: string;
  /** When to go, in plain words. Omitted where the place is all-year. */
  bestTime?: string;
  /** Slugs of the cities whose routes to here are worth advertising. */
  from: string[];
}

/** A destination with its slug resolved once, so every lookup agrees. */
export interface ResolvedDestination extends Destination {
  slug: string;
}

/**
 * Resolves the slug and cleans the feeder list.
 *
 * The cleaning is not cosmetic. `from` is written with shared consts — `GUJ`,
 * `TN_SOUTH`, `PUNJAB` — because that is what keeps a hundred and fifty
 * entries readable, and two consequences fall out of it every time:
 *
 *  - **The place lists itself.** Varanasi is in `UP_EAST`, Amritsar is in
 *    `PUNJAB`, Tirupati is in `AP_RAYALASEEMA`. Left in, each would publish a
 *    `/cabs/varanasi-to-varanasi` link on its own page.
 *  - **Origins repeat.** `GUJ` and `SAURASHTRA` share Rajkot and Bhavnagar,
 *    so Somnath listed both twice and rendered the link twice.
 *
 * Both are the kind of thing an author cannot be expected to hold in their
 * head while writing prose, so they are fixed here rather than policed in
 * review. Order is preserved: the first mention of a city wins, which keeps
 * the nearest and most obvious origins at the top of the rendered list.
 */
export const resolveDestination = (d: Destination): ResolvedDestination => {
  const slug = d.slug || slugify(d.name);
  const seen = new Set<string>([slug]);
  return {
    ...d,
    slug,
    from: d.from.filter((f) => !seen.has(f) && seen.add(f)),
  };
};

export const DESTINATION_KIND_LABEL: Record<DestinationKind, string> = {
  temple: 'Temple',
  pilgrimage: 'Pilgrimage',
  hill: 'Hill station',
  beach: 'Beach',
  heritage: 'Heritage site',
  wildlife: 'Wildlife',
  nature: 'Nature',
};

/** Plural headings for the hub page, grouped in a deliberate order. */
export const DESTINATION_KIND_ORDER: DestinationKind[] = [
  'temple',
  'pilgrimage',
  'hill',
  'heritage',
  'wildlife',
  'beach',
  'nature',
];

export const DESTINATION_KIND_HEADING: Record<DestinationKind, string> = {
  temple: 'Temples',
  pilgrimage: 'Pilgrimage towns',
  hill: 'Hill stations',
  beach: 'Beaches and coast',
  heritage: 'Forts and heritage sites',
  wildlife: 'Wildlife and national parks',
  nature: 'Natural landmarks',
};

export const TRADITION_LABEL: Record<Tradition, string> = {
  hindu: 'Hindu',
  jain: 'Jain',
  sikh: 'Sikh',
  buddhist: 'Buddhist',
  sufi: 'Sufi',
  christian: 'Christian',
};
