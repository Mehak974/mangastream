import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Terms of Service',
  description: 'Terms of Service governing the use of MangaStream.pro.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8 text-slate-300 leading-relaxed">
      <div className="space-y-2 border-b border-slate-800 pb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Terms of Service</h1>
        <p className="text-sm text-slate-400">Last Updated: December 2026 · MangaStream (mangastream.pro)</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">1. Acceptance of Terms</h2>
        <p>
          By accessing or using MangaStream.pro, you agree to be bound by these Terms of Service and all applicable laws. If you do not agree with any part of these terms, you must discontinue use of the site.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">2. Permitted Use</h2>
        <p>
          MangaStream.pro is provided for personal, non-commercial reading. You agree not to scrape, mirror, automate bulk downloads, bypass rate limits, or interfere with the normal operation of our servers.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">3. User Accounts</h2>
        <p>
          You are responsible for maintaining the confidentiality of your account credentials and for all activity occurring under your account. We reserve the right to suspend accounts that engage in abuse, spam, or security violations.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">4. Disclaimer &amp; Limitation of Liability</h2>
        <p>
          MangaStream.pro is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind. We are not liable for any indirect, incidental, or consequential damages arising from your use of the platform.
        </p>
      </section>
    </div>
  );
}
