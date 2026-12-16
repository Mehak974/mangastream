'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock } from 'lucide-react';

type HistoryEntry = {
  id: string;
  title: string;
  chapterTitle?: string;
  chapterId?: string;
  updatedAt?: string;
};

export default function HistoryPage() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/history/sync')
      .then((res) => (res.ok ? res.json() : { history: [] }))
      .then((data) => {
        if (active && Array.isArray(data?.history)) setEntries(data.history);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex items-center gap-2.5">
        <Clock className="h-6 w-6 text-cyan-400" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Reading History</h1>
          <p className="text-sm text-slate-400">Pick up right where you left off on MangaStream.pro</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-800/70" />
          ))}
        </div>
      ) : entries.length > 0 ? (
        <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-900/50">
          {entries.map((entry) => (
            <Link
              key={entry.id}
              href={entry.chapterId ? `/reader/${encodeURIComponent(entry.chapterId)}` : `/series/${encodeURIComponent(entry.id)}`}
              className="flex items-center justify-between p-4 hover:bg-slate-800/50 transition"
            >
              <div>
                <p className="font-semibold text-white">{entry.title}</p>
                {entry.chapterTitle && (
                  <p className="text-xs text-cyan-400">{entry.chapterTitle}</p>
                )}
              </div>
              <span className="text-xs text-slate-400">Resume →</span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-12 text-center text-slate-400">
          No reading history yet. Start reading any English series to track progress.
        </div>
      )}
    </div>
  );
}
