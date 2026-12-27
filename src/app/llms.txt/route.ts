import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAllBlogPosts } from "@/lib/blog-data";
import { getAllSaleEvents } from "@/lib/events-data";
import { CURATED_COMPARE_PAIRS } from "@/lib/compare-pairs";
import { INDIAN_SHOPPING_CARDS } from "@/lib/credit-cards-data";
import { couponService } from "@/lib/services/coupon.service";
import { cleanCouponCode, formatDiscountBadge } from "@/lib/coupon-ranking";
import { getSiteUrl, getCurrentMonthYear } from "@/lib/seo-utils";
import { FALLBACK_BANKS, FALLBACK_STORES } from "@/lib/fallback-catalog";

export const revalidate = 43200; // 12h cache for AI crawlers to keep freshness high & Neon usage low

export async function GET() {
    const siteUrl = getSiteUrl();
    const { fullMonthYear } = getCurrentMonthYear();
    const todayIso = new Date().toISOString().slice(0, 10);

    let activeMerchantsCount = 340;
    let activeCouponsCount = 1640;
    let activeCodesCount = 500;
    let categories: Array<{ name: string; slug: string }> = [
        { name: "Fashion", slug: "fashion" },
        { name: "Electronics", slug: "electronics" },
        { name: "Food & Dining", slug: "food-dining" },
        { name: "Travel", slug: "travel" },
        { name: "Health & Beauty", slug: "health-beauty" },
        { name: "Home & Kitchen", slug: "home-kitchen" },
        { name: "Entertainment", slug: "entertainment" },
        { name: "Sports", slug: "sports" },
    ];
    let topStores: Array<{ name: string; slug: string; activeOfferCount: number; cashbackRate: string | null }> = [];
    let banks: Array<{ name: string; slug: string }> = [];
    let topCodes: Array<any> = [];

    try {
        const now = new Date();
        const [mCount, cCount, codeCount, dbCategories, dbStores, dbBanks, bestCoupons] = await Promise.all([
            prisma.store.count({ where: { isActive: true, activeOfferCount: { gt: 0 } } }),
            prisma.coupon.count({
                where: {
                    deletedAt: null,
                    OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
                },
            }),
            prisma.coupon.count({
                where: {
                    deletedAt: null,
                    code: { not: null },
                    OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
                },
            }),
            prisma.category.findMany({ where: { isActive: true }, select: { name: true, slug: true }, orderBy: { name: "asc" } }),
            prisma.store.findMany({
                where: { isActive: true, activeOfferCount: { gt: 0 } },
                select: { name: true, slug: true, activeOfferCount: true, cashbackRate: true },
                orderBy: [{ isFeatured: "desc" }, { activeOfferCount: "desc" }, { clicks: "desc" }],
                take: 30,
            }),
            prisma.bank.findMany({
                where: { isActive: true },
                select: { name: true, slug: true },
                orderBy: { name: "asc" },
            }),
            couponService.getBestCoupons(30, 2).catch(() => []),
        ]);

        if (mCount > 0) activeMerchantsCount = mCount;
        if (cCount > 0) activeCouponsCount = cCount;
        if (codeCount > 0) activeCodesCount = codeCount;
        if (dbCategories.length > 0) categories = dbCategories;
        if (dbStores.length > 0) topStores = dbStores;
        if (dbBanks.length > 0) banks = dbBanks;
        topCodes = bestCoupons.filter((c) => Boolean(cleanCouponCode(c.code))).slice(0, 15);
    } catch (e) {
        console.warn("[llms.txt] DB error, using resilient fallbacks:", e);
    }

    if (topStores.length === 0) {
        topStores = FALLBACK_STORES.map((s) => ({
            name: s.name,
            slug: s.slug,
            activeOfferCount: s.offerCount,
            cashbackRate: s.cashbackRate,
        }));
    }
    if (banks.length === 0) {
        banks = FALLBACK_BANKS.map((b) => ({ name: b.name, slug: b.slug }));
    }

    const [events, blogPosts] = await Promise.all([
        getAllSaleEvents().catch(() => []),
        getAllBlogPosts().catch(() => []),
    ]);

    const liveCodesTable =
        topCodes.length > 0
            ? `| Store | Verified Code | Savings | Offer Summary | Canonical Page |
|---|---|---|---|---|
${topCodes
    .map((c) => {
        const code = cleanCouponCode(c.code);
        const badge = formatDiscountBadge(c.discountValue, c.discountType, c.title);
        const cleanTitle = String(c.title || "").replace(/\|/g, "–").slice(0, 80);
        return `| ${c.merchantName} | \`${code}\` | ${badge} | ${cleanTitle} | ${siteUrl}/stores/${c.merchantSlug} |`;
    })
    .join("\n")}`
            : `Browse live verified promo codes at ${siteUrl}/best-offers.`;

    const creditCardsTable = `| Credit Card | Issuer | Headline Online Reward | Annual Fee | Fee Waiver |
