import Link from 'next/link';
import { Flame, Sparkles, Zap, ShieldCheck, ArrowRight } from 'lucide-react';
import MangaCard, { toSlug } from '@/components/MangaCard';
import { getInitialCatalog } from '@/lib/catalog-ssr';
import { isExcludedFromDiscovery } from '@/lib/excludedSlugs';
import { prisma } from '@/lib/prisma';
import { buildMetadata } from '@/lib/seo';
import { SEO } from '@/lib/site-config';

export const revalidate = 3600; // 1 hour ISR; DB controls 24h LATEST & permanent KR/JP/CN

export const metadata = {
  ...buildMetadata({
    title: SEO.title,
    description: SEO.description,
    path: '/',
  }),
  title: { absolute: SEO.title },
};

type MangaItem = {
  id: string;
  title: string;
  cover?: string;
  latestChapter?: string;
  source?: string;
};

function SectionRow({
  title,
  href,
  items,
}: {
  title: string;
  href: string;
  items: MangaItem[];
}) {
  if (items.length === 0) return null;
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-bold text-white">{title}</h2>
        <Link href={href} className="text-sm font-semibold text-cyan-400 hover:text-cyan-300">
          View all →
        </Link>
      </div>
      <div className="grid grid-cols-4 gap-2.5 lg:grid-cols-10">
        {items.map((item, i) => (
          <div key={item.id} className={i >= 8 ? 'hidden lg:block' : ''}>
            <MangaCard {...item} />
          </div>
        ))}
      </div>
    </section>
  );
}

async function fetchCleanHomeSection(sort: string, country?: string): Promise<MangaItem[]> {
  const seen = new Set<string>();
  const items: MangaItem[] = [];
  for (let page = 1; page <= 3 && items.length < 10; page++) {
    const batch = await getInitialCatalog({ sort, country, page, perPage: 50 });
    if (!batch.length) break;
    for (const item of batch as MangaItem[]) {
      if (isExcludedFromDiscovery(item.title)) continue;
      const slug = toSlug(item.title);
      if (seen.has(slug)) continue;
      seen.add(slug);
      items.push(item);
      if (items.length >= 10) break;
    }
  }
  return items;
}

async function getSectionFromDb(
  section: 'LATEST' | 'KR' | 'JP' | 'CN',
  sort: string,
  country?: string
): Promise<MangaItem[]> {
  try {
    const cached = await prisma.homeSectionCache.findMany({
      where: { section },
      orderBy: { position: 'asc' },
      take: 10,
    });

    const isLatestExpired =
      section === 'LATEST' &&
      cached.length > 0 &&
      Date.now() - new Date(cached[0].updatedAt).getTime() > 24 * 60 * 60 * 1000;

    const cleanCached = cached.filter((c) => !isExcludedFromDiscovery(c.title));

    if (!isLatestExpired && cleanCached.length === 10 && cleanCached.length === cached.length) {
      return cleanCached.map((c) => ({
        id: c.mangaId,
        title: c.title,
        cover: c.cover || undefined,
        latestChapter: c.latestChapter || undefined,
      }));
    }

    const fresh = await fetchCleanHomeSection(sort, country);
    if (fresh.length > 0) {
      await prisma.homeSectionCache.deleteMany({ where: { section } });
      await prisma.homeSectionCache.createMany({
        data: fresh.map((item: MangaItem, idx: number) => ({
          section,
          mangaId: item.id,
          title: item.title,
          cover: item.cover || null,
          latestChapter: item.latestChapter || null,
          position: idx,
        })),
      });
    }
    return fresh;
  } catch {
    return fetchCleanHomeSection(sort, country);
  }
}

export default async function HomePage() {
  const [latest, korean, japanese, chinese] = await Promise.all([
    getSectionFromDb('LATEST', 'TRENDING_DESC'),
    getSectionFromDb('KR', 'POPULARITY_DESC', 'KR'),
    getSectionFromDb('JP', 'POPULARITY_DESC', 'JP'),
    getSectionFromDb('CN', 'POPULARITY_DESC', 'CN'),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] p-5 sm:p-12">
        <div className="relative max-w-2xl space-y-3 sm:space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            mangastream.pro · English Edition
          </span>
          <h1 className="text-2xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Read English Manga &amp; Manhwa{' '}
            <span className="text-cyan-400">In Crisp HD</span>
          </h1>
          <p className="text-sm sm:text-lg text-slate-300 leading-relaxed">
            Pick up your favorite series, read clean English chapters, and keep your bookmarks synced across your phone and desktop.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/browse"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 sm:px-5 sm:py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
            >
              Explore Catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/trending"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-2.5 sm:px-5 sm:py-3 text-sm font-semibold text-slate-100 transition hover:border-cyan-500/50 hover:bg-slate-800"
            >
              <Flame className="h-4 w-4 text-cyan-400" />
              Popular Now
            </Link>
          </div>
        </div>
      </section>

      <SectionRow title="Latest Releases" href="/browse" items={latest} />
      <SectionRow title="Korean Manhwa" href="/korean" items={korean} />
      <SectionRow title="Japanese Manga" href="/japanese" items={japanese} />
      <SectionRow title="Chinese Manhua" href="/chinese" items={chinese} />

      {/* Value Props */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-5 space-y-2">
          <Zap className="h-5 w-5 text-cyan-400" />
          <h2 className="font-bold text-white">Fast Chapter Loading</h2>
          <p className="text-sm text-slate-400">
            Pages load smoothly whether you read in vertical strip mode or one page at a time.
          </p>
        </div>
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-5 space-y-2">
          <Sparkles className="h-5 w-5 text-cyan-400" />
          <h2 className="font-bold text-white">English Titles Only</h2>
          <p className="text-sm text-slate-400">
            Find action, fantasy, romance, and murim series with clean English titles and chapter lists.
          </p>
        </div>
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-5 space-y-2">
          <ShieldCheck className="h-5 w-5 text-cyan-400" />
          <h2 className="font-bold text-white">Saved Library &amp; History</h2>
          <p className="text-sm text-slate-400">
            Bookmark the series you follow and jump back to the exact chapter you left off on.
          </p>
        </div>
      </section>
    </div>
  );
}
