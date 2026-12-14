import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ title: string }>;
}): Promise<Metadata> {
  const { title } = await params;
  const decoded = decodeURIComponent(title).replace(/-/g, ' ');
  const fallbackTitle = decoded.replace(/\b\w/g, (c) => c.toUpperCase());

  let seriesTitle = fallbackTitle;
  let description = `Read ${fallbackTitle} in English HD on MangaStream.pro.`;
  let image: string | undefined;

  try {
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `query ($search: String) {
          Media(search: $search, type: MANGA) {
            title { english romaji }
            description(asHtml: false)
            coverImage { large }
          }
        }`,
        variables: { search: decoded },
      }),
      next: { revalidate: 86400 },
    });
    if (res.ok) {
      const json = await res.json();
      const media = json?.data?.Media;
      if (media) {
        seriesTitle = media.title?.english || media.title?.romaji || fallbackTitle;
        if (media.description) {
          description = media.description.replace(/<[^>]+>/g, '').slice(0, 160);
        }
        image = media.coverImage?.large || undefined;
      }
    }
  } catch {}

  return buildMetadata({
    title: `${seriesTitle} — Read English Chapters`,
    description,
    path: `/series/${encodeURIComponent(title)}`,
    type: 'article',
    image,
  });
}

export default function SeriesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
