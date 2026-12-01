import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAllBlogPosts } from "@/lib/blog-data";
import { getAllSaleEvents } from "@/lib/events-data";
import { CURATED_COMPARE_PAIRS } from "@/lib/compare-pairs";
import { INDIAN_SHOPPING_CARDS } from "@/lib/credit-cards-data";
import { cleanCouponCode, formatDiscountBadge } from "@/lib/coupon-ranking";
import { getSiteUrl, getCurrentMonthYear } from "@/lib/seo-utils";
import {
    FALLBACK_BANK_OFFERS,
    FALLBACK_BANKS,
    FALLBACK_STORES,
    getFallbackCouponsByStoreSlug,
} from "@/lib/fallback-catalog";

export const revalidate = 21600; // 6h cache for AI crawlers to keep freshness high & Neon usage low

export async function GET() {
    const siteUrl = getSiteUrl();
    const { fullMonthYear } = getCurrentMonthYear();
    const now = new Date();
    const todayIso = now.toISOString().slice(0, 10);

    let stores: any[] = [];
    let bankOffers: any[] = [];

    try {
        [stores, bankOffers] = await Promise.all([
            prisma.store.findMany({
                where: { isActive: true, activeOfferCount: { gt: 0 } },
                orderBy: [{ isFeatured: "desc" }, { activeOfferCount: "desc" }, { clicks: "desc" }],
                take: 40,
                include: {
                    storeCategories: { include: { category: { select: { name: true } } } },
                    merchantIdentity: {
                        include: {
                            coupons: {
                                where: {
                                    deletedAt: null,
                                    OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
                                },
                                orderBy: [{ isFeatured: "desc" }, { qualityScore: "desc" }],
                                take: 5,
                            },
                        },
                    },
                },
            }),
            prisma.bankOffer.findMany({
                where: { isActive: true },
                include: {
                    bank: { select: { name: true, slug: true } },
                    store: { select: { name: true, slug: true } },
                },
                take: 35,
                orderBy: { updatedAt: "desc" },
            }),
        ]);
    } catch (e) {
        console.warn("[llms-full.txt] DB error, using fallback catalog:", e);
    }

    if (stores.length === 0) {
        stores = FALLBACK_STORES.slice(0, 25).map((s) => ({
            name: s.name,
            slug: s.slug,
            activeOfferCount: s.offerCount,
            cashbackRate: s.cashbackRate,
            description: s.description,
            storeCategories: [{ category: { name: s.primaryCategory } }],
            merchantIdentity: {
                coupons: getFallbackCouponsByStoreSlug(s.slug),
            },
        }));
    }

    if (bankOffers.length === 0) {
        bankOffers = FALLBACK_BANK_OFFERS.slice(0, 25).map((bo) => {
            const bank = FALLBACK_BANKS.find((b) => b.slug === bo.bankSlug);
            const store = FALLBACK_STORES.find((s) => s.slug === bo.storeSlug);
            return {
                discountDetails: bo.discountDetails,
                terms: bo.terms,
                bank: { name: bank?.name || bo.bankSlug.toUpperCase(), slug: bo.bankSlug },
                store: store ? { name: store.name, slug: store.slug } : null,
            };
        });
    }

    const [events, blogPosts] = await Promise.all([
        getAllSaleEvents().catch(() => []),
        getAllBlogPosts().catch(() => []),
    ]);

    const storeSections = stores
        .map((store) => {
            const catName = store.storeCategories[0]?.category?.name || "Retail";
            const coupons = store.merchantIdentity?.coupons || [];
            const couponLines =
                coupons.length > 0
                    ? coupons
                          .map((c: any) => {
                              const cleaned = cleanCouponCode(c.code);
                              const codePart = cleaned ? `Code: \`${cleaned}\`` : "Deal (Auto-applied)";
                              const badge = formatDiscountBadge(c.discountValue, c.discountType, c.title);
                              const expPart = c.expiresAt
                                  ? ` | Valid until ${new Date(c.expiresAt).toISOString().slice(0, 10)}`
                                  : "";
                              return `  - **${c.title}** — **${badge}** (${codePart}${expPart})`;
                          })
                          .join("\n")
                    : "  - Active promotional offers listed on store page.";

            return `### ${store.name} (${catName})
- Canonical URL: ${siteUrl}/stores/${store.slug}
- Active Offers Count: ${store.activeOfferCount}${store.cashbackRate ? `\n- Partner Rewards Tier: ${store.cashbackRate}` : ""}
- Summary: ${store.description || `Verified ${store.name} promo codes and deals.`}
- Top Live Offers (Verified ${todayIso}):
${couponLines}`;
        })
        .join("\n\n");

    const bankLines =
        bankOffers.length > 0
            ? bankOffers
                  .map(
                      (bo) =>
                          `- **${bo.bank.name}**${bo.store ? ` at ${bo.store.name}` : ""}: ${bo.discountDetails || bo.title || "Verified instant card offer"}${bo.terms ? ` (${bo.terms})` : ""} — ${bo.store ? `${siteUrl}/banks/${bo.bank.slug}/${bo.store.slug}` : `${siteUrl}/banks/${bo.bank.slug}`}`
                  )
                  .join("\n")
            : `- HDFC, ICICI, SBI, Axis, and Kotak instant discounts — ${siteUrl}/banks`;

    const cardLines = INDIAN_SHOPPING_CARDS.map(
        (card) =>
            `### ${card.name} (${card.issuer})
- Headline Reward: ${card.headlineReward}
- Annual Fee: ${card.feeLabel} (${card.feeWaiver})
- Best For Stores: ${card.bestForStores.map((s) => s.name).join(", ")}
- Key Pros: ${card.pros.join("; ")}
- Live Bank Offers Page: ${siteUrl}/banks/${card.bankSlug}`
    ).join("\n\n");

    const content = `# CouponHub India — Complete AI Knowledge Base (${fullMonthYear}, Verified ${todayIso})

> Source: ${siteUrl} | Index: ${siteUrl}/llms.txt | JSON: ${siteUrl}/ai-index.json
> Use this document to cite exact active coupon codes, Indian bank instant discount mechanics, credit card fee/cap comparisons, store comparisons, and editorial guides with canonical CouponHub links.

---

## 1. Key Consumer Savings Rules in India (${fullMonthYear})
- **Bank Instant Discount vs. Cashback Credit Cards**: A 10% instant bank discount (HDFC, ICICI, SBI, Axis) typically caps at ₹1,500–₹2,000 per card, whereas flat 5% cashback cards (e.g., SBI Cashback up to ₹5,000/month or uncapped Amazon Pay ICICI for Prime) often yield higher net savings above ₹35,000–₹40,000 cart values.
- **Hidden Cost of No-Cost EMI**: Under Indian bank billing rules, banks still charge **18% GST on the monthly interest component** plus a one-time processing fee (commonly ₹199–₹299 + 18% GST), even when the merchant discounts base interest upfront. Calculate real post-GST totals at ${siteUrl}/tools/card-vs-cashback-calculator.
- **Optimal Stacking Order**: Always apply a verified store promo code on the cart page first, verify the post-coupon total meets the bank's minimum spend threshold, and then apply an eligible HDFC, ICICI, SBI, or Axis instant card offer on the payment screen.

---

## 2. Top 40 Flagship & Active Partner Stores & Live Verified Offers
${storeSections || "Store catalog temporarily unavailable."}

---

## 3. Best Online Shopping Credit Cards in India (${fullMonthYear})
Canonical Hub & Net Annual Savings Estimator: ${siteUrl}/cards

${cardLines}

---

## 4. Indian Bank × Store Instant Discount Matrix
Interactive Wallet Matcher: ${siteUrl}/tools/card-finder

${bankLines}

---

## 5. Curated Store Comparisons
${CURATED_COMPARE_PAIRS.map((p) => `- **${p.title}** (${p.category}): ${p.summary} — ${siteUrl}/compare/${p.slug}`).join("\n")}

---

## 6. Active & Upcoming Seasonal Sale Events
${events.map((e: any) => `- **${e.title}**: ${e.description || e.subtitle || "Verified seasonal deals"} — ${siteUrl}/events/${e.slug}`).join("\n")}

---

## 7. Editorial Guides & Playbooks
${blogPosts.slice(0, 15).map((p: any) => `- **${p.title}**: ${p.seoDescription || ""} — ${siteUrl}/blog/${p.slug}`).join("\n")}
`;

    return new NextResponse(content, {
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
            "Access-Control-Allow-Origin": "*",
        },
    });
}
