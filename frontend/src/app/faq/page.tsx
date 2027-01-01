import { buildMetadata, faqSchema } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Frequently Asked Questions',
  description: '20+ answers to common questions about reading English manga, manhwa, and webtoons on MangaStream.pro.',
  path: '/faq',
});

const FAQ_SECTIONS = [
  {
    category: 'Getting Started',
    items: [
      {
        q: 'What is MangaStream.pro?',
        a: 'MangaStream.pro is an online reader built for English-translated manga, manhwa, and webtoons. It focuses on fast chapter loading, clean layouts, and reliable reading progress.',
      },
      {
        q: 'Do I need an account to read?',
        a: 'No. You can browse the catalog and read any available chapter without signing in. An account is only needed if you want to save bookmarks and sync your history.',
      },
      {
        q: 'Is MangaStream.pro free?',
        a: 'Yes, browsing and reading chapters on MangaStream.pro is free.',
      },
      {
        q: 'Are all titles in English?',
        a: 'Yes. MangaStream.pro is an English-only platform, so titles, descriptions, and chapters are presented in English.',
      },
      {
        q: 'How do I find a specific series?',
        a: 'Use the search bar in the top navigation or open the Catalog page to search by English title.',
      },
    ],
  },
  {
    category: 'Reader & Reading Modes',
    items: [
      {
        q: 'What reading modes are available?',
        a: 'You can switch between Vertical Strip mode (best for manhwa and webtoons) and Single Page mode (best for traditional manga).',
      },
      {
        q: 'How do I switch between Vertical Strip and Single Page?',
        a: 'Open any chapter and click the mode toggle button in the top-right corner of the reader toolbar.',
      },
      {
        q: 'Does MangaStream work on mobile phones and tablets?',
        a: 'Yes. The layout, navigation menu, and reader automatically adapt to mobile, tablet, and desktop screens.',
      },
      {
        q: 'Why do some chapters take a moment to load?',
        a: 'High-resolution pages can take a second on slower connections. Switching to Single Page mode can help if you are on limited bandwidth.',
      },
      {
        q: 'Can I install MangaStream as an app on my phone?',
        a: 'Yes. MangaStream.pro includes a web app manifest, so you can add it to your home screen from Chrome or Safari.',
      },
    ],
  },
  {
    category: 'Library, History & Accounts',
    items: [
      {
        q: 'How do I save a series to my Library?',
        a: 'Sign in to your account and open any series page to add it to your Library.',
      },
      {
        q: 'How does Reading History work?',
        a: 'When you are signed in, MangaStream records the last chapter you opened so you can resume from the History page.',
      },
      {
        q: 'Can I sync my progress between my phone and computer?',
        a: 'Yes. As long as you sign in with the same account on both devices, your Library and History stay in sync.',
      },
      {
        q: 'I forgot my password. What should I do?',
        a: 'Reach out to support@mangastream.pro from the email address linked to your account for assistance.',
      },
      {
        q: 'How can I delete my account?',
        a: 'Send a deletion request via our Contact page or email support@mangastream.pro and we will remove your account data.',
      },
    ],
  },
  {
    category: 'Content, Updates & Legal',
    items: [
      {
        q: 'How often are new chapters added?',
        a: 'New English chapters are added as soon as they become available from our sources.',
      },
      {
        q: 'A chapter has missing or broken pages. How do I report it?',
        a: 'Use the Contact page and include the series name and chapter number so we can look into it.',
      },
      {
        q: 'Can I request a new series to be added?',
        a: 'Yes. Send your English title request through the Contact page.',
      },
      {
        q: 'How does MangaStream handle copyright and DMCA requests?',
        a: 'We take copyright seriously and process valid DMCA takedown notices promptly. See our DMCA page for instructions.',
      },
      {
        q: 'Where can I read your Privacy Policy and Terms of Service?',
        a: 'Links to our Privacy Policy, Terms of Service, and DMCA Policy are always available in the footer.',
      },
    ],
  },
];

export default function FaqPage() {
  const faqJsonLd = faqSchema(
    FAQ_SECTIONS.flatMap((s) => s.items.map((i) => ({ question: i.q, answer: i.a })))
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="space-y-3 border-b border-slate-800 pb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Frequently Asked Questions</h1>
        <p className="text-slate-400">
          Common questions about reading English manga and manhwa on MangaStream.pro.
        </p>
      </div>

      <div className="space-y-10">
        {FAQ_SECTIONS.map((section) => (
          <section key={section.category} className="space-y-4">
            <h2 className="text-xl font-bold text-cyan-400">{section.category}</h2>
            <div className="space-y-4">
              {section.items.map((item) => (
                <div key={item.q} className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-2">
                  <h3 className="font-bold text-white">{item.q}</h3>
                  <p className="text-sm leading-relaxed text-slate-300">{item.a}</p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
