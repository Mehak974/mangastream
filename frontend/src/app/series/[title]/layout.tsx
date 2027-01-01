import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';
import { getSeriesMetadataSsr } from '@/lib/series-ssr';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ title: string }>;
}): Promise<Metadata> {
  const { title } = await params;
  const decoded = decodeURIComponent(title).replace(/-/g, ' ');
  const fallbackTitle = decoded.replace(/\b\w/g, (c) => c.toUpperCase());

  const series = await getSeriesMetadataSsr(title);
  const seriesTitle = series?.title || fallbackTitle;
  const description = series?.description
    ? series.description.slice(0, 160)
    : `Read ${seriesTitle} in English HD on MangaStream.pro.`;
  const image = series?.cover || undefined;

  return buildMetadata({
    title: `${seriesTitle} — Read English Chapters`,
    description,
    path: `/series/${encodeURIComponent(title)}`,
    type: 'article',
    image,
  });
}

export default function SeriesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
