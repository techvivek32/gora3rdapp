/**
 * The places people travel *to* that are not in the app's city list.
 *
 * This is a barrel. The data itself lives in `./destination-data`, split by
 * region, because one file holding a hundred and fifty hand-written entries is
 * a file nobody can review. Everything that imported `@/lib/destinations`
 * before the split still works, which is the point of keeping it.
 *
 * Start at `destination-data/README.md`: it covers what belongs in the list,
 * why the `from` feeder lists are deliberately short, and the rules the prose
 * follows.
 */
export {
  DESTINATIONS,
  DESTINATION_KIND_HEADING,
  DESTINATION_KIND_LABEL,
  DESTINATION_KIND_ORDER,
  DESTINATION_SETS,
  RESOLVED_DESTINATIONS,
  RESOLVED_SETS,
  TRADITION_LABEL,
  destinationBySlug,
  isDestinationSlug,
  resolvedSet,
  setsOf,
} from './destination-data';

export type {
  Destination,
  DestinationKind,
  DestinationSet,
  DestinationSetId,
  ResolvedDestination,
  ResolvedSet,
  Tradition,
} from './destination-data';
