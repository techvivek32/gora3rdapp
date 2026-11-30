'use client';

import { apiGet } from './api';
import type { Geo } from './types';

/**
 * A place name turned into a place the fare engine can price.
 *
 * `PlaceInput` does this when a visitor picks a suggestion; this does it for a
 * name that arrived in a link, so a trip handed over from a route page lands in
 * the form already costed rather than as two words the visitor has to re-pick.
 *
 * The same two calls, in the same order, as the picker: autocomplete for a
 * place id, then details for the coordinates. The first prediction is taken —
 * acceptable here and nowhere else, because the input is not something a person
 * half-typed, it is a city name this site generated itself.
 *
 * Null on any failure, and that is deliberate rather than falling back to the
 * bare name: without a lat/lng the road distance cannot be fetched, so a
 * "resolved" place with no coordinates would travel through the form and die at
 * the results page. The caller keeps the name in the field, the form's own
 * validation then asks the visitor to pick it from the suggestions, and they
 * see one ordinary prompt instead of a fare that never arrives.
 */
export async function resolvePlace(name: string): Promise<Geo | null> {
  const input = name.trim();
  if (!input) return null;
  try {
    const preds = await apiGet<{ predictions?: Array<{ placeId?: string; description?: string }> }>(
      '/places/autocomplete',
      { input },
    );
    const first = preds?.predictions?.[0];
    if (!first?.placeId) return null;

    const d = await apiGet<{ address?: string; lat?: number; lng?: number; city?: string }>(
      '/places/details',
      { placeId: first.placeId },
    );
    const lat = Number(d?.lat);
    const lng = Number(d?.lng);
    if (!lat || !lng) return null;

    return {
      address: d?.address || first.description || input,
      lat,
      lng,
      city: d?.city || undefined,
    };
  } catch {
    return null;
  }
}
