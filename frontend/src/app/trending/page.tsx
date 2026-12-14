import { CatalogSsrPage } from '@/lib/catalog-ssr';

export const revalidate = 300;

export default function TrendingPage() {
  return (
    <CatalogSsrPage
      heading="Trending Manga & Manhwa"
      subheading="Most popular English-translated series on MangaStream.pro"
      defaultSort="POPULARITY_DESC"
    />
  );
}
