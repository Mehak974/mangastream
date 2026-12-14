import Link from 'next/link';

export type MangaCardProps = {
  id: string;
  title: string;
  cover?: string;
  latestChapter?: string;
  source?: string;
};

export function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'series';
}

export default function MangaCard({ title, cover, latestChapter, source }: MangaCardProps) {
  const slug = toSlug(title);
  const href = `/series/${encodeURIComponent(slug)}${source ? `?source=${encodeURIComponent(source)}` : ''}`;

  return (
    <Link
      href={href}
      className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-slate-800/80 bg-slate-900/70 transition hover:-translate-y-0.5 hover:border-cyan-500/50"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-800">
        {cover ? (
          <img
            src={cover}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-500">
            No Cover
          </div>
        )}
        {latestChapter && (
          <span className="absolute bottom-1.5 left-1.5 rounded bg-slate-950/90 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300 border border-cyan-500/20">
            {latestChapter}
          </span>
        )}
      </div>
      <div className="p-2 flex-1 flex items-start">
        <h3 className="line-clamp-2 min-h-[2.25rem] text-xs font-semibold text-slate-100 group-hover:text-cyan-300 transition leading-snug">
          {title}
        </h3>
      </div>
    </Link>
  );
}
