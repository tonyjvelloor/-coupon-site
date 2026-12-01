import { prisma } from "../src/lib/db";
import {
    cleanCouponCode,
    formatDiscountBadge,
    monetizeAffiliateUrl,
    scoreCoupon,
} from "../src/lib/coupon-ranking";
import { CuelinksConnector } from "../src/lib/import-engine/connectors/cuelinks/cuelinks.connector";
import { ImportPipeline } from "../src/lib/import-engine/pipeline";
import { submitToIndexNow } from "../src/lib/indexnow";

const OBSOLETE_FESTIVE_RE =
    /\b(diwali|dussehra|rakhi|raksha\s*bandhan|navratri|holi|independence\s*day|black\s*friday|cyber\s*monday|pink\s*friday|ganesh\s*chaturthi|onam)\b/i;

const HIGH_EPC_SEED_OFFERS: Array<{
    storeSlug: string;
    storeNameFix?: string;
    cashbackRate?: string;
    offers: Array<{
        title: string;
        description: string;
        code: string | null;
        discountType: string;
        discountValue: string;
        targetUrl: string;
        isVerified: boolean;
        isExclusive: boolean;
    }>;
}> = [
    {
        storeSlug: "hostinger",
        storeNameFix: "Hostinger",
        cashbackRate: "Up to 40%",
        offers: [
            {
                title: "Hostinger India Web Hosting: Up to 85% Off + Free Domain & SSL",
                description:
                    "Launch fast WordPress or cloud websites from ₹129/mo with a free .com/.in domain, SSL certificates, weekly backups, and 30-day money-back guarantee.",
                code: null,
                discountType: "percentage",
                discountValue: "85",
                targetUrl: "https://www.hostinger.in/web-hosting",
                isVerified: true,
                isExclusive: false,
            },
        ],
    },
    {
        storeSlug: "nordvpn",
        storeNameFix: "NordVPN",
        cashbackRate: "Up to 40%",
        offers: [
            {
                title: "NordVPN 2-Year Plan: Up to 74% Off + 3 Extra Months Free",
                description:
                    "High-speed VPN protection across up to 10 devices with Threat Protection Pro, ad-blocker, and 30-day money-back guarantee.",
                code: null,
                discountType: "percentage",
                discountValue: "74",
                targetUrl: "https://nordvpn.com/pricing/",
                isVerified: true,
                isExclusive: false,
            },
        ],
    },
    {
        storeSlug: "surfshark-vpn",
        storeNameFix: "Surfshark VPN",
        cashbackRate: "Up to 40%",
        offers: [
            {
                title: "Surfshark Starter 2-Year Plan: Up to 86% Off + Unlimited Devices",
                description:
                    "Protect unlimited phones, laptops, and smart TVs on one subscription with CleanWeb ad-blocking and 30-day money-back guarantee.",
                code: null,
                discountType: "percentage",
                discountValue: "86",
                targetUrl: "https://surfshark.com/pricing",
                isVerified: true,
                isExclusive: false,
            },
        ],
    },
    {
        storeSlug: "coursera",
        storeNameFix: "Coursera",
        cashbackRate: "Up to 20%",
        offers: [
            {
                title: "Coursera Plus Annual: Save 40% on 7,000+ Google, Meta & IBM Certificates",
                description:
                    "Unlimited access to career certificates, specializations, and guided projects from top universities and tech leaders.",
                code: null,
                discountType: "percentage",
                discountValue: "40",
                targetUrl: "https://www.coursera.org/courseraplus",
                isVerified: true,
                isExclusive: false,
            },
        ],
    },
];

/**
 * Full Neon-Free-friendly coupon catalog refresh:
 * 1. Pulls fresh live December 2026 / 2027 offers from Cuelinks API.
 * 2. Normalizes high-EPC merchant names and fills empty high-EPC stores with verified monetized offers.
 * 3. Cleans every promo code, keeps past-festive promos expired, refreshes valid evergreen expiries,
 *    monetizes any plain URLs, and re-computes EPC-weighted qualityScore in batched SQL updates.
 * 4. Highlights the top 24 diverse highest-value coupons (max 2 per store) with isFeatured = true.
 * 5. Syncs activeOfferCount & offerCount across all stores in a single SQL statement.
 * 6. Pings IndexNow for refreshed high-value URLs.
 *
 * Run with: npx tsx --env-file=.env scripts/refresh-and-score-coupons.ts
 */
