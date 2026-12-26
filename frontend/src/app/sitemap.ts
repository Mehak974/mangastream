import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site-config';
import { toSlug } from '@/components/MangaCard';

export const dynamic = 'force-dynamic';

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

import fs from 'fs';
import path from 'path';

async function fetchSeriesSlugs(limit: number): Promise<string[]> {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), 'meta_slugs.json'), 'utf8');
    const slugs = JSON.parse(raw);
    return Array.isArray(slugs) ? slugs.slice(0, limit) : [];
  } catch {
    return [];
  }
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
