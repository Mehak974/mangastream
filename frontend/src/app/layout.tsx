import type { Metadata } from 'next';
import Script from 'next/script';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { buildMetadata } from '@/lib/seo';
import { SEO } from '@/lib/site-config';

export const metadata: Metadata = {
  ...buildMetadata({
    title: SEO.title,
    description: SEO.description,
  }),
  title: {
    default: SEO.title,
    template: '%s | MangaStream',
  },
  keywords: SEO.keywords,
  manifest: '/manifest.json',
  verification: {
    yandex: '0c0d3c7a8d2f4b0e',
  },
  icons: {
    icon: '/logo.svg',
    apple: '/logo.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const graphJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://mangastream.pro/#organization',
        name: 'MangaStream',
        url: 'https://mangastream.pro',
        logo: 'https://mangastream.pro/logo.svg',
      },
      {
        '@type': 'WebSite',
        '@id': 'https://mangastream.pro/#website',
        url: 'https://mangastream.pro',
        name: 'MangaStream',
        publisher: { '@id': 'https://mangastream.pro/#organization' },
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://mangastream.pro/browse?q={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-[#0B0F17] text-slate-100 antialiased"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(graphJsonLd) }}
        />
        <Script
          defer
          src="https://analytics.mangareader.pro/script.js"
          data-website-id="2f814bec-0cb4-488e-9938-66226b2d8a81"
          strategy="afterInteractive"
        />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
