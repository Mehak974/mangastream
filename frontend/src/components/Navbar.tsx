'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { Search, BookOpen, Flame, Bookmark, Clock, User, Menu, X } from 'lucide-react';
import { toSlug } from '@/components/MangaCard';

type SearchResult = {
  id: string;
  title: string;
  cover?: string;
  ch?: string;
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<{ displayName?: string | null; email: string; role?: string } | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active) setUser(d?.user ?? null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    router.refresh();
  };

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(() => {
      fetch(`/api/manga/browse?search=${encodeURIComponent(q)}&perPage=6`)
        .then((res) => (res.ok ? res.json() : { media: [] }))
        .then((data) => {
          const list = Array.isArray(data?.media) ? data.media : [];
          setResults(
            list.slice(0, 6).map((m: Record<string, string>) => ({
              id: String(m.id),
              title: m.title || m.t || 'Untitled',
              cover: m.cover,
              ch: m.ch,
            }))
          );
          setShowDropdown(true);
        })
        .catch(() => {});
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setMobileOpen(false);
    router.push(`/browse?q=${encodeURIComponent(trimmed)}`);
  };

  const navLinks = [
    { href: '/', label: 'Home', icon: BookOpen },
    { href: '/browse', label: 'Catalog', icon: Search },
    { href: '/trending', label: 'Popular', icon: Flame },
    { href: '/library', label: 'Library', icon: Bookmark },
    { href: '/history', label: 'History', icon: Clock },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#0B0F17]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <img src="/logo.svg" alt="MangaStream" className="h-9 w-9 rounded-lg" />
          <div className="flex flex-col leading-none">
            <span className="text-lg font-extrabold tracking-tight text-white">
              Manga<span className="text-cyan-400">Stream</span>
            </span>
            <span className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
              mangastream.pro
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <div ref={searchRef} className="hidden sm:block relative">
            <form onSubmit={handleSearch} className="flex items-center relative">
              <Search className="absolute left-3 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                type="search"
                value={query}
                onFocus={() => results.length > 0 && setShowDropdown(true)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search English titles..."
                className="w-52 lg:w-64 rounded-full border border-slate-700/80 bg-slate-900/90 py-1.5 pl-9 pr-4 text-sm text-slate-100 placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
              />
            </form>
            {showDropdown && results.length > 0 && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-800 bg-[#0B0F17] p-2 shadow-xl z-50 space-y-1">
                {results.map((item) => (
                  <Link
                    key={item.id}
                    href={`/series/${encodeURIComponent(toSlug(item.title))}`}
                    onClick={() => setShowDropdown(false)}
                    className="flex items-center gap-3 rounded-lg p-2 hover:bg-slate-800/70 transition"
                  >
                    {item.cover && (
                      <img src={item.cover} alt={item.title} className="h-12 w-8 rounded object-cover shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-white">{item.title}</p>
                      {item.ch && <p className="text-[11px] text-cyan-400">{item.ch}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {user ? (
            <div className="hidden sm:inline-flex items-center gap-2">
              <Link
                href="/library"
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 border border-slate-700 px-3.5 py-1.5 text-sm font-semibold text-cyan-400 transition hover:bg-slate-700"
              >
                <User className="h-4 w-4" />
                {user.displayName || user.email.split('@')[0]}
              </Link>
              {user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="rounded-full bg-cyan-500/15 border border-cyan-500/40 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/25"
                >
                  Admin Panel
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-cyan-500 px-4 py-1.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              <User className="h-4 w-4" />
              Sign In
            </Link>
          )}

          <button
            key="mobile-search"
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Search"
            className="sm:hidden rounded-lg p-2 text-slate-300 hover:bg-slate-800"
          >
            <Search className="h-5 w-5" />
          </button>

          <button
            key="mobile-menu"
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            className="md:hidden rounded-lg p-2 text-slate-300 hover:bg-slate-800"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0B0F17] px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search English titles..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
            />
            {results.length > 0 && (
              <div className="mt-2 rounded-xl border border-slate-800 bg-[#0B0F17] p-2 space-y-1">
                {results.map((item) => (
                  <Link
                    key={item.id}
                    href={`/series/${encodeURIComponent(toSlug(item.title))}`}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-lg p-2 hover:bg-slate-800/70 transition"
                  >
                    {item.cover && (
                      <img src={item.cover} alt={item.title} className="h-10 w-7 rounded object-cover shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-white">{item.title}</p>
                      {item.ch && <p className="text-[11px] text-cyan-400">{item.ch}</p>}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </form>
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg bg-slate-900/80 px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                <Icon className="h-4 w-4 text-cyan-400" />
                {label}
              </Link>
            ))}
          </div>
          <Link
            href="/login"
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 py-2.5 text-sm font-semibold text-slate-950"
          >
            <User className="h-4 w-4" />
            Sign In / Register
          </Link>
        </div>
      )}
    </header>
  );
}
