import { redirect } from 'next/navigation';

export default async function MangaRedirectPage({
  params,
}: {
  params: Promise<{ title: string }>;
}) {
  const { title } = await params;
  redirect(`/series/${encodeURIComponent(title)}`);
}
