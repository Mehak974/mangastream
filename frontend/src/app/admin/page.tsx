'use client';

import { useEffect, useState } from 'react';
import { Shield, Users, Mail, Bell } from 'lucide-react';

type AdminTab = 'overview' | 'users' | 'messages' | 'newsletter';

export default function AdminPage() {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [me, setMe] = useState<{ email?: string; role?: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setMe(data?.user || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="mx-auto max-w-6xl px-4 py-12 text-slate-400">Loading admin panel...</div>;
  }

  if (!me || me.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
        <Shield className="mx-auto h-10 w-10 text-rose-400" />
        <h1 className="text-xl font-bold text-white">Access Denied</h1>
        <p className="text-sm text-slate-400">
          {me ? 'You do not have permission to view this page.' : 'Please sign in with an admin account.'}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="flex items-center gap-3">
          <Shield className="h-7 w-7 text-cyan-400" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">MangaStream Admin</h1>
            <p className="text-sm text-slate-400">
              {me?.email ? `Signed in as ${me.email} (${me.role || 'user'})` : 'Not signed in'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'overview', label: 'Overview', icon: Shield },
              { id: 'users', label: 'Users', icon: Users },
              { id: 'messages', label: 'Messages', icon: Mail },
              { id: 'newsletter', label: 'Newsletter', icon: Bell },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                tab === id
                  ? 'bg-cyan-500 text-slate-950'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Brand</p>
            <p className="text-lg font-bold text-white">mangastream.pro</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Blog Module</p>
            <p className="text-lg font-bold text-slate-300">Disabled</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">API Status</p>
            <p className="text-lg font-bold text-cyan-400">Connected</p>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-sm text-slate-400">
          User management connects to <code className="text-cyan-400">/api/admin/users/[id]</code> once your PostgreSQL database is connected.
        </div>
      )}

      {tab === 'messages' && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-sm text-slate-400">
          Contact messages connect to <code className="text-cyan-400">/api/admin/messages/[id]</code> once your PostgreSQL database is connected.
        </div>
      )}

      {tab === 'newsletter' && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-sm text-slate-400">
          Newsletter subscribers connect to <code className="text-cyan-400">/api/admin/newsletter/export</code> once your PostgreSQL database is connected.
        </div>
      )}
    </div>
  );
}
