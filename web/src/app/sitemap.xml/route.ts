import { indexXml, sitemapFiles, XML_HEADERS } from '@/lib/sitemap-plan';

/**
 * `/sitemap.xml` — a sitemap **index**, not a list of pages.
 *
 * This used to be Next's `app/sitemap.ts`, which can only emit a `urlset` and
 * so could never grow past 50,000 URLs. There are 77,006 route pages, so the
 * file had to become an index pointing at the real ones. `robots.txt` already
 * points here and needs no change: an index is exactly what a search engine
 * expects to find at this address.
 */
export const revalidate = 86400;

export async function GET() {
  const files = await sitemapFiles();
  return new Response(indexXml(files, new Date()), { headers: XML_HEADERS });
}
