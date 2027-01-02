import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';
import { toSlug } from '@/components/MangaCard';
import { getSeriesMetadataSsr, getSeriesChaptersSsr } from '@/lib/series-ssr';

function truncateDescription(text: string, maxLen = 158): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = (lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).replace(/[,:;.\-\u2013\u2014]+$/, '');
  return `${trimmed}...`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ title: string }>;
}): Promise<Metadata> {
  const { title } = await params;
  const decoded = decodeURIComponent(title).replace(/-/g, ' ').trim();
  const fallbackTitle = decoded.replace(/\b\w/g, (c) => c.toUpperCase());

  const series = await getSeriesMetadataSsr(title);
  const seriesTitle = series?.title || fallbackTitle;
  const slug = toSlug(seriesTitle || decoded);
  const { chapters } = await getSeriesChaptersSsr(seriesTitle || decoded, slug);

  const formatLabel =
    series?.country === 'KR' ? 'Manhwa' : series?.country === 'CN' ? 'Manhua' : 'Manga';
  const description = series?.description
    ? truncateDescription(series.description)
    : `Read ${seriesTitle} ${formatLabel.toLowerCase()} online free in English HD on MangaStream.pro.`;

  return buildMetadata({
    title: `Read ${seriesTitle} ${formatLabel} Online Free`,
    description,
    path: `/series/${encodeURIComponent(title)}`,
    type: 'article',
    image: series?.cover || undefined,
    noIndex: chapters.length === 0,
  });
}

export default function SeriesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
