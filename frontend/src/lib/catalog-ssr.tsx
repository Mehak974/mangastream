import { Suspense } from 'react';
import CatalogView from '@/components/CatalogView';
import MangaCard from '@/components/MangaCard';
import { getMangaList, isExplicitNSFW } from '@/utils/anilist';

type CatalogSsrProps = {
  heading: string;
  subheading?: string;
  defaultSort?: string;
  fixedStatus?: string;
  fixedCountry?: string;
};

export async function getInitialCatalog({
  sort = 'ID_DESC',
  country,
  status,
  page = 1,
  perPage = 24,
}: {
  sort?: string;
  country?: string;
  status?: string;
  page?: number;
  perPage?: number;
}) {
  try {
    const data = await getMangaList({
      page,
      perPage,
      sort: [sort],
      countryOfOrigin: country,
      status,
    });
    const list = Array.isArray(data?.media) ? data.media : [];
    return list
      .filter((m: { isAdult?: boolean; genres?: string[]; t?: string; tags?: string[] }) =>
        !isExplicitNSFW(m.genres || [], m.t || '', { tags: m.tags || [], isAdult: m.isAdult })
      )
      .map((m: { id: string; t?: string; cover?: string; ch?: string }) => ({
        id: String(m.id),
        title: m.t || 'Untitled',
        cover: m.cover || undefined,
        latestChapter: m.ch && m.ch !== 'Ongoing' ? m.ch : undefined,
      }));
  } catch {
    return [];
  }
}

export async function CatalogSsrPage({
  heading,
  subheading,
  defaultSort = 'ID_DESC',
  fixedStatus,
  fixedCountry,
}: CatalogSsrProps) {
  const initialItems = await getInitialCatalog({
    sort: defaultSort,
    country: fixedCountry,
    status: fixedStatus,
  });

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white sm:text-3xl">{heading}</h1>
            {subheading && <p className="mt-1 text-sm text-slate-400">{subheading}</p>}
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
        heading={heading}
        subheading={subheading}
        defaultSort={defaultSort}
        fixedStatus={fixedStatus}
        fixedCountry={fixedCountry}
        initialItems={initialItems}
      />
    </Suspense>
  );
}
