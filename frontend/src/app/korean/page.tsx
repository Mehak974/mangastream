import { CatalogSsrPage } from '@/lib/catalog-ssr';
import { buildMetadata } from '@/lib/seo';

export const revalidate = 300;

export const metadata = buildMetadata({
  title: 'Korean Manhwa',
  description: 'Browse all English-translated Korean manhwa and webtoons in crisp HD on MangaStream.pro.',
  path: '/korean',
});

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
