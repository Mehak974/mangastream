import SeriesClient from './SeriesClient';

export const revalidate = 3600;

async function getSeriesSsr(titleParam: string) {
  const search = decodeURIComponent(titleParam).replace(/-/g, ' ');
  try {
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        query: `query ($search: String) {
          Media(search: $search, type: MANGA, isAdult: false) {
            id
            title { english romaji }
            description(asHtml: false)
            coverImage { large }
            genres
            countryOfOrigin
            status
            averageScore
            chapters
          }
        }`,
        variables: { search },
      }),
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    const m = json?.data?.Media;
    if (!m) return null;
    return {
      id: String(m.id),
      title: m.title?.english || m.title?.romaji || search,
      description: m.description ? m.description.replace(/<[^>]+>/g, '') : undefined,
      cover: m.coverImage?.large || undefined,
      genres: Array.isArray(m.genres) ? m.genres : [],
      tags: [],
      country: m.countryOfOrigin || undefined,
      ongoing: m.status === 'RELEASING',
      rating: m.averageScore ? Number((m.averageScore / 20).toFixed(1)) : undefined,
      ch: m.chapters ? String(m.chapters) : undefined,
      chapters: [],
    };
  } catch {
    return null;
  }
}

export default async function SeriesPage({ params }: { params: Promise<{ title: string }> }) {
  const { title } = await params;
  const initialSeries = await getSeriesSsr(title);
  return <SeriesClient titleParam={title} initialSeries={initialSeries} />;
}
