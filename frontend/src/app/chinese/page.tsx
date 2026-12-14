import { CatalogSsrPage } from '@/lib/catalog-ssr';

export const revalidate = 300;

export default function ChinesePage() {
  return (
    <CatalogSsrPage
      heading="Chinese Manhua"
      subheading="Browse all English-translated Chinese manhua on MangaStream.pro"
      defaultSort="POPULARITY_DESC"
      fixedCountry="CN"
    />
  );
}