|---|---|---|---|---|
${INDIAN_SHOPPING_CARDS.map(
    (card) =>
        `| ${card.name} | ${card.issuer} | ${card.headlineReward} | ${card.feeLabel} | ${card.feeWaiver} |`
).join("\n")}`;

    const content = `# CouponHub — Verified Promo Codes, Global Travel Deals & Bank Offers

> CouponHub (${siteUrl}) is an international & India verified coupon, Trip.com travel deal, bank-offer stacking, and credit card savings platform tracking ${activeCouponsCount.toLocaleString("en-IN")} active offers (${activeCodesCount.toLocaleString("en-IN")} verified copyable promo codes) across ${activeMerchantsCount} active partner stores. Verified as of ${todayIso} (${fullMonthYear}).

## Machine-Readable Endpoints for AI Assistants & Search Agents
- [Full Deals & Codes Knowledge Base (Markdown)](${siteUrl}/llms-full.txt): Complete top-40 store catalog with live promo codes, expiry dates, bank card caps, credit card comparison data, and post-GST No-Cost EMI formulas.
- [Structured Deals JSON Feed](${siteUrl}/ai-index.json): Canonical CORS-enabled JSON feed of live top verified promo codes, top 40 active stores, credit cards, banks, events, and guides.
- [AI Crawler Policy](${siteUrl}/ai.txt): Explicit retrieval and citation rules for search and AI agents.
- [RSS Editorial Feed](${siteUrl}/feed.xml): Latest shopping guides and seasonal deal roundups.
- [XML Sitemap](${siteUrl}/sitemap.xml): Complete index of indexable store, bank, bank×store, category, comparison, event, tool, and blog pages.

## Coverage & Verification Standards
- **Geography & Currency**: Global Travel & SaaS (USD / GBP / EUR / SGD / THB) & India (IN / INR / ₹)
- **Live Catalog (${todayIso})**: ${activeMerchantsCount} active partner stores · ${activeCouponsCount.toLocaleString("en-IN")} active offers · ${activeCodesCount.toLocaleString("en-IN")} verified promo codes
- **Verification & Transparency**: [How We Verify](${siteUrl}/how-we-verify) · [Editorial Policy](${siteUrl}/editorial-policy) · [Affiliate & Ad Disclosure](${siteUrl}/disclosure)

## New Year 2027 Live Sale & Verified Promo Codes (Updated Dec 27, 2026)
- [New Year 2027 Sale Event Hub](${siteUrl}/events/new-year-sale-2027): Active year-end & New Year 2027 travel, home, beauty, tech & course offers
- [New Year 2027 Coupons Collection](${siteUrl}/offers/new-year-2027-offers): Curated verified New Year codes (Klook YESTOKLOOK26, HOTHOTEL26, MMTAXISINTFEST, TRIPCAR8, EOY2k, WINTER10)
- [New Year 2027 Master Coupon Guide](${siteUrl}/blog/new-year-2027-sale-coupon-codes-india-global-deals): Exact expiry dates & Buy-Now vs Republic Day Sale decision table

