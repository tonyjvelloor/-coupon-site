/**
 * Shared SEO utilities for metadata freshness, URL normalization,
 * and crawl-budget quality gates.
 */

const FULL_MONTH_YEAR_RE =
  /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+202\d\b/gi;

const SHORT_MONTH_YEAR_RE =
  /\b(?:Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\.?\s+202\d\b/gi;

export const MIN_STORE_OFFERS_FOR_INDEXING = 3;
export const MIN_STORE_OFFERS_FOR_SUBPAGES = 5;

export const GLOBAL_STORE_SLUGS = new Set([
  "tripcom",
  "klook",
  "kkday",
  "fly-fairly",
  "hostinger",
  "nordvpn",
  "surfshark-vpn",
  "coursera",
  "appsumo",
  "agoda",
  "booking-com",
  "namecheap",
  "godaddy",
  "canva",
  "udemy",
  "semrush",
  "aliexpress",
  "fiverr",
  "grammarly",
  "adobe",
]);

export function isGlobalStore(slug: string, website?: string | null): boolean {
  const normalized = (slug || "").toLowerCase().trim();
  if (GLOBAL_STORE_SLUGS.has(normalized)) return true;
  if (!website) return false;
  try {
    const host = new URL(website).hostname.toLowerCase();
    return (
      host.includes("trip.com") ||
      host.includes("klook.com") ||
      host.includes("kkday.com") ||
      host.includes("hostinger.") ||
      host.includes("nordvpn.") ||
      host.includes("surfshark.") ||
      host.includes("appsumo.com") ||
      host.includes("coursera.org")
    );
  } catch {
    return false;
  }
}

export function isGlobalBlogSlug(slug: string): boolean {
  const s = (slug || "").toLowerCase();
  return (
    s.includes("trip-com") ||
    s.includes("new-year") ||
    s.includes("bangkok") ||
    s.includes("dubai") ||
    s.includes("singapore") ||
    s.includes("international") ||
    s.includes("global") ||
    s.includes("klook") ||
    s.includes("hostinger")
  );
}

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://www.couponhub.store").replace(/\/$/, "");
}

export function getCurrentMonthYear(date: Date = new Date()): {
  fullMonthYear: string;
  shortMonthYear: string;
} {
  const fullMonthYear = new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(date);

  const shortMonthYear = new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "numeric",
  }).format(date);

  return { fullMonthYear, shortMonthYear };
}

/**
 * Replaces stale month-year patterns (e.g. "September 2026" or "Sep 2026")
 * in stored DB SEO titles/descriptions with the current month and year.
 */
export function refreshSeoDate(text: string, date: Date = new Date()): string {
  if (!text) return text;
  const { fullMonthYear, shortMonthYear } = getCurrentMonthYear(date);
  return text
    .replace(FULL_MONTH_YEAR_RE, fullMonthYear)
    .replace(SHORT_MONTH_YEAR_RE, shortMonthYear);
}

/**
 * Strips redundant "| CouponHub", "| CouponHub India", "- CouponHub",
 * refreshes stale month-year dates, and caps title length so adding the
 * RootLayout " | CouponHub" suffix keeps rendered <title> tags <= 62 chars.
 */
export function cleanSeoTitle(
  text: string,
  date: Date = new Date(),
  maxLen = 50
): string {
  if (!text) return text;
  let clean = refreshSeoDate(text, date)
    .replace(/\s*[|\-–]\s*CouponHub(?:\s+India|\s+by\s+TheBrandManiacs)?$/i, "")
    .trim();

  if (clean.length > maxLen) {
    const cut = clean.slice(0, maxLen);
    const lastSpace = cut.lastIndexOf(" ");
    clean = (lastSpace > maxLen * 0.55 ? cut.slice(0, lastSpace) : cut)
      .replace(/(?:\s+(?:&|&amp;|and|or|of|for|with|the|in|on|to|at|by|from)|[:\-–,+&\s])+$/gi, "")
      .trim();
    const colonIdx = clean.lastIndexOf(": ");
    if (colonIdx >= maxLen * 0.5 && (clean.length - colonIdx < 12 || /%\s*$/.test(clean))) {
      clean = clean.slice(0, colonIdx).trim();
    }
    clean = clean
      .replace(/(?:\s+(?:&|&amp;|and|or|of|for|with|the|in|on|to|at|by|from)|[:\-–,+&\s])+$/gi, "")
      .trim();
  }

  return clean;
}

/**
 * Refreshes stale dates and trims meta descriptions cleanly at word boundaries
 * to stay under Google Search snippet truncation limits (~156 characters).
 */
export function truncateMetaDescription(
  text: string,
  maxLen = 155,
  date: Date = new Date()
): string {
  if (!text) return text;
  const refreshed = refreshSeoDate(text, date).replace(/\s+/g, " ").trim();
  if (refreshed.length <= maxLen) return refreshed;
  const cut = refreshed.slice(0, maxLen - 1);
  const lastPeriod = cut.lastIndexOf(". ");
  if (lastPeriod >= maxLen * 0.65) {
    return cut.slice(0, lastPeriod + 1).trim();
  }
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,:\-–\s]+$/, "").trim();
}

export function slugifyHeading(text: string): string {
  return text
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 64);
}

/**
 * Crawl-budget gate: only index store subpages (returns, shipping, student-discount,
 * split buying-guide/FAQ) for stores with sufficient active offer demand and text depth.
 */
export function isStoreSubpageIndexable(
  activeOfferCount: number | null | undefined,
  content?: string | null,
  minWords = 80
): boolean {
  if ((activeOfferCount ?? 0) < MIN_STORE_OFFERS_FOR_SUBPAGES) {
    return false;
  }
  if (!content) return false;
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return words >= minWords;
}
