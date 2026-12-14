import Link from 'next/link';
import { buildMetadata } from '@/lib/seo';
import { toSlug } from '@/components/MangaCard';

export const revalidate = 86400;

export const metadata = buildMetadata({
  title: 'Sitemap — Popular Manga & Manhwa',
  description: 'Browse the most popular English manga, manhwa, and webtoon series on MangaStream.pro.',
  path: '/sitemap',
});

const MAIN_PAGES = [
  { href: '/', label: 'Home' },
  { href: '/browse', label: 'Catalogue' },
  { href: '/trending', label: 'Popular' },
  { href: '/completed', label: 'Completed' },
  { href: '/korean', label: 'Korean Manhwa' },
  { href: '/japanese', label: 'Japanese Manga' },
  { href: '/chinese', label: 'Chinese Manhua' },
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
  { href: '/dmca', label: 'DMCA' },
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Service' },
];

async function getPopularSeries(limit = 487): Promise<{ title: string; slug: string }[]> {
  const results: { title: string; slug: string }[] = [];
  const seen = new Set<string>();
  const perPage = 50;
  const maxPages = Math.ceil(limit / perPage);

  for (let page = 1; page <= maxPages && results.length < limit; page++) {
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
        if (!title) continue;
        const slug = toSlug(title);
        if (!seen.has(slug)) {
          seen.add(slug);
          results.push({ title, slug });
        }
        if (results.length >= limit) break;
      }
    } catch {
      break;
    }
  }
  return results;
}

export default async function SitemapPage() {
  const popular = await getPopularSeries(487);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
      <div className="space-y-2 border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-extrabold text-white">MangaStream Sitemap</h1>
        <p className="text-sm text-slate-400">
          Direct links to all main sections and the most popular English series on mangastream.pro.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-cyan-400">Main Pages</h2>
        <div className="flex flex-wrap gap-2">
          {MAIN_PAGES.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300"
            >
              {p.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-cyan-400">
          Most Popular Series ({popular.length})
        </h2>
        <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {popular.map((item) => (
            <Link
              key={item.slug}
              href={`/series/${encodeURIComponent(item.slug)}`}
              className="truncate rounded-lg border border-slate-800/70 bg-slate-900/40 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300 transition"
            >
              {item.title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
