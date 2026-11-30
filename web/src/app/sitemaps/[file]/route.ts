import { coreEntries, routeEntries, sitemapFiles, urlsetXml, XML_HEADERS } from '@/lib/sitemap-plan';

/**
 * The sitemap files the index at `/sitemap.xml` points to.
 *
 * `/sitemaps/core.xml`      home, sections, 278 cities, 35 states
 * `/sitemaps/routes-0.xml`  the first 25,000 route pages
 * `/sitemaps/routes-1.xml`  the next 25,000, and so on
 *
 * Generated from the live city list, so adding a city in the admin panel adds
 * its pages here on the next revalidation without anyone editing a file.
 */
export const revalidate = 86400;

/**
 * Built ahead of time so a crawler never waits on one of these, and so an
 * unknown file name is a real 404 rather than a generated empty sitemap.
 */
export const dynamicParams = false;

export async function generateStaticParams(): Promise<Array<{ file: string }>> {
  return (await sitemapFiles()).map((file) => ({ file }));
}

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;

  if (file === 'core.xml') {
    return new Response(urlsetXml(await coreEntries()), { headers: XML_HEADERS });
  }

  const match = /^routes-(\d+)\.xml$/.exec(file);
  if (match) {
    const entries = await routeEntries(Number(match[1]));
    if (entries) return new Response(urlsetXml(entries), { headers: XML_HEADERS });
  }

  return new Response('Not found', { status: 404 });
}
