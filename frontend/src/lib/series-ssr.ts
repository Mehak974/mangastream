import { cache } from 'react';
import { fetchAnilist, getMangaList } from '@/utils/anilist';
import { API_BASE } from '@/utils/api';

export type SeriesSsrChapter = {
  id: string;
  number: string;
  title: string;
  date?: string;
  url?: string;
};

export type SeriesSsrDetail = {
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
  chapters?: SeriesSsrChapter[];
};

export const SERIES_SERVERS = ['manganato', 'mangaread', 'mangabuddy', 'mangakatana'] as const;

const SERIES_DETAIL_QUERY = `
  query ($search: String) {
    Page(page: 1, perPage: 1) {
      media(type: MANGA, search: $search) {
        id
        title { english romaji userPreferred }
        synonyms
        description(asHtml: false)
        coverImage { large medium }
        genres
        countryOfOrigin
        status
        averageScore
        chapters
        tags { name }
      }
    }
  }
`;

const TITLE_STOP_WORDS = new Set([
  'a', 'an', 'the', 'of', 'in', 'to', 'on', 'at', 'by', 'for', 'is', 'and', 'or', 'my',
  'no', 'wa', 'ga', 'ni', 'de', 'wo',
]);

function normalizeTitle(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function isTitleMatch(query: string, candidates: Array<string | null | undefined>): boolean {
  const qNorm = normalizeTitle(query);
  if (!qNorm) return false;
  const rawTokens = qNorm.split(' ').filter(Boolean);
  const filtered = rawTokens.filter((w) => w.length >= 2 && !TITLE_STOP_WORDS.has(w));
  const qTokens = filtered.length > 0 ? filtered : rawTokens;
  const required = Math.max(1, Math.ceil(qTokens.length * 0.4));

  for (const c of candidates) {
    if (!c) continue;
    const cNorm = normalizeTitle(c);
    if (!cNorm) continue;
    if (
      cNorm === qNorm ||
      (cNorm.length >= 4 && qNorm.length >= 4 && (cNorm.includes(qNorm) || qNorm.includes(cNorm)))
    ) {
      return true;
    }
    const cTokens = new Set(cNorm.split(' ').filter(Boolean));
    let hits = 0;
    for (const t of qTokens) {
      if (cTokens.has(t)) hits++;
    }
    if (hits >= required) return true;
  }
  return false;
}

export const getSeriesMetadataSsr = cache(async (titleParam: string): Promise<SeriesSsrDetail | null> => {
  const search = decodeURIComponent(titleParam).replace(/-/g, ' ').trim();
  if (!search) return null;

  try {
    const data = await fetchAnilist(SERIES_DETAIL_QUERY, { search }, 2, 800);
    const m = data?.Page?.media?.[0];
    if (
      m &&
      isTitleMatch(search, [
        m.title?.english,
        m.title?.romaji,
        m.title?.userPreferred,
        ...(Array.isArray(m.synonyms) ? m.synonyms : []),
      ])
    ) {
      return {
        id: String(m.id),
        title: m.title?.english || m.title?.romaji || m.title?.userPreferred || search,
        description: m.description ? String(m.description).replace(/<[^>]+>/g, '').trim() : undefined,
        cover: m.coverImage?.large || m.coverImage?.medium || undefined,
        genres: Array.isArray(m.genres) ? m.genres : [],
        tags: Array.isArray(m.tags)
          ? m.tags.map((t: { name?: string }) => t?.name).filter((x: unknown): x is string => Boolean(x))
          : [],
        country: m.countryOfOrigin || undefined,
        ongoing: m.status === 'RELEASING',
        rating: m.averageScore ? Number((m.averageScore / 20).toFixed(1)) : undefined,
        ch: m.chapters ? `Ch ${m.chapters}` : undefined,
        chapters: [],
      };
    }
  } catch {
    // Fall through to getMangaList (variations + Kitsu fallback)
  }

  try {
    const list = await getMangaList({ search, perPage: 1 });
    const m = list?.media?.[0];
    if (m && isTitleMatch(search, [m.t])) {
      return {
        id: String(m.id),
        title: m.t || search,
        description: m.description ? String(m.description).replace(/<[^>]+>/g, '').trim() : undefined,
        cover: m.cover || undefined,
        genres: Array.isArray(m.genres) ? m.genres : [],
        tags: Array.isArray(m.tags) ? m.tags : [],
        country: m.country || m.countryOfOrigin || undefined,
        ongoing: Boolean(m.ongoing),
        rating: typeof m.rating === 'number' ? m.rating : undefined,
        ch: m.ch && m.ch !== 'Ongoing' ? m.ch : undefined,
        chapters: [],
      };
    }
  } catch {
    // Fall through to null
  }

  return null;
});

export const getSeriesChaptersSsr = cache(
  async (title: string, slug: string): Promise<{ chapters: SeriesSsrChapter[]; server: string }> => {
    const base = String(API_BASE || '').replace(/\/$/, '');
    if (!base || !title) return { chapters: [], server: 'manganato' };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const winner = await Promise.any(
        SERIES_SERVERS.map(async (src) => {
          const r = await fetch(
            `${base}/api/manga/source-chapters?title=${encodeURIComponent(title)}&source=${src}`,
            { signal: controller.signal, next: { revalidate: 3600 } }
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

      const chapters: SeriesSsrChapter[] = winner.raw.map((c: Record<string, string>, idx: number) => {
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

      return { chapters, server: winner.src };
    } catch {
      clearTimeout(timer);
      return { chapters: [], server: 'manganato' };
    }
  }
);
