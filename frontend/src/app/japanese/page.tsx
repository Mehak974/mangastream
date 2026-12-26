import { CatalogSsrPage } from '@/lib/catalog-ssr';
import { buildMetadata } from '@/lib/seo';

export const revalidate = 300;

export const metadata = buildMetadata({
  title: 'Japanese Manga',
  description: 'Browse all English-translated Japanese manga in crisp HD on MangaStream.pro.',
  path: '/japanese',
});

export default function JapanesePage() {
  return (
    <CatalogSsrPage
      heading="Japanese Manga"
      subheading="Browse all English-translated Japanese manga on MangaStream.pro"
      defaultSort="POPULARITY_DESC"
      fixedCountry="JP"
    />
  );
}
