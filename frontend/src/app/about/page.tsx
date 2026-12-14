import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'About MangaStream',
  description: 'Learn about MangaStream.pro — fast, clean English manga and manhwa streaming.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="text-3xl font-extrabold text-white">About MangaStream</h1>
      <p className="text-slate-300 leading-relaxed">
        MangaStream (mangastream.pro) is built for readers who want instant access to English-translated manga, manhwa, and webtoons without cluttered interfaces or slow page loads.
      </p>
      <p className="text-slate-400 leading-relaxed">
        Our platform focuses on crisp high-definition chapter streaming, synchronized reading history, and a distraction-free reading experience across desktop and mobile.
      </p>
    </div>
  );
}
