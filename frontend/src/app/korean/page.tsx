import { Suspense } from 'react';
import CatalogView from '@/components/CatalogView';

export default function KoreanPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400">Loading Korean manhwa...</div>}>
      <CatalogView
        heading="Korean Manhwa"
        subheading="English-translated Korean manhwa and webtoons"
        defaultSort="ID_DESC"
        fixedCountry="KR"
      />
    </Suspense>
  );
}
