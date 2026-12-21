import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site-config';
import { toSlug } from '@/components/MangaCard';

export const revalidate = 86400; // 24 hours

const STATIC_PATHS = [
  '/',
  '/browse',
  '/trending',
  '/completed',
  '/korean',
  '/japanese',
  '/chinese',
  '/about',
  '/faq',
  '/contact',
  '/dmca',
  '/privacy',
  '/terms',
];

async function fetchSeriesSlugs(limit: number): Promise<string[]> {
  const slugs: string[] = [];
  const perPage = 50;
  const maxPages = Math.ceil(limit / perPage);

  for (let page = 1; page <= maxPages && slugs.length < limit; page++) {
    try {
      const res = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `query ($page: Int, $perPage: Int) {
            Page(page: $page, perPage: $perPage) {
              media(type: MANGA, sort: POPULARITY_DESC, isAdult: false) {
                title { english romaji }
              }
            }
          }`,
          variables: { page, perPage },
        }),
        next: { revalidate: 86400 },
      });
      if (!res.ok) break;
      const json = await res.json();
      const media = json?.data?.Page?.media || [];
      if (media.length === 0) break;
      for (const m of media) {
        const title = m?.title?.english || m?.title?.romaji;
        if (title) slugs.push(toSlug(title));
        if (slugs.length >= limit) break;
      }
    } catch {
      break;
    }
  }
  return Array.from(new Set(slugs)).slice(0, limit);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === '/' || path === '/browse' ? 'daily' : 'weekly',
    priority: path === '/' ? 1.0 : 0.8,
  }));

  const remaining = Math.max(0, 2000 - staticEntries.length);
  const slugs = await fetchSeriesSlugs(remaining);
  const seriesEntries: MetadataRoute.Sitemap = slugs.map((slug) => ({
    url: `${SITE_URL}/series/${encodeURIComponent(slug)}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.7,
  }));

  return [...staticEntries, ...seriesEntries].slice(0, 2000);
}
