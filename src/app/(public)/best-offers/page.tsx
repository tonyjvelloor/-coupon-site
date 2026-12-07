import Link from "next/link";
import { Metadata } from "next";
import { couponService } from "@/lib/services/coupon.service";
import { PremiumOfferCard } from "@/components/ui/PremiumOfferCard";
import { BestOffersFilterGrid } from "@/components/modules/offers/BestOffersFilterGrid";
import { Tag, ShieldCheck, ArrowRight, CheckCircle2 } from "lucide-react";
import { getSiteUrl, getCurrentMonthYear, truncateMetaDescription } from "@/lib/seo-utils";
import { cleanCouponCode, formatDiscountBadge, getOfferBadgeLabel } from "@/lib/coupon-ranking";

export const revalidate = 21600; // 6h ISR to minimize Neon Free compute wakeups

export async function generateMetadata(): Promise<Metadata> {
    const siteUrl = getSiteUrl();
    const { shortMonthYear, fullMonthYear } = getCurrentMonthYear();
    const title = `Best Verified Coupons & Codes (${shortMonthYear})`;
    const description = truncateMetaDescription(
        `Copy today's highest-value verified promo codes, instant bank card offers, and top shopping deals in India for ${fullMonthYear}. Updated daily.`,
        155
    );
    const ogImage = `${siteUrl}/api/og?title=${encodeURIComponent(
        `Best Verified Promo Codes (${shortMonthYear})`
    )}&description=${encodeURIComponent(
        "Top working Indian coupon codes & stackable bank card offers checked daily."
    )}&type=offers`;

    return {
        title,
        description,
        alternates: { canonical: `${siteUrl}/best-offers` },
        openGraph: {
            title,
            description,
            url: `${siteUrl}/best-offers`,
            siteName: "CouponHub India",
            type: "website",
            images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [ogImage],
        },
    };
}

