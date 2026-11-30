import { HomeClient } from './_home/HomeClient';
import { CityLinkHub } from '@/components/CityLinkHub';

/**
 * The home page, now a SERVER component.
 *
 * It renders almost nothing itself. The point of the split is that the two
 * halves have opposite needs: the interactive half has to run in the browser,
 * and the link hub has to exist in the HTML before any JavaScript does. A
 * `'use client'` file cannot hold a server component, so the route file had to
 * become the server one and the interactive part had to move down a level.
 */
export default function HomePage() {
  return (
    <>
      <HomeClient />
      <CityLinkHub />
    </>
  );
}
