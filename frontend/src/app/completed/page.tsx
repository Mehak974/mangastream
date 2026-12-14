import { Suspense } from 'react';
import CatalogView from '@/components/CatalogView';

export default function CompletedPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400">Loading completed...</div>}>
      <CatalogView
        heading="Completed Series"
        subheading="Finished and completed English manga &amp; manhwa"
        defaultSort="ID_DESC"
        fixedStatus="FINISHED"
      />
    </Suspense>
  );
}