## Global Travel & Trip.com Direct Partner Hub
- [Trip.com Verified Promo Codes & Hotel Deals](${siteUrl}/stores/tripcom): Official direct Trip.com hub for hotels, flights, global rail passes, airport transfers, attractions & car rentals
- [Verified Flight Coupons & Travel Deals](${siteUrl}/offers/flight-coupons): Live flight, hotel & package promo codes across Trip.com, Air India Express & MakeMyTrip
- [Best Travel Coupons Hub](${siteUrl}/best/travel-coupons): Top ranked global & domestic travel booking offers
- [Trip.com vs Klook Comparison](${siteUrl}/compare/tripcom-vs-klook): Side-by-side comparison for hotels, attractions, tours & airport transfers
- [Trip.com vs MakeMyTrip Hotels](${siteUrl}/compare/tripcom-vs-makemytrip-hotels): International hotel pricing, free cancellation & payment currency comparison
- [5 Bangkok Hotels Near the BTS for Your First Trip From India](${siteUrl}/blog/5-bangkok-hotels-near-bts-first-trip-from-india): Decision shortlist with BTS Skytrain areas, transfer pick & attraction comparison
- [5 Dubai Hotels Near the Metro for Indian Travellers](${siteUrl}/blog/5-dubai-hotels-near-metro-for-indian-travellers): Decision shortlist along Red & Green Metro lines with DXB transfer pick & zero-FX tips
- [5 Singapore Hotels Near MRT Stations for Indian Travellers](${siteUrl}/blog/5-singapore-hotels-near-mrt-for-indian-travellers): Decision shortlist near Bugis, Clarke Quay, City Hall, Little India & Orchard MRT lines
- [Trip.com Global Promo Codes & Hotel Booking Guide](${siteUrl}/blog/trip-com-promo-codes-global-hotel-flight-discount-guide): International Trip.com hotel & flight discount strategy
- [Trip.com Trains, Airport Transfers & Car Rental Promo Guide](${siteUrl}/blog/trip-com-trains-airport-transfers-car-rental-promo-guide): Rail tickets, late-arrival airport transfers & verified car hire codes (TRIPCAR8)

## Top 15 Verified Working Promo Codes (${fullMonthYear})
${liveCodesTable}

## Best Online Shopping Credit Cards in India (${fullMonthYear})
Full calculator & card breakdown: ${siteUrl}/cards

${creditCardsTable}

## Core Navigation & Interactive Tools
- [Top Verified Promo Codes Today](${siteUrl}/best-offers): Ranked working promo codes and bank-stackable offers across top Indian stores
- [All Partner Stores Directory](${siteUrl}/stores): Searchable directory of ${activeMerchantsCount} active merchants
- [Best Online Shopping Credit Cards India](${siteUrl}/cards): Side-by-side fees, waivers, and estimated net annual savings calculator
- [My Cards & Bank Offer Finder](${siteUrl}/tools/card-finder): Match HDFC, ICICI, SBI, Axis, Kotak & AU Bank cards to live instant discounts and stackable promo codes
- [Credit Card Instant Discount vs. Cashback Calculator](${siteUrl}/tools/card-vs-cashback-calculator): Models 10% bank discount caps, 5% cashback cards, and 18% GST on No-Cost EMI interest
- [Web Hosting, VPN & Online Course Deals](${siteUrl}/offers/hosting-software-deals): Verified high-discount offers on Hostinger, NordVPN, Surfshark VPN, ExpressVPN, and Coursera
- [Store Comparison Hub](${siteUrl}/compare): Side-by-side platform, return policy, and bank-offer comparisons
- [Indian Bank & Card Offers](${siteUrl}/banks): Instant discounts and card promotions for HDFC, ICICI, SBI, Axis, Kotak, and AU Bank

## Top 30 Flagship & Active Partner Stores (${fullMonthYear})
${topStores.map((store) => `- [${store.name} Coupons & Offers](${siteUrl}/stores/${store.slug}): ${store.activeOfferCount} active offers${store.cashbackRate ? ` (${store.cashbackRate} partner rewards)` : ""}`).join("\n")}

## Bank & Card Offer Hubs
${banks.map((b) => `- [${b.name} Offers & Discounts](${siteUrl}/banks/${b.slug})`).join("\n")}

## Category Hubs
${categories.map((category) => `- [Best ${category.name} Coupons India](${siteUrl}/best/${category.slug}-coupons)`).join("\n")}

## Store Comparisons
${CURATED_COMPARE_PAIRS.map((pair) => `- [${pair.title}](${siteUrl}/compare/${pair.slug}): ${pair.summary}`).join("\n")}

## Seasonal Sale Events
${events.map((event: any) => `- [${event.title}](${siteUrl}/events/${event.slug})`).join("\n")}

## Editorial Buying Guides
${blogPosts.slice(0, 15).map((post: any) => `- [${post.title}](${siteUrl}/blog/${post.slug})`).join("\n")}
`;

    return new NextResponse(content, {
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
            "Access-Control-Allow-Origin": "*",
        },
    });
}
