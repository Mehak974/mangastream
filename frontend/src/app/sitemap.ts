import fs from 'fs';
import path from 'path';
import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site-config';
import { isBlockedManga } from '@/lib/dmcaBlacklist';

export const revalidate = 3600;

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

const JUNK_SLUGS = new Set(['slug-name', 'browse', 'full-book', 'got-it', 'passing', 'pervert']);
const NSFW_SLUG_REGEX =
  /\b(fuck|fucked|fucking|porn|porno|hentai|milf|milfs|bdsm|ntr|ntrevenge|ntrver|sex|sexy|sexual|cum|pussy|anal|loli|slutt|slutty|vibrator|brothel|erotic|ecchi|echi|eroge|wincest|incest|saimin|hypnotic|breeder|breeding|netorare|netora|oppai|bakunyuu|mesugaki|mesuiki|nikubenki|chinchin|otintin|nyotai|nyotaika|papakatsu|marshmallowecchi|nuki|shiboritoranaide|houkei|roshutsu|yokujou|kankin|dosaekbuin|amkeosgyomijiok|eumnanchimgong|bl-in-wonderland|maou-uke-bl|nakeru-bl|yami-bl|dame-bl|retro-bl|akuyaku-bl|mesuiki-bl|depravity|bitch|playboy|harem-cult|harem-end|zettai-harem|mijis-harem|adult-storytime|explicit|bondage|doms-want-to-submit|heat-alert|dirty-vibration|dirty-docking|milkers|working-you-hard|salty-lust|my-pink-is-overflowing|ladies-on-top|kitty-in-heat|dear-sex-friend|sex-sports|twin-milf|city-milfs|ero-gal|ero-rom|chijuu-kindanshou|seishoriyou|shnd-ero|ninkatsu|doukyo-suru|zetsurin|ichaicha|jusei-catalog|dakeru-kimi|sadistic|gurolism)\b/i;

function isCleanSitemapSlug(slug: unknown): slug is string {
  if (typeof slug !== 'string') return false;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return false;
  if (slug.length < 3 || /^\d+$/.test(slug)) return false;
  if (JUNK_SLUGS.has(slug)) return false;
  if (isBlockedManga(slug)) return false;
  if (NSFW_SLUG_REGEX.test(slug)) return false;
  return true;
}

async function fetchSeriesSlugs(limit: number): Promise<string[]> {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), 'meta_slugs.json'), 'utf8');
    const slugs = JSON.parse(raw);
    if (!Array.isArray(slugs)) return [];
    const seen = new Set<string>();
    const clean: string[] = [];
    for (const slug of slugs) {
      if (!isCleanSitemapSlug(slug) || seen.has(slug)) continue;
      seen.add(slug);
      clean.push(slug);
      if (clean.length >= limit) break;
    }
    return clean;
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified: now,
    changeFrequency: p === '/' || p === '/browse' ? 'daily' : 'weekly',
    priority: p === '/' ? 1.0 : 0.8,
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
