import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'DMCA Takedown Policy',
  description: 'Digital Millennium Copyright Act (DMCA) policy and takedown procedure for MangaStream.pro.',
  path: '/dmca',
});

export default function DmcaPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8 text-slate-300 leading-relaxed">
      <div className="space-y-2 border-b border-slate-800 pb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">DMCA Takedown Policy</h1>
        <p className="text-sm text-slate-400">Effective Date: December 2026 · MangaStream (mangastream.pro)</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">1. Respect for Intellectual Property</h2>
        <p>
          MangaStream.pro (&ldquo;MangaStream&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;) respects the intellectual property rights of creators, publishers, translators, and licensors. In accordance with the Digital Millennium Copyright Act (17 U.S.C. § 512), we respond expeditiously to valid notices of alleged copyright infringement.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">2. How to Submit a DMCA Notice</h2>
        <p>
          If you are a copyright owner or an agent authorized to act on behalf of one, please send a written takedown notice containing all of the following information:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-sm text-slate-300">
          <li>A physical or electronic signature of a person authorized to act on behalf of the owner of an exclusive right that is allegedly infringed.</li>
          <li>Identification of the copyrighted work claimed to have been infringed, or a representative list of such works.</li>
          <li>Identification of the material that is claimed to be infringing and information reasonably sufficient to permit us to locate the material (including exact <code className="text-cyan-400">mangastream.pro</code> URLs).</li>
          <li>Information reasonably sufficient to permit us to contact you, such as an address, telephone number, and email address.</li>
          <li>A statement that you have a good faith belief that use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law.</li>
          <li>A statement that the information in the notification is accurate, and under penalty of perjury, that you are authorized to act on behalf of the owner of an exclusive right that is allegedly infringed.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">3. Where to Send Notices</h2>
        <p>
          Please send all DMCA notices to our designated copyright agent at{' '}
          <span className="text-cyan-400 font-semibold">dmca@mangastream.pro</span> or via our Contact page. Incomplete notices may delay processing.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">4. Counter-Notification</h2>
        <p>
          If you believe that material removed or disabled as a result of a DMCA notice is not infringing, or that you have authorization from the copyright owner, you may submit a counter-notification containing your contact details, identification of the removed material, and a statement under penalty of perjury that the removal was a mistake or misidentification.
        </p>
      </section>
    </div>
  );
}
