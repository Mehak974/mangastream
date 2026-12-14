'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Flame, Sparkles, Zap, ShieldCheck, ArrowRight } from 'lucide-react';
import MangaCard from '@/components/MangaCard';

type MangaItem = {
  id: string;
  title: string;
  cover?: string;
  latestChapter?: string;
  source?: string;
};

function mapMedia(data: { media?: Record<string, string>[] }): MangaItem[] {
  const list = Array.isArray(data?.media) ? data.media : [];
  return list.slice(0, 10).map((m) => ({
    id: String(m.id),
    title: m.title || m.t || 'Untitled',
    cover: m.cover,
    latestChapter: m.latestChapter || m.ch,
    source: m.source,
  }));
}

function SectionRow({
  title,
  href,
  items,
  loading,
}: {
  title: string;
  href: string;
  items: MangaItem[];
  loading: boolean;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-bold text-white">{title}</h2>
        <Link href={href} className="text-sm font-semibold text-cyan-400 hover:text-cyan-300">
          View all →
        </Link>
      </div>
      {loading ? (
        <div className="grid grid-cols-4 gap-2.5 lg:grid-cols-10">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className={`aspect-[2/3] animate-pulse rounded-lg bg-slate-800/70 ${i >= 8 ? 'hidden lg:block' : ''}`}
            />
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-4 gap-2.5 lg:grid-cols-10">
          {items.map((item, i) => (
            <div key={item.id} className={i >= 8 ? 'hidden lg:block' : ''}>
              <MangaCard {...item} />
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export default function HomePage() {
  const [latest, setLatest] = useState<MangaItem[]>([]);
  const [korean, setKorean] = useState<MangaItem[]>([]);
  const [japanese, setJapanese] = useState<MangaItem[]>([]);
  const [chinese, setChinese] = useState<MangaItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/manga/browse?sort=ID_DESC&page=1').then((r) => (r.ok ? r.json() : {})),
      fetch('/api/manga/browse?countryOfOrigin=KR&sort=ID_DESC&page=1').then((r) => (r.ok ? r.json() : {})),
      fetch('/api/manga/browse?countryOfOrigin=JP&sort=ID_DESC&page=1').then((r) => (r.ok ? r.json() : {})),
      fetch('/api/manga/browse?countryOfOrigin=CN&sort=ID_DESC&page=1').then((r) => (r.ok ? r.json() : {})),
    ])
      .then(([l, k, j, c]) => {
        if (!active) return;
        setLatest(mapMedia(l));
        setKorean(mapMedia(k));
        setJapanese(mapMedia(j));
        setChinese(mapMedia(c));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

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

      <SectionRow title="Latest Releases" href="/browse" items={latest} loading={loading} />
      <SectionRow title="Korean Manhwa" href="/korean" items={korean} loading={loading} />
      <SectionRow title="Japanese Manga" href="/japanese" items={japanese} loading={loading} />
      <SectionRow title="Chinese Manhua" href="/chinese" items={chinese} loading={loading} />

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
