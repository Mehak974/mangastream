import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#080B11] text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2 max-w-md">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <img src="/logo.svg" alt="MangaStream" className="h-8 w-8 rounded-lg" />
              <span className="text-base font-extrabold text-white">
                Manga<span className="text-cyan-400">Stream</span>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-slate-400">
              MangaStream.pro delivers fast, high-definition English manga, manhwa, and webtoon streaming with synced reading progress across devices.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/browse" className="hover:text-cyan-400 transition">Catalog</Link>
            <Link href="/trending" className="hover:text-cyan-400 transition">Popular</Link>
            <Link href="/completed" className="hover:text-cyan-400 transition">Completed</Link>
            <Link href="/korean" className="hover:text-cyan-400 transition">Korean Manhwa</Link>
            <Link href="/japanese" className="hover:text-cyan-400 transition">Japanese Manga</Link>
            <Link href="/chinese" className="hover:text-cyan-400 transition">Chinese Manhua</Link>
            <Link href="/about" className="hover:text-cyan-400 transition">About</Link>
            <Link href="/faq" className="hover:text-cyan-400 transition">FAQ</Link>
            <Link href="/dmca" className="hover:text-cyan-400 transition">DMCA</Link>
            <Link href="/privacy" className="hover:text-cyan-400 transition">Privacy</Link>
            <Link href="/terms" className="hover:text-cyan-400 transition">Terms</Link>
            <Link href="/contact" className="hover:text-cyan-400 transition">Contact</Link>
            <Link href="/sitemap" className="hover:text-cyan-400 transition">Sitemap</Link>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800/60 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-300">
          <span>© {new Date().getFullYear()} MangaStream (mangastream.pro). All rights reserved.</span>
          <span>English Edition · Built for Speed</span>
        </div>
      </div>
    </footer>
  );
}
