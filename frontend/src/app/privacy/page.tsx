import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Privacy Policy',
  description: 'Privacy Policy explaining how MangaStream.pro collects, uses, and protects your data.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8 text-slate-300 leading-relaxed">
      <div className="space-y-2 border-b border-slate-800 pb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Privacy Policy</h1>
        <p className="text-sm text-slate-400">Last Updated: December 2026 · MangaStream (mangastream.pro)</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">1. Information We Collect</h2>
        <p>
          MangaStream.pro collects only the information necessary to operate the service, authenticate user accounts, and synchronize reading progress:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-sm">
          <li><strong>Account Data:</strong> Username, email address, and securely hashed password when you register.</li>
          <li><strong>Reading Activity:</strong> Bookmarked series in your Library and chapter progress in your History.</li>
          <li><strong>Technical Logs:</strong> Standard server logs (IP address, user-agent, request timestamps) used strictly for security, rate limiting, and abuse prevention.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">2. How We Use Your Data</h2>
        <p>
          We use your information exclusively to provide and improve MangaStream.pro, maintain account security, prevent automated abuse, and respond to support or legal inquiries. We never sell or rent your personal information to third parties.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">3. Cookies &amp; Local Storage</h2>
        <p>
          We use essential HTTP-only cookies for session authentication and local browser storage for reader preferences (such as Vertical Strip vs. Single Page mode).
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">4. Data Retention &amp; Deletion</h2>
        <p>
          You may request deletion of your account and associated reading data at any time by contacting{' '}
          <span className="text-cyan-400 font-semibold">support@mangastream.pro</span>.
        </p>
      </section>
    </div>
  );
}
