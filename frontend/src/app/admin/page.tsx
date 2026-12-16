'use client';

import { useEffect, useState } from 'react';
import { Shield, Users, Mail, Bell, Download } from 'lucide-react';

type AdminTab = 'overview' | 'users' | 'messages' | 'newsletter';

type AdminUser = {
  id: string;
  email: string;
  displayName: string | null;
  role: 'USER' | 'EDITOR' | 'ADMIN';
  banned: boolean;
  createdAt: string;
};

type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'NEW' | 'IN_PROGRESS' | 'RESOLVED' | 'SPAM';
  createdAt: string;
};

type Subscriber = {
  id: string;
  email: string;
  confirmed: boolean;
  createdAt: string;
};

export default function AdminPage() {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [me, setMe] = useState<{ id?: string; email?: string; role?: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [tabLoading, setTabLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setMe(data?.user || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!me || me.role !== 'ADMIN' || tab === 'overview') return;
    setTabLoading(true);
    setError(null);
    fetch(`/api/admin/${tab}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Failed to load data');
        if (tab === 'users') setUsers(data.users || []);
        if (tab === 'messages') setMessages(data.messages || []);
        if (tab === 'newsletter') setSubscribers(data.subscribers || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setTabLoading(false));
  }, [tab, me]);

  const updateUser = async (id: string, patch: { role?: AdminUser['role']; banned?: boolean }) => {
    setError(null);
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Failed to update user');
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));
  };

  const updateMessageStatus = async (id: string, status: ContactMessage['status']) => {
    setError(null);
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Failed to update message');
      return;
    }
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
  };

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
              Signed in as {me.email} ({me.role})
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

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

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
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 overflow-x-auto">
          {tabLoading ? (
            <p className="p-6 text-sm text-slate-400">Loading users...</p>
          ) : users.length === 0 ? (
            <p className="p-6 text-sm text-slate-400">No users found.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-white">{u.displayName || '—'}</div>
                      <div className="text-xs text-slate-400">{u.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        disabled={u.id === me.id}
                        onChange={(e) => updateUser(u.id, { role: e.target.value as AdminUser['role'] })}
                        className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200 disabled:opacity-50"
                      >
                        <option value="USER">USER</option>
                        <option value="EDITOR">EDITOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span className={u.banned ? 'text-rose-400' : 'text-emerald-400'}>
                        {u.banned ? 'Banned' : 'Active'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={u.id === me.id}
                        onClick={() => updateUser(u.id, { banned: !u.banned })}
                        className="rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                      >
                        {u.banned ? 'Unban' : 'Ban'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'messages' && (
        <div className="space-y-3">
          {tabLoading ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
              Loading messages...
            </div>
          ) : messages.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
              No contact messages yet.
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-white">{m.subject}</span>
                    <span className="ml-2 text-xs text-slate-400">
                      from {m.name} ({m.email})
                    </span>
                  </div>
                  <select
                    value={m.status}
                    onChange={(e) => updateMessageStatus(m.id, e.target.value as ContactMessage['status'])}
                    className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200"
                  >
                    <option value="NEW">NEW</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="SPAM">SPAM</option>
                  </select>
                </div>
                <p className="text-sm text-slate-300 whitespace-pre-wrap">{m.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'newsletter' && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-300">
              {tabLoading ? 'Loading...' : `${subscribers.length} subscriber(s)`}
            </p>
            <a
              href="/api/admin/newsletter/export"
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </a>
          </div>
          {!tabLoading && subscribers.length > 0 && (
            <ul className="divide-y divide-slate-800/70 text-sm">
              {subscribers.map((s) => (
                <li key={s.id} className="flex items-center justify-between py-2">
                  <span className="text-slate-200">{s.email}</span>
                  <span className={s.confirmed ? 'text-xs text-emerald-400' : 'text-xs text-slate-400'}>
                    {s.confirmed ? 'Confirmed' : 'Pending'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
