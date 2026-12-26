import { CatalogSsrPage } from '@/lib/catalog-ssr';
import { buildMetadata } from '@/lib/seo';

export const revalidate = 300;

export const metadata = buildMetadata({
  title: 'Completed Series',
  description: 'Finished English-translated manga, manhwa, and manhua ready to binge on MangaStream.pro.',
  path: '/completed',
});

export default function CompletedPage() {
  return (
    <CatalogSsrPage
      heading="Completed Series"
      subheading="Finished English-translated manga, manhwa, and manhua ready to binge"
      defaultSort="POPULARITY_DESC"
      fixedStatus="FINISHED"
    />
  );
}
