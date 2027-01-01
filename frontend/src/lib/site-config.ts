/**
 * site-config.ts — MangaStream (mangastream.pro) brand & platform configuration
 */

export type AdConfig = {
  aadsUnitId: string;
  aadsFloatUnitId: string;
  aadsBgColor: string;
  aadsTitleColor: string;
  googleVerification: string;
  bingVerification: string;
  hilltopVerification?: string;
  hilltopDirectLink?: string;
  hilltopVastUrl?: string;
  popunderSrc?: string;
  umamiSrc?: string;
  umamiWebsiteId?: string;
};

export type SeoConfig = {
  title: string;
  tagline: string;
  description: string;
  ogImage: string;
  twitterHandle: string;
  keywords: string;
};

export type ThemeConfig = {
  accentColor: string;
  accentHover: string;
  bgDark: string;
  bgCard: string;
  fontFamily: string;
};

export type SiteConfig = {
  name: string;
  profile: 'mangastream.pro' | 'dev';
  url: string;
  ads: AdConfig;
  seo: SeoConfig;
  theme: ThemeConfig;
};

const MANGASTREAM_CONFIG: SiteConfig = {
  name: 'MangaStream',
  profile: 'mangastream.pro',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://mangastream.pro',
  ads: {
    aadsUnitId: process.env.NEXT_PUBLIC_AADS_UNIT_ID || '',
    aadsFloatUnitId: process.env.NEXT_PUBLIC_AADS_FLOAT_UNIT_ID || '',
    aadsBgColor: '0B0F17',
    aadsTitleColor: '06B6D4',
    googleVerification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || '',
    bingVerification: process.env.NEXT_PUBLIC_BING_VERIFICATION || '',
    hilltopVerification: process.env.NEXT_PUBLIC_HILLTOP_VERIFICATION || '',
    hilltopDirectLink: process.env.NEXT_PUBLIC_HILLTOP_DIRECT_LINK || '',
    hilltopVastUrl: process.env.NEXT_PUBLIC_HILLTOP_VAST_URL || '',
    popunderSrc: process.env.NEXT_PUBLIC_POPUNDER_SRC || '',
    umamiSrc: process.env.NEXT_PUBLIC_UMAMI_SRC || '',
    umamiWebsiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || '',
  },
  seo: {
    title: 'MangaStream — Stream HD Manga, Manhwa & Webtoons Online',
    tagline: 'Stream HD Manga & Manhwa Chapters Instantly',
    description:
      'Discover and stream thousands of English-translated manga, manhwa, and webtoon chapters in crisp HD on MangaStream.pro. Zero clutter, instant page loads, and synced reading progress.',
    ogImage: '/og-default.svg',
    twitterHandle: 'mangastreampro',
    keywords:
      'mangastream, mangastream.pro, stream manga online, read manhwa free, hd webtoons, english manga chapters, latest manhwa releases, action manhwa, fantasy manga',
  },
  theme: {
    accentColor: '#06B6D4',
    accentHover: '#22D3EE',
    bgDark: '#0B0F17',
    bgCard: '#111827',
    fontFamily: 'Plus Jakarta Sans',
  },
};

export const siteConfig: SiteConfig = MANGASTREAM_CONFIG;

export const SITE_NAME = siteConfig.name;
export const SITE_URL = siteConfig.url.replace(/\/+$/, '');
export const SEO = siteConfig.seo;
export const THEME = siteConfig.theme;
export const ADS = siteConfig.ads;
export const HILLTOP_DIRECT_LINK = ADS.hilltopDirectLink || '';
export const HILLTOP_VAST_URL = ADS.hilltopVastUrl || '';
