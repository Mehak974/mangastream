import { Suspense } from 'react';
import CatalogView from '@/components/CatalogView';
import MangaCard from '@/components/MangaCard';

export const revalidate = 300;

async function getInitialCatalog() {
  const apiBase = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'https://api.mangastream.pro';
  try {
    const res = await fetch(`${apiBase}/api/anilist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `query { Page(page: 1, perPage: 24) { media(type: MANGA, sort: ID_DESC, isAdult: false) { id title { english romaji } coverImage { large } chapters } } }`,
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

export default async function BrowsePage() {
  const initialItems = await getInitialCatalog();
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
        defaultSort="ID_DESC"
        initialItems={initialItems}
      />
    </Suspense>
  );
}
