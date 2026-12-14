'use client';

import { useState } from 'react';
import { Mail, MessageSquare, ShieldAlert, Send } from 'lucide-react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Support');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setFeedback('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setFeedback(data?.error || 'Could not send message. Please try again.');
      } else {
        setStatus('sent');
        setFeedback('Your message has been sent. We will reply as soon as possible.');
        setName('');
        setEmail('');
        setMessage('');
      }
    } catch {
      setStatus('error');
      setFeedback('Network error. Please try again later.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
      <div className="space-y-3 border-b border-slate-800 pb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Contact MangaStream</h1>
        <p className="text-slate-400 max-w-2xl">
          Have a question, broken chapter report, series request, or DMCA inquiry? Send us a message below.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-2">
            <Mail className="h-5 w-5 text-cyan-400" />
            <h2 className="font-bold text-white">General Support</h2>
            <p className="text-sm text-slate-400">Account help, bug reports, and feedback.</p>
            <p className="text-sm font-semibold text-cyan-400">support@mangastream.pro</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-2">
            <ShieldAlert className="h-5 w-5 text-cyan-400" />
            <h2 className="font-bold text-white">DMCA &amp; Copyright</h2>
            <p className="text-sm text-slate-400">Include exact URLs and proof of ownership.</p>
            <p className="text-sm font-semibold text-cyan-400">dmca@mangastream.pro</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-2">
            <MessageSquare className="h-5 w-5 text-cyan-400" />
            <h2 className="font-bold text-white">Response Time</h2>
            <p className="text-sm text-slate-400">We review messages daily and reply within 24–48 hours.</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 space-y-5"
        >
          {feedback && (
            <div
              className={`rounded-xl border px-4 py-3 text-sm ${
                status === 'sent'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
              }`}
            >
              {feedback}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Your Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Topic
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="General Support">General Support</option>
              <option value="Broken Chapter / Missing Pages">Broken Chapter / Missing Pages</option>
              <option value="Series Request">Series Request</option>
              <option value="DMCA / Copyright">DMCA / Copyright</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Message
            </label>
            <textarea
              required
              rows={7}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message here..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={status === 'sending'}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {status === 'sending' ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
