/**
 * dmcaBlacklist.ts — DMCA Takedown Registry
 */

import { slugify } from '@/utils/slugify';

export const BLOCKED_MANGA_SLUGS = new Set<string>([]);

export function isBlockedManga(titleOrSlug: string): boolean {
  if (!titleOrSlug) return false;
  return BLOCKED_MANGA_SLUGS.has(slugify(titleOrSlug));
}
