import { CatalogSsrPage } from '@/lib/catalog-ssr';

export const revalidate = 300;

export default function KoreanPage() {
  return (
    <CatalogSsrPage
      heading="Korean Manhwa"
      subheading="Browse all English-translated Korean manhwa & webtoons on MangaStream.pro"
      defaultSort="POPULARITY_DESC"
      fixedCountry="KR"
    />
  );
}
