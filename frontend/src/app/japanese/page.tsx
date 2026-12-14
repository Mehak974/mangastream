import { CatalogSsrPage } from '@/lib/catalog-ssr';

export const revalidate = 300;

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
