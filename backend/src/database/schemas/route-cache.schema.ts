import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RouteCacheDocument = RouteCache & Document;

/**
 * Road distance between two fixed points, remembered forever.
 *
 * This exists because of the website. Every route page — and there are 77,006
 * possible ones — needs a real driving distance, and without this every page
 * view and every crawl of one was a fresh Google Directions call. Letting a
 * search engine walk the whole set would have been tens of thousands of calls
 * repeated every time a cache expired somewhere, which is a bill nobody
 * approved.
 *
 * Three decisions worth knowing:
 *
 *  - **No expiry.** The distance between two city centres is not a figure that
 *    changes. A new bypass might move it by a few kilometres in a few years;
 *    weighed against paying for the same answer repeatedly, that is the right
 *    trade. Delete a row to force a refresh.
 *
 *  - **The key is the two points sorted**, so Jodhpur→Udaipur and
 *    Udaipur→Jodhpur share one row. Real road distances differ between the two
 *    directions by well under a percent (measured: 263 km against 264 km), and
 *    sharing halves the number of calls this cache can ever make.
 *
 *  - **Toll is stored separately and lazily.** It comes from the Routes API,
 *    which is a second and dearer call, so the long tail of route pages never
 *    asks for it. `tollInr: -1` means "nobody has asked yet", which is
 *    different from a genuine zero.
 *
 * Only `/places/route-summary` reads or writes this. The app's own
 * `/places/route` — which returns live geometry and turn-by-turn steps for
 * navigation — is deliberately left uncached and untouched.
 */
@Schema({ timestamps: true, collection: 'routeCache' })
export class RouteCache {
  /**
   * "lat,lng|lat,lng", four decimals, the two points in sorted order.
   *
   * `unique` builds the index on its own — adding `index: true` as well is
   * what produces the "Duplicate schema index" warnings already in this
   * project's startup log, so it is deliberately not here.
   */
  @Prop({ required: true, unique: true })
  key: string;

  @Prop({ required: true })
  distanceKm: number;

  @Prop({ default: 0 })
  durationSeconds: number;

  /** INR, or -1 when the toll has never been requested for this pair. */
  @Prop({ default: -1 })
  tollInr: number;

  /** How many times this row has saved a Google call. Useful when judging spend. */
  @Prop({ default: 0 })
  hits: number;
}

export const RouteCacheSchema = SchemaFactory.createForClass(RouteCache);
