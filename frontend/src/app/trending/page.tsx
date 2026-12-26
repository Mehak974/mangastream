import { CatalogSsrPage } from '@/lib/catalog-ssr';
import { buildMetadata } from '@/lib/seo';

export const revalidate = 300;

export const metadata = buildMetadata({
  title: 'Trending Manga & Manhwa',
  description: 'Most popular English-translated manga, manhwa, and webtoons on MangaStream.pro.',
  path: '/trending',
});

export default function TrendingPage() {
  return (
    <CatalogSsrPage
      heading="Trending Manga & Manhwa"
      subheading="Most popular English-translated series on MangaStream.pro"
      defaultSort="POPULARITY_DESC"
    />
  );
}
