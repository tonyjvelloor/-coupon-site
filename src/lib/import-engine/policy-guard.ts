export const BLOCKED_POLICY_STORE_SLUGS = new Set([
    "the-trost",
    "mymuse",
    "avidlove",
    "durex",
    "essaydone",
]);

const POLICY_BLOCKED_CONTENT_RE =
    /\b(?:cigarette|hemp|cannabis|cbd|thc|vape|hookah|tobacco|nicotine|condom|lubricant|lubes|rummy|casino|teen\s*patti|betting|vibrator|erotic)\b|essay\s*(?:writing|done)|essaydone|thetrost|mymuse|avidlove|durexindia/i;

export function isPolicyRestrictedOffer(input: {
    merchantName?: string | null;
    merchantSlug?: string | null;
    title?: string | null;
    description?: string | null;
    destinationUrl?: string | null;
}): boolean {
    const slug = (input.merchantSlug || "").toLowerCase().trim();
    if (slug && BLOCKED_POLICY_STORE_SLUGS.has(slug)) {
        return true;
    }

    const derivedSlug = (input.merchantName || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    if (derivedSlug && BLOCKED_POLICY_STORE_SLUGS.has(derivedSlug)) {
        return true;
    }

    const haystack = [
        input.merchantName || "",
        input.title || "",
        input.description || "",
        input.destinationUrl || "",
    ].join(" ");

    return POLICY_BLOCKED_CONTENT_RE.test(haystack);
}
