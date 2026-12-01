import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAllBlogPosts } from "@/lib/blog-data";
import { getAllSaleEvents } from "@/lib/events-data";
import { CURATED_COMPARE_PAIRS } from "@/lib/compare-pairs";
import { INDIAN_SHOPPING_CARDS } from "@/lib/credit-cards-data";
import { couponService } from "@/lib/services/coupon.service";
import { cleanCouponCode, formatDiscountBadge } from "@/lib/coupon-ranking";
import { getSiteUrl, getCurrentMonthYear } from "@/lib/seo-utils";
import {
    FALLBACK_BANKS,
    FALLBACK_STORES,
    getFallbackCouponsByStoreSlug,
} from "@/lib/fallback-catalog";

export const revalidate = 21600; // 6h cache for AI crawlers to keep freshness high & Neon usage low

export async function GET() {
    const siteUrl = getSiteUrl();
    const { fullMonthYear } = getCurrentMonthYear();
    const now = new Date();

    let activeStoresCount = 340;
    let activeCouponsCount = 1640;
    let activePromoCodesCount = 500;
    let stores: any[] = [];
    let banks: any[] = [];
    let topVerifiedCodes: any[] = [];

    try {
        const [sCnt, cCnt, codeCnt, dbStores, dbBanks, bestCoupons] = await Promise.all([
            prisma.store.count({ where: { isActive: true, activeOfferCount: { gt: 0 } } }),
            prisma.coupon.count({
                where: { deletedAt: null, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
            }),
            prisma.coupon.count({
                where: {
                    deletedAt: null,
                    code: { not: null },
                    OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
                },
            }),
            prisma.store.findMany({
                where: { isActive: true, activeOfferCount: { gt: 0 } },
                orderBy: [{ isFeatured: "desc" }, { activeOfferCount: "desc" }, { clicks: "desc" }],
                take: 40,
                include: {
                    storeCategories: { include: { category: { select: { name: true, slug: true } } } },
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
            prisma.bank.findMany({
                where: { isActive: true },
                select: {
                    name: true,
                    slug: true,
                    description: true,
                    _count: { select: { bankOffers: { where: { isActive: true } } } },
                },
            }),
            couponService.getBestCoupons(30, 2).catch(() => []),
        ]);

        if (sCnt > 0) activeStoresCount = sCnt;
        if (cCnt > 0) activeCouponsCount = cCnt;
        if (codeCnt > 0) activePromoCodesCount = codeCnt;
        stores = dbStores;
        banks = dbBanks;
        topVerifiedCodes = bestCoupons
            .filter((c) => Boolean(cleanCouponCode(c.code)))
            .slice(0, 20)
            .map((c) => ({
                storeName: c.merchantName,
                storeSlug: c.merchantSlug,
                storeUrl: `${siteUrl}/stores/${c.merchantSlug}`,
                code: cleanCouponCode(c.code),
                savings: formatDiscountBadge(c.discountValue, c.discountType, c.title),
                title: c.title,
                validThrough: c.expiresAt ? new Date(c.expiresAt).toISOString() : null,
            }));
    } catch (e) {
        console.warn("[ai-index.json] DB error, using fallback catalog:", e);
    }

    if (stores.length === 0) {
        stores = FALLBACK_STORES.map((s) => ({
            name: s.name,
            slug: s.slug,
            activeOfferCount: s.offerCount,
            cashbackRate: s.cashbackRate,
            description: s.description,
            isFeatured: s.isFeatured,
            storeCategories: [{ category: { name: s.primaryCategory, slug: s.categorySlug } }],
            merchantIdentity: {
                coupons: getFallbackCouponsByStoreSlug(s.slug),
            },
        }));
    }

    if (banks.length === 0) {
        banks = FALLBACK_BANKS;
    }

    const [events, blogPosts] = await Promise.all([
        getAllSaleEvents().catch(() => []),
        getAllBlogPosts().catch(() => []),
    ]);

    const payload = {
        schemaVersion: "2.0",
        generatedAt: now.toISOString(),
        period: fullMonthYear,
        country: "IN",
        currency: "INR",
        stats: {
            activeStoresCount,
            activeCouponsCount,
            activePromoCodesCount,
        },
        publisher: {
            name: "CouponHub India",
            operator: "TheBrandManiacs",
            url: siteUrl,
            llmsTxt: `${siteUrl}/llms.txt`,
            llmsFullTxt: `${siteUrl}/llms-full.txt`,
            editorialPolicy: `${siteUrl}/editorial-policy`,
            verificationProcess: `${siteUrl}/how-we-verify`,
        },
        topVerifiedCodes,
        creditCards: INDIAN_SHOPPING_CARDS.map((card) => ({
            name: card.name,
            issuer: card.issuer,
            headlineReward: card.headlineReward,
            annualFee: card.feeLabel,
            feeWaiver: card.feeWaiver,
            bestForStores: card.bestForStores.map((s) => s.name),
            pros: card.pros,
            hubUrl: `${siteUrl}/cards`,
            bankOffersUrl: `${siteUrl}/banks/${card.bankSlug}`,
        })),
        tools: [
            {
                name: "Best Online Shopping Credit Cards Hub India",
                url: `${siteUrl}/cards`,
                description:
                    "Interactive net-annual-savings estimator and comparison of India's top cashback and 10% sale credit cards (SBI Cashback, Amazon Pay ICICI, Swiggy HDFC, Flipkart Axis, HDFC Millennia).",
            },
            {
                name: "My Cards & Bank Offer Finder India",
                url: `${siteUrl}/tools/card-finder`,
                description:
                    "Interactive Indian wallet matcher pairing HDFC, ICICI, SBI, Axis, Kotak, and AU Bank cards with verified instant discounts and stackable promo codes.",
            },
            {
                name: "Credit Card Instant Discount vs. Cashback Calculator",
                url: `${siteUrl}/tools/card-vs-cashback-calculator`,
                description:
                    "Compares capped instant bank discounts, cashback cards, and hidden 18% GST + processing fees on No-Cost EMI in India.",
            },
            {
                name: "Discount Stacking Calculator",
                url: `${siteUrl}/tools/discount-calculator`,
                description: "Calculates layered store coupons and checkout discounts.",
            },
        ],
        topStores: stores.map((s) => ({
            name: s.name,
            slug: s.slug,
            url: `${siteUrl}/stores/${s.slug}`,
            isFeaturedPartner: Boolean(s.isFeatured),
            category: s.storeCategories[0]?.category?.name || "Retail",
            activeOfferCount: s.activeOfferCount,
            cashbackRate: s.cashbackRate || null,
            description: s.description || null,
            topOffers: (s.merchantIdentity?.coupons || []).map((c: any) => ({
                title: c.title,
                code: cleanCouponCode(c.code),
                savings: formatDiscountBadge(c.discountValue, c.discountType, c.title),
                type: cleanCouponCode(c.code) ? "coupon" : "deal",
                validThrough: c.expiresAt ? new Date(c.expiresAt).toISOString() : null,
            })),
        })),
        banks: banks.map((b) => ({
            name: b.name,
            slug: b.slug,
            url: `${siteUrl}/banks/${b.slug}`,
            activeOffersCount: b._count.bankOffers,
            description: b.description || null,
        })),
        comparisons: CURATED_COMPARE_PAIRS.map((p) => ({
            ...p,
            url: `${siteUrl}/compare/${p.slug}`,
        })),
        events: events.map((e: any) => ({
            title: e.title,
            slug: e.slug,
            url: `${siteUrl}/events/${e.slug}`,
            description: e.description || e.subtitle || null,
        })),
        guides: blogPosts.slice(0, 15).map((p: any) => ({
            title: p.title,
            slug: p.slug,
            url: `${siteUrl}/blog/${p.slug}`,
            summary: p.seoDescription || null,
            publishedAt: p.publishedAt ? new Date(p.publishedAt).toISOString() : null,
        })),
    };

    return NextResponse.json(payload, {
        headers: {
            "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
            "Access-Control-Allow-Origin": "*",
        },
    });
}
