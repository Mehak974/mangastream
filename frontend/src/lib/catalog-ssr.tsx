import { Suspense } from 'react';
import CatalogView from '@/components/CatalogView';
import MangaCard from '@/components/MangaCard';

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
}: {
  sort?: string;
  country?: string;
  status?: string;
}) {
  try {
    const args = [`type: MANGA`, `sort: ${sort}`, `isAdult: false`];
    if (country) args.push(`countryOfOrigin: ${country}`);
    if (status) args.push(`status: ${status}`);
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        query: `query { Page(page: 1, perPage: 24) { media(${args.join(', ')}) { id title { english romaji } coverImage { large } chapters } } }`,
      }),
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    const list = json?.data?.Page?.media || [];
    return list.map((m: { id: number; title?: { english?: string; romaji?: string }; coverImage?: { large?: string }; chapters?: number }) => ({
      id: String(m.id),
      title: m.title?.english || m.title?.romaji || 'Untitled',
      cover: m.coverImage?.large || undefined,
      latestChapter: m.chapters ? `Ch. ${m.chapters}` : undefined,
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