export default async function BestOffersPage() {
    const siteUrl = getSiteUrl();
    const coupons = await couponService.getBestCoupons(48, 2);
    const { fullMonthYear, shortMonthYear } = getCurrentMonthYear();
    const todayLabel = new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(new Date());

    const spotlightCodes = coupons.filter((c) => Boolean(cleanCouponCode(c.code))).slice(0, 6);
    const spotlightIds = new Set(spotlightCodes.map((c) => c.id));
    const remainingOffers = coupons.filter((c) => !spotlightIds.has(c.id));

    const topCode = spotlightCodes[0] || null;
    const faqs = [
        {
            question: `What are the best working promo codes in India for ${fullMonthYear}?`,
            answer: topCode
                ? `As of ${todayLabel}, top verified codes on CouponHub include ${cleanCouponCode(topCode.code)} at ${topCode.merchantName} (${formatDiscountBadge(topCode.discountValue, topCode.discountType, topCode.title)}) along with ${spotlightCodes.length - 1} additional spotlight promo codes across travel, fashion, electronics, and beauty stores.`
                : `CouponHub curates the highest-value working promo codes across India's top shopping, travel, and SaaS brands daily.`,
        },
        {
            question: "How are offers ranked on CouponHub Best Offers?",
            answer: "Coupons are scored by verified copyable code availability, normalized rupee or percentage discount value, bank-offer stackability, merchant reliability, and live expiry checks. Expired festive offers and placeholder codes are removed automatically.",
        },
        {
            question: "Can I stack these promo codes with credit card instant discounts?",
            answer: "Yes. Apply the verified store promo code on the cart page first, ensure your discounted total meets the bank's minimum spend threshold, and pay with an eligible HDFC, ICICI, SBI, or Axis credit card—or compare your options in the CouponHub Card Finder.",
        },
    ];

    const pageUrl = `${siteUrl}/best-offers`;
    const schemaGraph = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "CollectionPage",
                "@id": `${pageUrl}#webpage`,
                name: `Best Coupons & Verified Promo Codes India (${shortMonthYear})`,
                url: pageUrl,
                inLanguage: "en-IN",
                dateModified: new Date().toISOString(),
                isPartOf: { "@type": "WebSite", "@id": `${siteUrl}#website`, name: "CouponHub India", url: siteUrl },
                breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
                speakable: {
                    "@type": "SpeakableSpecification",
                    cssSelector: ["h1", ".aeo-direct-answer"],
                },
                mainEntity: { "@id": `${pageUrl}#itemlist` },
            },
            {
                "@type": "BreadcrumbList",
                "@id": `${pageUrl}#breadcrumb`,
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
                    { "@type": "ListItem", position: 2, name: "Best Offers", item: pageUrl },
                ],
            },
            {
                "@type": "ItemList",
                "@id": `${pageUrl}#itemlist`,
                name: `Top Verified Promo Codes (${fullMonthYear})`,
                numberOfItems: spotlightCodes.length,
                itemListElement: spotlightCodes.map((c, idx) => ({
                    "@type": "ListItem",
                    position: idx + 1,
                    item: {
                        "@type": "Offer",
                        name: `${c.merchantName}: ${c.title}`,
                        description: c.description || c.title,
                        priceCurrency: "INR",
                        availability: "https://schema.org/InStock",
                        identifier: cleanCouponCode(c.code) || undefined,
                        url: `${siteUrl}/stores/${c.merchantSlug}`,
                        ...(c.expiresAt ? { validThrough: new Date(c.expiresAt).toISOString() } : {}),
                    },
                })),
            },
            {
                "@type": "FAQPage",
                "@id": `${pageUrl}#faq`,
                mainEntity: faqs.map((f) => ({
                    "@type": "Question",
                    name: f.question,
                    acceptedAnswer: { "@type": "Answer", text: f.answer },
                })),
            },
        ],
    };

    return (
        <div className="bg-slate-50 dark:bg-slate-950 min-h-screen pb-16">
            {/* Hero */}
            <div className="bg-slate-900 border-b border-slate-800 py-14 lg:py-20">
                <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop text-center">
                    <div className="inline-flex items-center justify-center gap-2 mb-5 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Verified {todayLabel} &middot; Ranked by Real Savings ({fullMonthYear})</span>
                    </div>
                    <h1 className="text-balance text-3xl sm:text-5xl font-extrabold tracking-tight mb-4 text-white">
                        Best Verified Coupons &amp; Promo Codes
                    </h1>
                    <p className="aeo-direct-answer text-pretty text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
                        {topCode ? (
                            <>
                                Top working codes in India today include{" "}
                                <strong className="text-white font-mono">{cleanCouponCode(topCode.code)}</strong> at{" "}
                                <strong className="text-white">{topCode.merchantName}</strong> (
                                {formatDiscountBadge(topCode.discountValue, topCode.discountType, topCode.title)}) plus{" "}
                                <strong className="text-white tabular-nums">{coupons.length}</strong> ranked offers checked daily.
                            </>
                        ) : (
                            "Top working promo codes prioritized above generic sales—scored by code availability, discount value, and bank-offer stacking."
                        )}
                    </p>
                </div>
            </div>

            <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop -mt-7 space-y-10 relative z-10">
                {/* Spotlight Top Promo Codes */}
                {spotlightCodes.length > 0 && (
                    <section>
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-8">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                                <div>
                                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-indigo dark:text-indigo-400 mb-1">
                                        <Tag className="w-3.5 h-3.5" />
                                        Editor&apos;s Spotlight
                                    </span>
                                    <h2 className="text-balance text-2xl font-extrabold text-slate-950 dark:text-white">
                                        Top Working Promo Codes Right Now
                                    </h2>
                                </div>
                                <Link
                                    href="/tools/card-vs-cashback-calculator"
                                    className="inline-flex items-center gap-1 text-sm font-bold text-brand-indigo dark:text-indigo-400 hover:underline"
                                >
                                    Check Bank Stacking Math <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                {spotlightCodes.map((coupon, index) => (
                                    <PremiumOfferCard
                                        key={coupon.id}
                                        highlight={index === 0}
                                        badgeLabel={getOfferBadgeLabel(coupon, index)}
                                        coupon={{
                                            ...coupon,
                                            discountValue: formatDiscountBadge(
                                                coupon.discountValue,
                                                coupon.discountType,
                                                coupon.title
                                            ),
                                        }}
                                        storeName={coupon.merchantName}
                                        storeLogo={coupon.merchantLogo}
                                        source="best-offers-spotlight"
                                    />
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {/* Scannable SEO / AI Overview Summary Table */}
                {spotlightCodes.length > 0 && (
                    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-sm overflow-x-auto">
                        <div className="flex items-center gap-2 mb-4">
                            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                                Quick Summary: Best Verified Codes ({fullMonthYear})
                            </h2>
                        </div>
                        <table className="w-full text-left text-sm border-collapse">
                            <thead>
                                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-xs">
                                    <th className="py-3 pr-4">Store</th>
                                    <th className="py-3 pr-4">Offer</th>
                                    <th className="py-3 pr-4">Savings</th>
                                    <th className="py-3 pr-4">Promo Code</th>
                                    <th className="py-3 text-right">Store Page</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {spotlightCodes.map((c) => (
                                    <tr key={`row-${c.id}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                        <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                                            {c.merchantName}
                                        </td>
                                        <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">{c.title}</td>
                                        <td className="py-3 pr-4 font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap tabular-nums">
                                            {formatDiscountBadge(c.discountValue, c.discountType, c.title)}
                                        </td>
                                        <td className="py-3 pr-4 font-mono font-bold text-brand-indigo dark:text-indigo-400 whitespace-nowrap">
                                            {cleanCouponCode(c.code)}
                                        </td>
                                        <td className="py-3 text-right whitespace-nowrap">
                                            <Link
                                                href={`/stores/${c.merchantSlug}`}
                                                className="text-brand-indigo dark:text-indigo-400 font-semibold hover:underline"
                                            >
                                                All Offers →
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                )}

                {/* Interactive Filtered Offers Grid */}
                {coupons.length > 0 ? (
                    <BestOffersFilterGrid offers={remainingOffers.length > 0 ? remainingOffers : coupons} />
                ) : (
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm p-12 text-center">
                        <p className="text-slate-600 dark:text-slate-400 text-lg mb-4">
                            Browse our full store directory for live brand offers and bank card guides.
                        </p>
                        <Link
                            href="/stores"
                            className="inline-flex items-center gap-2 bg-brand-indigo text-white font-bold px-6 py-3 rounded-xl hover:bg-indigo-700 transition-colors"
                        >
                            Explore Partner Stores <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                )}

                {/* Visible FAQ matching FAQPage JSON-LD */}
                <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-sm">
                    <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-5">
                        Frequently Asked Questions About Verified Promo Codes
                    </h2>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {faqs.map((faq) => (
                            <div key={faq.question} className="py-4 first:pt-0 last:pb-0">
                                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-start gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                                    <span>{faq.question}</span>
                                </h3>
                                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 pl-6 leading-relaxed">
                                    {faq.answer}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaGraph) }}
            />
        </div>
    );
}
