'use client';

import { use, useEffect, useState } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Download, Home, ChevronLeft, ChevronRight, ArrowUp, ArrowDown, Loader2 } from 'lucide-react';

export default function ChapterReaderPage({
  params,
}: {
  params: Promise<{ title: string; chapter: string }>;
}) {
  const { title, chapter } = use(params);
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const chapterUrl = searchParams.get('url') || '';
  const autoDownload = searchParams.get('download') === '1';

  const [mode, setMode] = useState<'vertical' | 'paged'>('vertical');
  const pageIdx = Math.max(0, Number(searchParams.get('page') || '1') - 1);

  const setPageIdx = (nextIdx: number) => {
    const next = new URLSearchParams(searchParams.toString());
    next.set('page', String(nextIdx + 1));
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [images, setImages] = useState<string[]>([]);
  const [chapters, setChapters] = useState<{ title: string; href: string; slug: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [cached24h, setCached24h] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);
  const [showBar, setShowBar] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [loadedCount, setLoadedCount] = useState(1);

  useEffect(() => {
    if (mode !== 'vertical' || images.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.pageIdx);
            if (!Number.isNaN(idx)) setActiveIdx(idx);
          }
        }
      },
      { rootMargin: '200px 0px' }
    );
    document.querySelectorAll('[data-page-idx]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [mode, images.length]);

  useEffect(() => {
    const onScroll = () => {
      const atTop = window.scrollY < 100;
      setIsAtTop(atTop);
      if (atTop) setShowBar(false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!title || !chapter) return;
    fetch('/api/history/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        readingHistory: [
          {
            mangaId: title,
            t: decodeURIComponent(title).replace(/-/g, ' '),
            chapterId: `${title}/${chapter}`,
            chapterTitle: decodeURIComponent(chapter).replace(/-/g, ' '),
            time: new Date().toISOString(),
          },
        ],
      }),
    }).catch(() => {});
  }, [title, chapter]);

  const cacheKey = `ms_ch_${title}_${chapter}`;

  const downloadChapter = async (imgsToSave: string[] = images) => {
    if (imgsToSave.length === 0 || downloading) return;
    setDownloading(true);
    try {
      const cache = await caches.open('mangastream-chapters-24h');
      await Promise.all(
        imgsToSave.map(async (src) => {
          const proxied = `${apiBase}/api/proxy-image?url=${encodeURIComponent(src)}`;
          const res = await fetch(proxied);
          if (res.ok) await cache.put(proxied, res.clone());
        })
      );
      localStorage.setItem(
        cacheKey,
        JSON.stringify({ images: imgsToSave, expiresAt: Date.now() + 24 * 60 * 60 * 1000 })
      );
      setCached24h(true);
    } catch {
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    let active = true;
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.expiresAt > Date.now() && Array.isArray(parsed?.images) && parsed.images.length > 0) {
          setImages(parsed.images);
          setCached24h(true);
          setLoading(false);
          return;
        }
        localStorage.removeItem(cacheKey);
      }
    } catch {}

    if (!chapterUrl) {
      setLoading(false);
      return;
    }
    let hasSavedChapters = false;
    try {
      const savedChapters = sessionStorage.getItem(`ms_chapters_${title}`);
      if (savedChapters) {
        const parsed = JSON.parse(savedChapters);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setChapters(parsed);
          hasSavedChapters = true;
        }
      }
    } catch {}

    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003';
    const seriesName = decodeURIComponent(title).replace(/-/g, ' ');
    const sourceParam = searchParams.get('source') || '';
    const chaptersUrl = `${apiBase}/api/manga/source-chapters?title=${encodeURIComponent(seriesName)}${sourceParam ? `&source=${encodeURIComponent(sourceParam)}` : ''}`;
    if (!hasSavedChapters) {
      fetch(chaptersUrl)
      .then((r) => (r.ok ? r.json() : null))
      .then((resData) => {
        const raw = resData?.data?.chapters || resData?.chapters || [];
        if (active && Array.isArray(raw)) {
          setChapters(
            raw.map((c: Record<string, string>, idx: number) => ({
              title: c.title || `Chapter ${idx + 1}`,
              href: c.href || c.url || '',
              slug: `chapter-${c.number || String(c.title || idx + 1).replace(/[^0-9.]+/g, '') || idx + 1}`,
            }))
          );
        }
      })
      .catch(() => {});
    }

    fetch(`${apiBase}/api/chapter/images?url=${encodeURIComponent(chapterUrl)}`)
      .then((res) => (res.ok ? res.json() : { data: { images: [] } }))
      .then((resData) => {
        const imgs = resData?.data?.images || resData?.images;
        if (active && Array.isArray(imgs)) {
          setImages(imgs);
          if (autoDownload && imgs.length > 0) {
            downloadChapter(imgs);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [chapterUrl, cacheKey]);

  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003';

  const norm = (s: string) => decodeURIComponent(s || '').replace(/\/+$/, '').toLowerCase();
  const normUrl = norm(chapterUrl);
  const normCh = norm(chapter);
  const currentIdx = chapters.findIndex(
    (c) =>
      (normUrl && norm(c.href) === normUrl) ||
      norm(c.slug) === normCh ||
      (normCh && norm(c.href).endsWith(`/${normCh}`))
  );
  const prevChapter = currentIdx >= 0 && currentIdx < chapters.length - 1 ? chapters[currentIdx + 1] : null;
  const nextChapter = currentIdx > 0 ? chapters[currentIdx - 1] : null;

  const goToChapter = (ch: { slug: string; href: string }) => {
    router.push(`/reader/${encodeURIComponent(title)}/${encodeURIComponent(ch.slug)}?url=${encodeURIComponent(ch.href)}`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      {(isAtTop || showBar) && (
        <div
          className={`${
            !isAtTop && showBar
              ? 'fixed top-2 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-4xl z-50 shadow-xl'
              : 'relative z-40'
          } flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/95 backdrop-blur-md px-3 py-2.5`}
        >
          <div className="flex items-center gap-2">
            <Link
              href={`/series/${encodeURIComponent(title)}`}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:text-cyan-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:text-cyan-400"
            >
              <Home className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!prevChapter}
              onClick={() => prevChapter && goToChapter(prevChapter)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>

            <select
              value={currentIdx >= 0 ? currentIdx : ''}
              onChange={(e) => {
                const chosen = chapters[Number(e.target.value)];
                if (chosen) goToChapter(chosen);
              }}
              className="max-w-[160px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-white focus:border-cyan-400 focus:outline-none"
            >
              {chapters.length === 0 ? (
                <option value="">{decodeURIComponent(chapter).replace(/-/g, ' ')}</option>
              ) : (
                chapters.map((c, idx) => (
                  <option key={`${c.href}-${idx}`} value={idx}>
                    {c.title}
                  </option>
                ))
              )}
            </select>

            <button
              type="button"
              disabled={!nextChapter}
              onClick={() => nextChapter && goToChapter(nextChapter)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadChapter()}
              disabled={downloading || images.length === 0}
              className="inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-2.5 py-1 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              {downloading ? 'Saving...' : cached24h ? 'Saved (24h)' : 'Download (24h)'}
            </button>
            <button
              type="button"
              onClick={() => setMode(mode === 'vertical' ? 'paged' : 'vertical')}
              className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-cyan-300 hover:bg-slate-700"
            >
              {mode === 'vertical' ? 'Vertical' : 'Paged'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex h-96 flex-col items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/60">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
          <p className="text-sm font-medium text-slate-400">Loading chapter pages...</p>
        </div>
      ) : images.length > 0 ? (
        mode === 'vertical' ? (
          <div
            onClick={() => setShowBar((v) => !v)}
            className="cursor-pointer flex flex-col items-center gap-1"
          >
            {images.slice(0, loadedCount).map((src, i) => (
              <div key={i} data-page-idx={i} className="w-full max-w-3xl">
                <img
                  src={`${apiBase}/api/proxy-image?url=${encodeURIComponent(src)}`}
                  alt={`Page ${i + 1}`}
                  onLoad={() => setLoadedCount((c) => Math.max(c, i + 2))}
                  onError={() => setLoadedCount((c) => Math.max(c, i + 2))}
                  className="w-full rounded"
                />
              </div>
            ))}
            {loadedCount <= images.length && (
              <div className="flex h-64 w-full max-w-3xl flex-col items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/50">
                <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
                <p className="text-xs font-medium text-slate-400">
                  Loading page {loadedCount} of {images.length}...
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <img
              onClick={() => setShowBar((v) => !v)}
              src={`${apiBase}/api/proxy-image?url=${encodeURIComponent(images[pageIdx] || images[0])}`}
              alt={`Page ${pageIdx + 1}`}
              className="w-full max-w-3xl rounded cursor-pointer"
            />
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={pageIdx <= 0}
                onClick={() => setPageIdx(Math.max(0, pageIdx - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous Page
              </button>
              <span className="text-xs font-medium text-slate-400">
                Page {pageIdx + 1} / {images.length}
              </span>
              <button
                type="button"
                disabled={pageIdx >= images.length - 1}
                onClick={() => setPageIdx(Math.min(images.length - 1, pageIdx + 1))}
                className="inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
              >
                Next Page
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-12 text-center text-sm text-slate-400">
          No pages found for this chapter.
        </div>
      )}

      {/* Bottom Chapter Navigation */}
      <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-800">
        <button
          type="button"
          disabled={!prevChapter}
          onClick={() => prevChapter && goToChapter(prevChapter)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous Chapter
        </button>
        <button
          type="button"
          disabled={!nextChapter}
          onClick={() => nextChapter && goToChapter(nextChapter)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
        >
          Next Chapter
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Move to Top / Bottom Toggle */}
      <button
        type="button"
        onClick={() =>
          window.scrollTo({
            top: isAtTop ? document.documentElement.scrollHeight : 0,
            behavior: 'smooth',
          })
        }
        aria-label={isAtTop ? 'Move to bottom' : 'Move to top'}
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-xs font-semibold text-slate-200 shadow-lg backdrop-blur hover:bg-slate-800"
      >
        {isAtTop ? <ArrowDown className="h-4 w-4 text-cyan-400" /> : <ArrowUp className="h-4 w-4 text-cyan-400" />}
        {isAtTop ? 'Bottom' : 'Top'}
      </button>
    </div>
  );
}
