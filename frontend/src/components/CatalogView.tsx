'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import MangaCard from '@/components/MangaCard';

type MangaItem = {
  id: string;
  title: string;
  cover?: string;
  latestChapter?: string;
  source?: string;
};

type CatalogViewProps = {
  heading: string;
  subheading?: string;
  defaultSort?: string;
  fixedStatus?: string;
  fixedCountry?: string;
  initialItems?: MangaItem[];
};

const SORTS = [
  { value: 'ID_DESC', label: 'Date Added' },
  { value: 'POPULARITY_DESC', label: 'Popularity' },
  { value: 'SCORE_DESC', label: 'Ranking' },
  { value: 'START_DATE_DESC', label: 'Release Date' },
  { value: 'TITLE_ROMAJI', label: 'Title' },
];

const GENRES = [
  '', 'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror',
  'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller',
];

const FORMATS = [
  { value: '', label: 'All Formats' },
  { value: 'MANGA', label: 'Manga' },
  { value: 'ONE_SHOT', label: 'One Shot' },
  { value: 'NOVEL', label: 'Novel' },
];

const COUNTRIES = [
  { value: '', label: 'All Countries' },
  { value: 'KR', label: 'Korean (Manhwa)' },
  { value: 'JP', label: 'Japanese (Manga)' },
  { value: 'CN', label: 'Chinese (Manhua)' },
];

export default function CatalogView({
  heading,
  subheading,
  defaultSort = 'ID_DESC',
  fixedStatus,
  fixedCountry,
  initialItems,
}: CatalogViewProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const q = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || defaultSort;
  const genre = searchParams.get('genre') || '';
  const format = searchParams.get('format') || '';
  const country = fixedCountry || searchParams.get('country') || '';
  const page = Math.max(1, Number(searchParams.get('page') || '1'));

  const [queryInput, setQueryInput] = useState(q);
  const [items, setItems] = useState<MangaItem[]>(initialItems || []);
  const [hasNextPage, setHasNextPage] = useState(Boolean(initialItems && initialItems.length >= 20));
  const [lastPage, setLastPage] = useState(initialItems && initialItems.length >= 20 ? 2 : 1);
  const [loading, setLoading] = useState(true);

  const updateParams = (updates: Record<string, string | number>) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      const val = String(v);
      if (!val || (k === 'page' && val === '1')) {
        next.delete(k);
      } else {
        next.set(k, val);
      }
    });
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  useEffect(() => {
    const isDefaultUnfiltered =
      !q && !genre && !format && sort === defaultSort && page === 1 && (Boolean(fixedCountry) || !country);
    if (isDefaultUnfiltered && initialItems && initialItems.length > 0) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set('search', q);
    if (sort) params.set('sort', sort);
    if (genre) params.set('genre', genre);
    if (format) params.set('format', format);
    if (country) params.set('countryOfOrigin', country);
    if (fixedStatus) params.set('status', fixedStatus);
    params.set('page', String(page));

    fetch(`/api/manga/browse?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : { media: [] }))
      .then((data) => {
        const list = Array.isArray(data?.media) ? data.media : [];
        if (active) {
          setItems(
            list.map((m: Record<string, string>) => ({
              id: String(m.id),
              title: m.title || m.t || 'Untitled',
              cover: m.cover,
              latestChapter: m.latestChapter || m.ch,
              source: m.source,
            }))
          );
          setHasNextPage(Boolean(data?.pageInfo?.hasNextPage));
          setLastPage(Number(data?.pageInfo?.lastPage || 1));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, sort, genre, format, country, fixedStatus, page]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ q: queryInput.trim(), page: 1 });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{heading}</h1>
          {subheading && <p className="text-sm text-slate-400">{subheading}</p>}
        </div>
        <form onSubmit={onSearch} className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Search English titles..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 pl-9 pr-4 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
          />
        </form>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-3">
        <select
          value={sort}
          onChange={(e) => updateParams({ sort: e.target.value, page: 1 })}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 focus:border-cyan-400 focus:outline-none"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>Sort: {s.label}</option>
          ))}
        </select>

        <select
          value={genre}
          onChange={(e) => updateParams({ genre: e.target.value, page: 1 })}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 focus:border-cyan-400 focus:outline-none"
        >
          {GENRES.map((g) => (
            <option key={g} value={g}>{g ? `Genre: ${g}` : 'All Genres'}</option>
          ))}
        </select>

        <select
          value={format}
          onChange={(e) => updateParams({ format: e.target.value, page: 1 })}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 focus:border-cyan-400 focus:outline-none"
        >
          {FORMATS.map((f) => (
            <option key={f.value} value={f.value}>{f.label}</option>
          ))}
        </select>

        {!fixedCountry && (
          <select
            value={country}
            onChange={(e) => updateParams({ country: e.target.value, page: 1 })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 focus:border-cyan-400 focus:outline-none"
          >
            {COUNTRIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        )}
      </div>

      {/* Grid: 4 on mobile, 8 on desktop */}
      {loading ? (
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] animate-pulse rounded-lg bg-slate-800/70" />
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {items.map((item) => (
            <MangaCard key={item.id} {...item} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-12 text-center text-slate-400">
          No matching titles found.
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-center gap-3 pt-4">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => updateParams({ page: page - 1 })}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </button>
        <span className="text-xs font-medium text-slate-400">
          Page {page} of {lastPage}
        </span>
        <button
          type="button"
          disabled={!hasNextPage && page >= lastPage}
          onClick={() => updateParams({ page: page + 1 })}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
