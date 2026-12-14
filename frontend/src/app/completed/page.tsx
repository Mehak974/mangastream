import { CatalogSsrPage } from '@/lib/catalog-ssr';

export const revalidate = 300;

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
