import { Suspense } from 'react';
import CatalogView from '@/components/CatalogView';

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400">Loading catalog...</div>}>
      <CatalogView
        heading="Catalogue"
        subheading="Browse all English manga, manhwa, and webtoons on MangaStream.pro"
        defaultSort="ID_DESC"
      />
    </Suspense>
  );
}
