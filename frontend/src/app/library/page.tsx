'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark } from 'lucide-react';
import MangaCard from '@/components/MangaCard';

type LibraryItem = {
  id: string;
  title: string;
  cover?: string;
  latestChapter?: string;
  source?: string;
};

export default function LibraryPage() {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/library')
      .then((res) => (res.ok ? res.json() : { data: [] }))
      .then((resData) => {
        if (!active) return;
        if (Array.isArray(resData?.items)) {
          setItems(resData.items);
        } else if (Array.isArray(resData?.data)) {
          const flat: LibraryItem[] = [];
          for (const lib of resData.data) {
            const entries = lib?.manga || lib?.mangas;
            if (Array.isArray(entries)) {
              for (const m of entries) {
                flat.push({
                  id: String(m.mangaId || m.id),
                  title: m.title || 'Untitled',
                  cover: m.cover || undefined,
                });
              }
            }
          }
          setItems(flat);
        }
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex items-center gap-2.5">
        <Bookmark className="h-6 w-6 text-cyan-400" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Your Library</h1>
          <p className="text-sm text-slate-400">Saved English series synced to your MangaStream account</p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-4 gap-2.5 sm:gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] animate-pulse rounded-xl bg-slate-800/70" />
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-4 gap-2.5 sm:gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {items.map((item) => (
            <MangaCard key={item.id} {...item} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-12 text-center space-y-3">
          <p className="text-slate-400">Your library is empty or you are not signed in.</p>
          <Link
            href="/browse"
            className="inline-block rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Browse Catalog
          </Link>
        </div>
      )}
    </div>
  );
}
