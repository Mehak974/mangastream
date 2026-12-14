import { Suspense } from 'react';
import CatalogView from '@/components/CatalogView';

export default function TrendingPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400">Loading popular...</div>}>
      <CatalogView
        heading="Popular Series"
        subheading="Most-read English manga and manhwa on MangaStream"
        defaultSort="POPULARITY_DESC"
      />
    </Suspense>
  );
}
