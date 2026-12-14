import { Suspense } from 'react';
import CatalogView from '@/components/CatalogView';

export default function ChinesePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400">Loading Chinese manhua...</div>}>
      <CatalogView
        heading="Chinese Manhua"
        subheading="English-translated Chinese manhua series"
        defaultSort="ID_DESC"
        fixedCountry="CN"
      />
    </Suspense>
  );
}
