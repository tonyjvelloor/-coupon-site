import { monetizeAffiliateUrl } from "@/lib/coupon-ranking";

export interface OutboundClickParams {
    rawUrl: string;
    couponId?: string | null;
    storeId?: string | null;
    source?: string;
}

function generateSubId(source: string): string {
    const cleanSource = source.replace(/[^a-z0-9_-]/gi, "").slice(0, 20) || "click";
    const rand =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID().slice(0, 12)
            : Math.random().toString(36).slice(2, 12);
    return `${cleanSource}_${rand}`;
}

/**
 * Resolves a monetized outbound affiliate URL synchronously on the client (<1ms)
 * so opening a merchant tab skips any extra Vercel server round-trip hop.
 */
export function resolveDirectAffiliateUrl(rawUrl: string, source = "click"): { url: string; subid: string } {
    const subid = generateSubId(source);
    if (!rawUrl) return { url: "/stores", subid };

    // If an internal /out?url=... link was passed, unwrap its target URL directly
    let targetRaw = rawUrl;
    if (rawUrl.startsWith("/out?")) {
        try {
            const parsed = new URL(rawUrl, "https://www.couponhub.store");
            const inner = parsed.searchParams.get("url");
            if (inner) targetRaw = inner;
        } catch {}
    } else if (rawUrl.startsWith("/")) {
        return { url: rawUrl, subid };
    }

    const monetized = monetizeAffiliateUrl(targetRaw, subid);
    return { url: monetized || targetRaw, subid };
}

/**
 * Fires non-blocking click attribution via sendBeacon (never delays the merchant tab).
 */
export function logOutboundBeacon(params: OutboundClickParams & { subid: string; affiliateUrl: string }) {
    if (typeof window === "undefined") return;
    const payload = JSON.stringify({
        type: "outbound",
        id: params.couponId || params.storeId || params.subid,
        couponId: params.couponId || null,
        storeId: params.storeId && params.storeId !== "none" ? params.storeId : null,
        source: params.source || "direct",
        subid: params.subid,
        affiliateUrl: params.affiliateUrl,
    });

    try {
        if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
            const blob = new Blob([payload], { type: "application/json" });
            navigator.sendBeacon("/api/track", blob);
            return;
        }
        fetch("/api/track", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payload,
            keepalive: true,
        }).catch(() => {});
    } catch {}
}

/**
 * Instant zero-hop affiliate click: opens the monetized partner URL directly in a new tab
 * and records click attribution asynchronously in the background.
 */
export function openInstantAffiliateLink(params: OutboundClickParams): string {
    const { url, subid } = resolveDirectAffiliateUrl(params.rawUrl, params.source || "click");
    logOutboundBeacon({ ...params, subid, affiliateUrl: url });
    if (typeof window !== "undefined") {
        window.open(url, "_blank", "noopener,noreferrer");
    }
    return url;
}