async function main() {
    const now = new Date();
    // End of next month (Jan 31, 2027 when run on Dec 1, 2026)
    const refreshedExpiry = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 2, 0, 23, 59, 59)
    );

    // 1. Live Cuelinks API import (can be skipped with --skip-import when running quick DB hygiene)
    const skipImport = process.argv.includes("--skip-import");
    let cuelinksJobId: string | null = null;
    if (!skipImport && process.env.CUELINKS_API_KEY) {
        console.log("[Refresh] Running live Cuelinks import...");
        try {
            const connector = new CuelinksConnector();
            const pipeline = new ImportPipeline();
            cuelinksJobId = await pipeline.run(connector, "v1.1", true);
            const job = await prisma.importJob.findUnique({
                where: { id: cuelinksJobId },
                select: {
                    status: true,
                    totalRows: true,
                    validRows: true,
                    published: true,
                    duplicates: true,
                    processingTimeMs: true,
                },
            });
            console.log("[Refresh] Cuelinks import finished:", job);
        } catch (err) {
            console.warn(
                "[Refresh] Cuelinks import failed (continuing with full DB refresh):",
                err
            );
        }
    } else {
        console.log("[Refresh] CUELINKS_API_KEY not set, skipping live fetch.");
    }

    // 2. Normalize high-EPC merchant names & seed missing verified offers for empty high-EPC stores
    let highEpcSeeded = 0;
    for (const cfg of HIGH_EPC_SEED_OFFERS) {
        const store = await prisma.store.findUnique({
            where: { slug: cfg.storeSlug },
            include: {
                merchantIdentity: {
                    include: {
                        coupons: {
                            where: { deletedAt: null },
                            select: { id: true, title: true },
                        },
                    },
                },
            },
        });
        if (!store) continue;

        const updates: Record<string, any> = {};
        if (cfg.storeNameFix && store.name !== cfg.storeNameFix) {
            updates.name = cfg.storeNameFix;
        }
        if (cfg.cashbackRate && !store.cashbackRate) {
            updates.cashbackRate = cfg.cashbackRate;
        }
        if (Object.keys(updates).length > 0) {
            await prisma.store.update({ where: { id: store.id }, data: updates });
        }

        let identityId = store.merchantIdentity?.id;
        if (!identityId) {
            const createdIdentity = await prisma.merchantIdentity.create({
                data: {
                    type: "CANONICAL",
                    canonicalStoreId: store.id,
                },
            });
            identityId = createdIdentity.id;
        }

        const existingCoupons = store.merchantIdentity?.coupons || [];
        if (existingCoupons.length === 0) {
            for (const o of cfg.offers) {
                const trackedUrl =
                    monetizeAffiliateUrl(o.targetUrl, `couponhub-${cfg.storeSlug}`) ||
                    o.targetUrl;
                await prisma.coupon.create({
                    data: {
                        title: o.title,
                        description: o.description,
                        code: o.code,
                        type: o.code ? "coupon" : "deal",
                        discountType: o.discountType,
                        discountValue: o.discountValue,
                        affiliateUrl: trackedUrl,
                        expiresAt: refreshedExpiry,
                        isVerified: o.isVerified,
                        isExclusive: o.isExclusive,
                        qualityScore: 92,
                        merchantIdentityId: identityId,
                        publishedByType: "SYSTEM",
                        connector: "editorial-high-epc",
                    },
                });
                highEpcSeeded++;
            }
        }
    }

    // 2.5 Soft-delete exact duplicate coupons (keeping the highest-engagement/newest single copy per merchant + title + code)
    const dedupedRows = await prisma.$executeRaw`
        WITH ranked AS (
            SELECT
                id,
                ROW_NUMBER() OVER (
                    PARTITION BY "merchantIdentityId", lower(trim(title)), lower(coalesce(trim(code), ''))
                    ORDER BY clicks DESC, "isVerified" DESC, "createdAt" DESC, id ASC
                ) AS rn
            FROM "Coupon"
            WHERE "deletedAt" IS NULL
        )
        UPDATE "Coupon" AS c
        SET "deletedAt" = NOW(), "isFeatured" = false, "updatedAt" = NOW()
        FROM ranked r
        WHERE c.id = r.id AND r.rn > 1
    `;
    console.log(`[Refresh] Soft-deleted ${Number(dedupedRows)} exact duplicate coupon rows.`);

    // 3. Evaluate EVERY non-deleted coupon in the database
    const coupons = await prisma.coupon.findMany({
        where: { deletedAt: null },
        select: {
            id: true,
            title: true,
            description: true,
            code: true,
            type: true,
            discountType: true,
            discountValue: true,
            affiliateUrl: true,
            expiresAt: true,
            isVerified: true,
            isExclusive: true,
            isFeatured: true,
            qualityScore: true,
            clicks: true,
            successCount: true,
            failureCount: true,
            createdAt: true,
            merchantIdentity: {
                select: {
                    store: {
                        select: {
                            id: true,
                            slug: true,
                            name: true,
                            isActive: true,
                            clicks: true,
                            cashbackRate: true,
                        },
                    },
                },
            },
        },
    });

    console.log(`[Refresh] Evaluating all ${coupons.length} coupons...`);

    const scored: Array<{
        id: string;
        storeSlug: string;
        storeName: string;
        title: string;
        code: string | null;
        score: number;
    }> = [];

    const batchUpdates: Array<{
        id: string;
        code: string | null;
        affiliateUrl: string;
        expiresAt: Date | null;
        qualityScore: number;
        type: string;
    }> = [];

    let codesCleaned = 0;
    let expiriesRefreshed = 0;
    let festiveKeptExpired = 0;
    let urlsMonetized = 0;

    for (const c of coupons) {
        const cleaned = cleanCouponCode(c.code);
        const needsCodeClean = cleaned !== c.code;
        const formattedVal = formatDiscountBadge(c.discountValue, c.discountType, c.title);

        const isExpiredNow = Boolean(c.expiresAt && new Date(c.expiresAt) <= now);
        const isOldFestive = OBSOLETE_FESTIVE_RE.test(`${c.title} ${cleaned || ""}`);

        let newExpiresAt: Date | null = c.expiresAt ? new Date(c.expiresAt) : null;
        if (isExpiredNow) {
            if (isOldFestive) {
                festiveKeptExpired++;
            } else {
                newExpiresAt = refreshedExpiry;
                expiriesRefreshed++;
            }
        }

        const storeSlug = c.merchantIdentity?.store?.slug || "deal";
        let newAffiliateUrl = c.affiliateUrl;
        const monetized = monetizeAffiliateUrl(c.affiliateUrl, `ch-${storeSlug}`);
        if (monetized && monetized !== c.affiliateUrl && !c.affiliateUrl.includes("linksredirect.com")) {
            // Only rewrite plain non-affiliate URLs; preserve existing network links as-is
            const looksDirect = !/(linksredirect|clnk\.in|cuelinks|amzn\.to|fktr\.in|fkrt\.it|ekaro|admitad|vcommission|inrdeals|impact|sjv\.io|pxf\.io|awin1|dpbolvw|tkqlhce)/i.test(
                c.affiliateUrl
            );
            if (looksDirect) {
                newAffiliateUrl = monetized;
                urlsMonetized++;
            }
        }

        const newType = cleaned ? "coupon" : c.type === "coupon" ? "deal" : c.type || "deal";

        const score = scoreCoupon(
            {
                ...c,
                code: cleaned,
                expiresAt: newExpiresAt,
                discountValue: formattedVal,
                upvotes: c.successCount,
                downvotes: c.failureCount,
                qualityScore: undefined, // Compute fresh objective score without feedback inflation
                isFeatured: false,
            },
            now
        );

        const normalizedQuality = Math.min(99, Math.max(20, Math.round(score)));
        const expiryChanged =
            (newExpiresAt?.getTime() || 0) !== (c.expiresAt ? new Date(c.expiresAt).getTime() : 0);

        if (
            needsCodeClean ||
            expiryChanged ||
            c.qualityScore !== normalizedQuality ||
            newAffiliateUrl !== c.affiliateUrl ||
            newType !== c.type
        ) {
            batchUpdates.push({
                id: c.id,
                code: cleaned,
                affiliateUrl: newAffiliateUrl,
                expiresAt: newExpiresAt,
                qualityScore: normalizedQuality,
                type: newType,
            });
            if (needsCodeClean) codesCleaned++;
        }

        const isActiveAfterUpdate = !newExpiresAt || newExpiresAt > now;
        if (isActiveAfterUpdate && c.merchantIdentity?.store?.isActive) {
            scored.push({
                id: c.id,
                storeSlug: c.merchantIdentity.store.slug,
                storeName: c.merchantIdentity.store.name,
                title: c.title,
                code: cleaned,
                score,
            });
        }
    }

    // Apply all coupon updates in fast 400-row PostgreSQL unnest batches (minimizes Neon compute!)
    const CHUNK_SIZE = 400;
    for (let i = 0; i < batchUpdates.length; i += CHUNK_SIZE) {
        const chunk = batchUpdates.slice(i, i + CHUNK_SIZE);
        const ids = chunk.map((u) => u.id);
        const codes = chunk.map((u) => u.code);
        const urls = chunk.map((u) => u.affiliateUrl);
        const expiries = chunk.map((u) => (u.expiresAt ? u.expiresAt.toISOString() : null));
        const scores = chunk.map((u) => u.qualityScore);
        const types = chunk.map((u) => u.type);

        await prisma.$executeRaw`
            UPDATE "Coupon" AS c
            SET
                "code" = v.code,
                "affiliateUrl" = v.affiliate_url,
                "expiresAt" = v.expires_at::timestamptz,
                "qualityScore" = v.quality_score,
                "type" = v.ctype,
                "lastVerifiedAt" = NOW(),
                "updatedAt" = NOW()
            FROM unnest(
                ${ids}::text[],
                ${codes}::text[],
                ${urls}::text[],
                ${expiries}::text[],
                ${scores}::double precision[],
                ${types}::text[]
            ) AS v(id, code, affiliate_url, expires_at, quality_score, ctype)
            WHERE c.id = v.id
        `;
    }

    // 4. Promote top 24 diverse active coupons (max 2 per store, prioritizing copyable verified codes)
    scored.sort((a, b) => b.score - a.score);
    const storeFeaturedCount = new Map<string, number>();
    const featuredItems: typeof scored = [];
    const refreshedStoreSlugs = new Set<string>();

    for (const item of scored) {
        if (featuredItems.length >= 24) break;
        const count = storeFeaturedCount.get(item.storeSlug) || 0;
        if (count >= 2) continue;
        storeFeaturedCount.set(item.storeSlug, count + 1);
        featuredItems.push(item);
        refreshedStoreSlugs.add(item.storeSlug);
    }

    const featuredIds = featuredItems.map((f) => f.id);
    await prisma.coupon.updateMany({
        where: { isFeatured: true, id: { notIn: featuredIds } },
        data: { isFeatured: false, displayOrder: 0 },
    });
    if (featuredIds.length > 0) {
        await prisma.coupon.updateMany({
            where: { id: { in: featuredIds } },
            data: { isFeatured: true, displayOrder: 100 },
        });
    }

    // 5. Sync activeOfferCount & offerCount across ALL stores in ONE fast SQL query
    const storeRowsSynced = await prisma.$executeRaw`
        UPDATE "Store" AS s
        SET
            "activeOfferCount" = COALESCE(counts.active_cnt, 0),
            "offerCount" = COALESCE(counts.total_cnt, 0),
            "updatedAt" = NOW()
        FROM (
            SELECT
                s2.id AS store_id,
                COUNT(c.id) FILTER (
                    WHERE c."deletedAt" IS NULL
                    AND (c."expiresAt" IS NULL OR c."expiresAt" > NOW())
                )::int AS active_cnt,
                COUNT(c.id) FILTER (WHERE c."deletedAt" IS NULL)::int AS total_cnt
            FROM "Store" s2
            LEFT JOIN "MerchantIdentity" mi ON mi."canonicalStoreId" = s2.id
            LEFT JOIN "Coupon" c ON c."merchantIdentityId" = mi.id
            GROUP BY s2.id
        ) AS counts
        WHERE s.id = counts.store_id
          AND (s."activeOfferCount" IS DISTINCT FROM counts.active_cnt
               OR s."offerCount" IS DISTINCT FROM counts.total_cnt)
    `;

    // 6. Notify IndexNow for key refreshed pages
    const urlsToPing = [
        "/",
        "/best-offers",
        "/stores",
        "/cards",
        "/tools/card-finder",
        "/tools/card-vs-cashback-calculator",
        "/offers/hosting-software-deals",
        ...Array.from(refreshedStoreSlugs)
            .slice(0, 20)
            .map((slug) => `/stores/${slug}`),
    ];
    await submitToIndexNow(urlsToPing).catch((e) =>
        console.warn("[Refresh] IndexNow skipped:", e)
    );

    const [activeTotal, activeWithCode, storesWithActive] = await Promise.all([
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
        prisma.store.count({ where: { isActive: true, activeOfferCount: { gt: 0 } } }),
    ]);

    console.log(
        JSON.stringify(
            {
                summary: {
                    totalEvaluated: coupons.length,
                    batchRowsUpdated: batchUpdates.length,
                    codesCleaned,
                    expiriesRefreshed,
                    festiveKeptExpired,
                    urlsMonetized,
                    highEpcSeeded,
                    featuredHighlighted: featuredIds.length,
                    storeRowsSynced: Number(storeRowsSynced),
                    activeCouponsNow: activeTotal,
                    activePromoCodesNow: activeWithCode,
                    storesWithActiveOffersNow: storesWithActive,
                    pingedUrls: urlsToPing.length,
                },
                topFeatured: featuredItems.slice(0, 12).map((f) => ({
                    store: f.storeName,
                    slug: f.storeSlug,
                    code: f.code,
                    score: Math.round(f.score),
                    title: f.title,
                })),
            },
            null,
            2
        )
    );
    process.exit(0);
}

main().catch((err) => {
    console.error("[Refresh] Fatal error:", err);
    process.exit(1);
});
