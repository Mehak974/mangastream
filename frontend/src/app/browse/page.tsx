import { Suspense } from 'react';
import CatalogView from '@/components/CatalogView';
import MangaCard from '@/components/MangaCard';
import { getInitialCatalog } from '@/lib/catalog-ssr';
import { buildMetadata } from '@/lib/seo';

export const revalidate = 300;

export const metadata = buildMetadata({
  title: 'Browse Catalogue',
  description: 'Browse all English-translated manga, manhwa, and webtoons on MangaStream.pro.',
  path: '/browse',
});

export default async function BrowsePage() {
  const initialItems = await getInitialCatalog({ sort: 'POPULARITY_DESC' });
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white sm:text-3xl">Catalogue</h1>
            <p className="mt-1 text-sm text-slate-400">Browse all English manga, manhwa, and webtoons on MangaStream.pro</p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {initialItems.map((m: { id: string; title: string; cover?: string; latestChapter?: string }) => (
              <MangaCard key={m.id} id={m.id} title={m.title} cover={m.cover} latestChapter={m.latestChapter} />
            ))}
          </div>
        </div>
      }
    >
      <CatalogView
        heading="Catalogue"
        subheading="Browse all English manga, manhwa, and webtoons on MangaStream.pro"
        defaultSort="POPULARITY_DESC"
        initialItems={initialItems}
      />
    </Suspense>
  );
}
