import { notFound } from 'next/navigation';
import SeriesClient from './SeriesClient';
import { toSlug } from '@/components/MangaCard';
import { isBlockedManga } from '@/lib/dmcaBlacklist';
import { mangaSchema, breadcrumbSchema } from '@/lib/seo';
import { getSeriesMetadataSsr, getSeriesChaptersSsr } from '@/lib/series-ssr';

export const revalidate = 3600;

export default async function SeriesPage({ params }: { params: Promise<{ title: string }> }) {
  const { title } = await params;
  if (isBlockedManga(title)) {
    notFound();
  }

  const decoded = decodeURIComponent(title).replace(/-/g, ' ').trim();
  const meta = await getSeriesMetadataSsr(title);
  const lookupTitle = meta?.title || decoded;
  const slug = toSlug(lookupTitle || decoded);
  const { chapters, server } = await getSeriesChaptersSsr(lookupTitle, slug);

  if (!meta && chapters.length === 0) {
    notFound();
  }

  const initialSeries = meta
    ? { ...meta, chapters }
    : {
        id: slug,
        title: decoded.replace(/\b\w/g, (c) => c.toUpperCase()),
        chapters,
      };

  const encodedTitle = encodeURIComponent(title);
  const categoryLabel =
    initialSeries.country === 'KR'
      ? 'Korean Manhwa'
      : initialSeries.country === 'CN'
        ? 'Chinese Manhua'
        : 'Japanese Manga';
  const categoryPath =
    initialSeries.country === 'KR'
      ? '/korean'
      : initialSeries.country === 'CN'
        ? '/chinese'
        : '/japanese';

  const seriesJsonLd = mangaSchema({
    title: initialSeries.title,
    slug: encodedTitle,
    description: initialSeries.description,
    coverImage: initialSeries.cover,
    genres: initialSeries.genres,
    status: initialSeries.ongoing ? 'Ongoing' : 'Completed',
    chapters: chapters.length || undefined,
    rating: initialSeries.rating,
  });

  const crumbJsonLd = breadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: categoryLabel, url: categoryPath },
    { name: initialSeries.title, url: `/series/${encodedTitle}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(seriesJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbJsonLd) }}
      />
      <SeriesClient titleParam={title} initialSeries={initialSeries} initialServer={server} />
    </>
  );
}
