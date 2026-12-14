import { Suspense } from 'react';
import CatalogView from '@/components/CatalogView';

export default function JapanesePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400">Loading Japanese manga...</div>}>
      <CatalogView
        heading="Japanese Manga"
        subheading="English-translated Japanese manga series"
        defaultSort="ID_DESC"
        fixedCountry="JP"
      />
    </Suspense>
  );
}
