import "server-only";
import { SITE_URL } from "@/lib/site-config";

const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const DEFAULT_KEY = "mangastream-indexnow-key";
const DEFAULT_HOST = new URL(SITE_URL).host;

export const ALL_DOMAINS = [DEFAULT_HOST];

export type IndexNowResult = {
  ok: boolean;
  status: number;
  submitted: number;
  error?: string;
};

export async function submitToIndexNow(urls: string[], host?: string): Promise<IndexNowResult> {
  const key = process.env.INDEXNOW_KEY || DEFAULT_KEY;
  if (!key) {
    return { ok: false, status: 500, submitted: 0, error: "INDEXNOW_KEY not configured" };
  }

  const targetHost = host || DEFAULT_HOST;
  const seen = new Set<string>();
  const validUrls: string[] = [];

  for (const raw of urls) {
    try {
      const parsed = new URL(raw);
      if ((parsed.protocol === "http:" || parsed.protocol === "https:") && parsed.host === targetHost) {
        const normalized = parsed.toString();
        if (!seen.has(normalized)) {
          seen.add(normalized);
          validUrls.push(normalized);
          if (validUrls.length >= 10000) break;
        }
      }
    } catch {
      // Skip malformed URLs
    }
  }

  if (validUrls.length === 0) {
    return { ok: false, status: 400, submitted: 0, error: "No valid URLs for host" };
  }

  try {
    const domainUrl = `https://${targetHost}`;
    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: targetHost,
        key,
        keyLocation: `${domainUrl}/${key}.txt`,
        urlList: validUrls,
      }),
    });

    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 300) || res.statusText;
      console.error(`IndexNow submission failed for ${targetHost} (HTTP ${res.status}):`, detail);
      return { ok: false, status: res.status, submitted: 0, error: detail };
    }

    return { ok: true, status: res.status, submitted: validUrls.length };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network error";
    console.error(`IndexNow submission failed for ${targetHost} (non-fatal):`, err);
    return { ok: false, status: 500, submitted: 0, error: message };
  }
}

/** Convenience wrapper for a single URL. */
export async function submitUrlToIndexNow(url: string): Promise<IndexNowResult> {
  return submitToIndexNow([url]);
}

/** Submit a batch of relative paths across all active domains */
export async function submitPathsToAllDomains(paths: string[]): Promise<void> {
  for (const domain of ALL_DOMAINS) {
    const urls = paths.map((p) => `https://${domain}${p.startsWith("/") ? p : `/${p}`}`);
    await submitToIndexNow(urls, domain);
  }
}
