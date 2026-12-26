import { CatalogSsrPage } from '@/lib/catalog-ssr';
import { buildMetadata } from '@/lib/seo';

export const revalidate = 300;

export const metadata = buildMetadata({
  title: 'Chinese Manhua',
  description: 'Browse all English-translated Chinese manhua in crisp HD on MangaStream.pro.',
  path: '/chinese',
});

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
