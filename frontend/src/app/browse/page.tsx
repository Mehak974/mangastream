import { Suspense } from 'react';
import CatalogView from '@/components/CatalogView';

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
    <Suspense fallback={<div className="p-8 text-center text-slate-400">Loading catalog...</div>}>
      <CatalogView
        heading="Catalogue"
        subheading="Browse all English manga, manhwa, and webtoons on MangaStream.pro"
        defaultSort="ID_DESC"
        initialItems={initialItems}
      />
    </Suspense>
  );
}
