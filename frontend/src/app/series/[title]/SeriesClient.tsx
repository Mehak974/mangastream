'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, ArrowLeft, Bookmark, StickyNote, Star, Globe, Tag, Download } from 'lucide-react';
import { toSlug } from '@/components/MangaCard';

type Chapter = {
  id: string;
  number: string;
  title: string;
  date?: string;
  url?: string;
};

type SeriesDetail = {
  id: string;
  title: string;
  description?: string;
  cover?: string;
  genres?: string[];
  tags?: string[];
  country?: string;
  ongoing?: boolean;
  rating?: number;
  ch?: string;
  chapters?: Chapter[];
};

const SERVERS = [
  { id: 'manganato', label: 'Server 1' },
  { id: 'mangaread', label: 'Server 2' },
  { id: 'mangabuddy', label: 'Server 3' },
  { id: 'mangakatana', label: 'Server 4' },
];

export default function SeriesClient({
  titleParam,
  initialSeries = null,
  initialServer = 'manganato',
}: {
  titleParam: string;
  initialSeries?: SeriesDetail | null;
  initialServer?: string;
}) {
  const decoded = decodeURIComponent(titleParam).replace(/-/g, ' ');
  const slug = toSlug(decoded);

  const [series, setSeries] = useState<SeriesDetail | null>(initialSeries);
  const [loading, setLoading] = useState(!initialSeries);
  const [server, setServer] = useState(initialServer || 'manganato');
  const [chaptersLoading, setChaptersLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [inLibrary, setInLibrary] = useState(false);
  const [libLoading, setLibLoading] = useState(false);
  const [note, setNote] = useState('');
  const [noteStatus, setNoteStatus] = useState('');

  useEffect(() => {
    let active = true;
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003';
    const hasInitialChapters = Boolean(initialSeries?.chapters && initialSeries.chapters.length > 0);

    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((u) => {
        if (active && u?.user) setIsLoggedIn(true);
      })
      .catch(() => {});

    const fetchUserSeriesState = (mangaId: string) => {
      fetch('/api/library')
        .then((r) => (r.ok ? r.json() : null))
        .then((libRes) => {
          if (!active || !Array.isArray(libRes?.data)) return;
          const foundInLib = libRes.data.some((lib: { manga?: { mangaId?: string }[] }) =>
            Array.isArray(lib?.manga) && lib.manga.some((entry) => String(entry.mangaId) === String(mangaId))
          );
          if (foundInLib) setInLibrary(true);
        })
        .catch(() => {});

      fetch(`/api/notes/${encodeURIComponent(String(mangaId))}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((nData) => {
          if (active && nData?.data?.content) setNote(nData.data.content);
        })
        .catch(() => {});
    };

    const tryFetchChapters = async (queryTitle: string) => {
      const tryOrder = [server, ...SERVERS.map((s) => s.id).filter((id) => id !== server)];
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      try {
        const winner = await Promise.any(
          tryOrder.map(async (src) => {
            const r = await fetch(
              `${apiBase}/api/manga/source-chapters?title=${encodeURIComponent(queryTitle)}&source=${src}`,
              { signal: controller.signal }
            );
            if (!r.ok) throw new Error('not ok');
            const inspected = await r.json();
            const raw = inspected?.data?.chapters || inspected?.chapters || [];
            if (!Array.isArray(raw) || raw.length === 0) throw new Error('empty');
            return { src, raw };
          })
        );
        clearTimeout(timer);
        controller.abort();
        if (!active) return true;
        if (winner.src !== server) setServer(winner.src);
        setSeries((prev) => {
          if (!prev) return prev;
          const scrapedChapters = winner.raw.map((c: Record<string, string>, idx: number) => {
            const num =
              c.number ||
              c.chapter ||
              c.title?.match(/(\d+(?:\.\d+)?)/)?.[1] ||
              String(idx + 1);
            return {
              id: c.id || `${slug}-ch-${idx + 1}`,
              number: String(num),
              title: c.title || `Chapter ${num}`,
              url: c.href || c.url,
            };
          });
          try {
            sessionStorage.setItem(
              `ms_chapters_${slug}`,
              JSON.stringify(
                scrapedChapters.map((c) => ({
                  title: c.title,
                  href: c.url || '',
                  slug: `chapter-${c.number}`,
                }))
              )
            );
          } catch {}
          return { ...prev, chapters: scrapedChapters };
        });
        return true;
      } catch {
        clearTimeout(timer);
        return false;
      }
    };

    if (hasInitialChapters && initialSeries?.chapters) {
      try {
        sessionStorage.setItem(
          `ms_chapters_${slug}`,
          JSON.stringify(
            initialSeries.chapters.map((c) => ({
              title: c.title,
              href: c.url || '',
              slug: `chapter-${c.number}`,
            }))
          )
        );
      } catch {}
    }

    if (initialSeries?.cover) {
      fetchUserSeriesState(initialSeries.id);
      if (!hasInitialChapters) {
        setChaptersLoading(true);
        tryFetchChapters(initialSeries.title).finally(() => {
          if (active) setChaptersLoading(false);
        });
      }
      return () => {
        active = false;
      };
    }

    fetch(`/api/manga/browse?search=${encodeURIComponent(decoded)}&perPage=1`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const m = data?.media?.[0] || data?.items?.[0];
        if (active && m) {
          const resolvedTitle = m.title || m.t || decoded;
          document.title = `${resolvedTitle} | MangaStream`;

          setSeries((prev) => ({
            id: String(m.id),
            title: resolvedTitle,
            description: m.description || prev?.description,
            cover: m.cover || prev?.cover,
            genres: typeof m.genres === 'string' ? m.genres.split(' ').filter(Boolean) : m.genres || prev?.genres || [],
            tags: typeof m.tags === 'string' ? m.tags.split(' ').filter(Boolean) : m.tags || prev?.tags || [],
            country: m.country || m.countryOfOrigin || prev?.country,
            ongoing: m.ongoing ?? prev?.ongoing,
            rating: m.rating ?? prev?.rating,
            ch: m.ch || prev?.ch,
            chapters:
              prev?.chapters && prev.chapters.length > 0
                ? prev.chapters
                : Array.isArray(m.chapters)
                  ? m.chapters
                  : [],
          }));

          fetchUserSeriesState(String(m.id));

          // Fetch description & English title from AniList via backend proxy, then scrape chapters if needed
          const aniPromise = fetch(`${apiBase}/api/anilist`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              query: `query ($id: Int) { Media(id: $id, type: MANGA) { title { english romaji } description(asHtml: false) } }`,
              variables: { id: Number(m.id) },
            }),
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((ani) => {
              const desc = ani?.data?.Media?.description;
              const eng = ani?.data?.Media?.title?.english as string | undefined;
              if (active && (desc || eng)) {
                if (eng) document.title = `${eng} | MangaStream`;
                setSeries((prev) =>
                  prev
                    ? {
                        ...prev,
                        title: eng || prev.title,
                        description: desc ? desc.replace(/<[^>]+>/g, '') : prev.description,
                      }
                    : prev
                );
              }
              return eng;
            })
            .catch(() => undefined);

          if (!hasInitialChapters) {
            setChaptersLoading(true);
            (async () => {
              const found = await tryFetchChapters(resolvedTitle);
              if (!found && active) {
                const englishTitle = await aniPromise;
                if (englishTitle && englishTitle.toLowerCase() !== resolvedTitle.toLowerCase()) {
                  await tryFetchChapters(englishTitle);
                }
              }
            })().finally(() => {
              if (active) setChaptersLoading(false);
            });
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
  }, [decoded, slug]);

  const toggleLibrary = async () => {
    if (!series) return;
    setLibLoading(true);
    try {
      let libraryId = '';
      const libsRes = await fetch('/api/library');
      if (libsRes.ok) {
        const libsData = await libsRes.json();
        libraryId = libsData?.data?.[0]?.id || '';
      }
      if (!libraryId) {
        const createRes = await fetch('/api/library', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Reading' }),
        });
        if (createRes.ok) {
          const created = await createRes.json();
          libraryId = created?.data?.id || '';
        }
      }
      if (!libraryId) return;

      const res = await fetch('/api/library/manga', {
        method: inLibrary ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          inLibrary
            ? { libraryId, mangaId: series.id }
            : {
                libraryId,
                manga: {
                  id: series.id,
                  t: series.title,
                  cover: series.cover,
                  ongoing: series.ongoing,
                  rating: series.rating,
                },
              }
        ),
      });
      if (res.ok) setInLibrary(!inLibrary);
      else if (res.status === 409) setInLibrary(true);
    } catch {
    } finally {
      setLibLoading(false);
    }
  };

  const saveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!series) return;
    setNoteStatus('Saving...');
    try {
      const res = await fetch(`/api/notes/${encodeURIComponent(series.id)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: note }),
      });
      setNoteStatus(res.ok ? 'Saved!' : 'Sign in to save notes');
    } catch {
      setNoteStatus('Could not save note');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-800/70" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      <Link href="/browse" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-cyan-400">
        <ArrowLeft className="h-4 w-4" />
        Back to Catalog
      </Link>

      {/* Series Header & Metadata */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-6 space-y-4">
        {/* Row 1: Left Cover + Right Title / Tags / Genres */}
        <div className="flex flex-row gap-4 sm:gap-6 items-start">
          <div className="w-24 sm:w-40 shrink-0 overflow-hidden rounded-xl bg-slate-800 aspect-[2/3]">
            {series?.cover ? (
              <img src={series.cover} alt={series.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-500">No Cover</div>
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h1 className="text-lg sm:text-3xl font-extrabold text-white leading-tight">
                {series?.title || decoded}
              </h1>
              {isLoggedIn ? (
                <button
                  type="button"
                  onClick={toggleLibrary}
                  disabled={libLoading}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    inLibrary
                      ? 'bg-cyan-500 text-slate-950'
                      : 'border border-slate-700 bg-slate-800 text-slate-200 hover:border-cyan-500/50'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  {inLibrary ? 'In Library' : 'Add to Library'}
                </button>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-cyan-500/50"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  Sign in to Save
                </Link>
              )}
            </div>

            <div className="flex flex-wrap gap-2 text-[11px] sm:text-xs text-slate-300">
              {series?.country && (
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 sm:px-2.5 sm:py-1">
                  <Globe className="h-3 w-3 text-cyan-400" />
                  {series.country}
                </span>
              )}
              <span className="rounded-md bg-slate-800 px-2 py-0.5 sm:px-2.5 sm:py-1">
                {series?.ongoing ? 'Ongoing' : 'Completed'}
              </span>
              {series?.rating && (
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 sm:px-2.5 sm:py-1">
                  <Star className="h-3 w-3 text-amber-400" />
                  {series.rating}/5
                </span>
              )}
              {series?.ch && (
                <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 sm:px-2.5 sm:py-1 text-cyan-300 font-semibold">
                  {series.ch}
                </span>
              )}
            </div>

            {series?.genres && series.genres.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {series.genres.map((g) => (
                  <span key={g} className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                    <Tag className="h-2.5 w-2.5" />
                    {g}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Row 2: Description */}
        <p className="text-xs sm:text-sm leading-relaxed text-slate-300 line-clamp-3 sm:line-clamp-none border-t border-slate-800/80 pt-3">
          {series?.description || `Read ${series?.title || decoded} in English on MangaStream.pro.`}
        </p>
      </div>

      {/* Personal Notes (logged-in users only) */}
      {isLoggedIn && (
        <form onSubmit={saveNote} className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <StickyNote className="h-4 w-4 text-cyan-400" />
              Personal Notes
            </h2>
            {noteStatus && <span className="text-xs text-cyan-400">{noteStatus}</span>}
          </div>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Write your private notes for this series..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-800 px-4 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-slate-700"
          >
            Save Note
          </button>
        </form>
      )}

      {/* Chapter List */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <BookOpen className="h-5 w-5 text-cyan-400" />
            Chapters ({series?.chapters?.length || 0})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {SERVERS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setServer(s.id);
                  if (!series) return;
                  setChaptersLoading(true);
                  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003';
                  fetch(`${apiBase}/api/manga/source-chapters?title=${encodeURIComponent(series.title)}&source=${s.id}`)
                    .then((r) => (r.ok ? r.json() : null))
                    .then((inspected) => {
                      const raw = inspected?.data?.chapters || inspected?.chapters || [];
                      const mapped = Array.isArray(raw)
                        ? raw.map((c: Record<string, string>, idx: number) => {
                            const num =
                              c.number ||
                              c.chapter ||
                              c.title?.match(/(\d+(?:\.\d+)?)/)?.[1] ||
                              String(idx + 1);
                            return {
                              id: c.id || `${slug}-ch-${idx + 1}`,
                              number: String(num),
                              title: c.title || `Chapter ${num}`,
                              url: c.href || c.url,
                            };
                          })
                        : [];
                      if (mapped.length > 0) {
                        try {
                          sessionStorage.setItem(
                            `ms_chapters_${slug}`,
                            JSON.stringify(
                              mapped.map((c) => ({
                                title: c.title,
                                href: c.url || '',
                                slug: `chapter-${c.number}`,
                              }))
                            )
                          );
                        } catch {}
                      }
                      setSeries((prev) =>
                        prev
                          ? {
                              ...prev,
                              chapters: mapped,
                            }
                          : prev
                      );
                    })
                    .catch(() => {})
                    .finally(() => setChaptersLoading(false));
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  server === s.id
                    ? 'bg-cyan-500 text-slate-950'
                    : 'border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-900/40 max-h-[500px] overflow-y-auto">
          {chaptersLoading ? (
            <div className="p-6 text-center text-sm text-slate-400">Loading chapters...</div>
          ) : (series?.chapters || []).length > 0 ? (
            (series?.chapters || []).map((ch: Chapter & { url?: string }) => (
              <div
                key={ch.id}
                className="flex items-center justify-between px-4 py-3 text-sm hover:bg-slate-800/50 transition gap-3"
              >
                <Link
                  href={`/reader/${encodeURIComponent(slug)}/chapter-${encodeURIComponent(ch.number)}${
                    ch.url ? `?url=${encodeURIComponent(ch.url)}` : ''
                  }`}
                  className="flex-1 font-medium text-slate-100 hover:text-cyan-300"
                >
                  {ch.title}
                </Link>
                <div className="flex items-center gap-3 shrink-0">
                  <Link
                    href={`/reader/${encodeURIComponent(slug)}/chapter-${encodeURIComponent(ch.number)}${
                      ch.url ? `?url=${encodeURIComponent(ch.url)}&download=1` : '?download=1'
                    }`}
                    title="Download Chapter"
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </Link>
                  <Link
                    href={`/reader/${encodeURIComponent(slug)}/chapter-${encodeURIComponent(ch.number)}${
                      ch.url ? `?url=${encodeURIComponent(ch.url)}` : ''
                    }`}
                    className="text-xs text-cyan-400 hover:text-cyan-300"
                  >
                    Read →
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-sm text-slate-400">
              No chapters found on this server. Try switching servers above.
            </div>
          )}
        </div>
      </section>

      {series && (
      <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-5">
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-white">About {series.title}</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            {series.title} is {series.ongoing ? 'an ongoing' : 'a completed'}{' '}
            {series.country === 'KR' ? 'Korean manhwa' : series.country === 'CN' ? 'Chinese manhua' : 'Japanese manga'}
            {series.genres && series.genres.length > 0 ? ` featuring ${series.genres.slice(0, 4).join(', ')}` : ''}.
            {series.rating ? ` Rated ${series.rating}/5 by readers.` : ''}{' '}
            {series.chapters && series.chapters.length > 0
              ? `Currently ${series.chapters.length} chapters are available to stream in English HD on MangaStream.pro.`
              : `Stream English chapters in crisp HD on MangaStream.pro with synced reading progress.`}
          </p>
        </div>

        <div className="space-y-3 border-t border-slate-800 pt-4">
          <h3 className="text-sm font-bold text-white">Frequently Asked Questions</h3>
          <div className="grid gap-3 sm:grid-cols-2 text-xs text-slate-300">
            <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-3.5 space-y-1">
              <p className="font-semibold text-white">Where can I read {series.title} in English?</p>
              <p className="text-slate-400">
                You can read {series.title} online in English on MangaStream.pro with fast chapter loading and multi-server fallback.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-3.5 space-y-1">
              <p className="font-semibold text-white">What is the release status of {series.title}?</p>
              <p className="text-slate-400">
                {series.title} is currently {series.ongoing ? 'Ongoing — new chapters are added as they release' : 'Completed — all chapters are available to binge'}.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-slate-800 pt-4">
          <h3 className="text-sm font-bold text-white">Similar Series</h3>
          <div className="flex flex-wrap gap-2">
            {[
              ...(series.genres?.slice(0, 3).map((g) => ({
                label: `More ${g}`,
                href: `/browse?genre=${encodeURIComponent(g)}`,
              })) || []),
              {
                label: series.country === 'KR' ? 'Popular Korean Manhwa' : series.country === 'CN' ? 'Popular Chinese Manhua' : 'Popular Japanese Manga',
                href: series.country === 'KR' ? '/korean' : series.country === 'CN' ? '/chinese' : '/japanese',
              },
              { label: 'Trending Now', href: '/trending' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg border border-slate-700/80 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:border-cyan-500/50 hover:bg-slate-800"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
