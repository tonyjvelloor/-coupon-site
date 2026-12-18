import { merchantService } from "@/lib/services/merchant.service";
import { couponService } from "@/lib/services/coupon.service";
import { categoryService } from "@/lib/services/category.service";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { getCurrentMonthYear, getSiteUrl, cleanSeoTitle, truncateMetaDescription, MIN_STORE_OFFERS_FOR_INDEXING, isGlobalStore } from "@/lib/seo-utils";
import { cleanCouponCode, formatDiscountBadge, isApprovedDirectTripUrl, rankCoupons, TRIPCOM_DIRECT_HOTELS_URL, TRIPCOM_DIRECT_LINKS } from "@/lib/coupon-ranking";
import { TripcomBangkokBanner } from "@/components/affiliate/TripcomBangkokBanner";

// Global Shared Components
import { RecentStoreTracker } from "@/components/ui/RecentStoreTracker";
import { StickyStoreAssistant } from "@/components/ui/StickyStoreAssistant";
import { ScrollTracker } from "@/components/ui/ScrollTracker";

// Store Composition Modules
import { StoreHero } from "@/components/modules/store/StoreHero";
import { ShoppingIntelligenceSummary } from "@/components/modules/store/ShoppingIntelligenceSummary";
import { StoreAeoAnswerBox } from "@/components/modules/store/StoreAeoAnswerBox";
import { SavingsStrategy } from "@/components/modules/store/SavingsStrategy";
import { OfferFeed } from "@/components/modules/store/OfferFeed";
import { AdditionalSavings } from "@/components/modules/store/AdditionalSavings";
import { MobileStickyDealBar } from "@/components/modules/store/MobileStickyDealBar";
import dynamic from "next/dynamic";

const TrustCenter = dynamic(() => import("@/components/modules/store/TrustCenter").then(mod => mod.TrustCenter), { ssr: true });
const ShoppingGuide = dynamic(() => import("@/components/modules/store/ShoppingGuide").then(mod => mod.ShoppingGuide), { ssr: true });
const DiscoveryRail = dynamic(() => import("@/components/modules/store/DiscoveryRail").then(mod => mod.DiscoveryRail), { ssr: true });
const BankOffers = dynamic(() => import("@/components/modules/store/BankOffers").then(mod => mod.BankOffers), { ssr: true });
const ShoppingTips = dynamic(() => import("@/components/modules/store/ShoppingTips").then(mod => mod.ShoppingTips), { ssr: true });
const StoreFAQSection = dynamic(() => import("@/components/modules/store/StoreFAQSection").then(mod => mod.StoreFAQSection), { ssr: true });

interface PageProps {
    params: Promise<{ slug: string }>;
}

export const revalidate = 21600; // 6h ISR to minimize Neon Free compute wakeups

export async function generateStaticParams() {
    try {
        const stores = await merchantService.getAllStoreSlugs(50);
        return stores.map((store) => ({
            slug: store.slug,
        }));
    } catch (error) {
        console.warn("Failed to generate static params for stores:", error);
        return [];
    }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    let store: any = null;
    try {
        store = await merchantService.getMerchantBySlug(slug);
    } catch (e) {
        // Fallback
    }

    if (!store) return { title: "Store Coupon Codes & Deals" };

    const siteUrl = getSiteUrl();
    const { shortMonthYear, fullMonthYear } = getCurrentMonthYear();
    
    const offerLabel = store.activeOfferCount && store.activeOfferCount > 0 ? `${store.activeOfferCount} Verified Deals` : "Verified Deals";
    const fallbackTitle = `${store.name} Coupon Code (${shortMonthYear}): ${offerLabel}`;
    const shortFallbackTitle = `${store.name} Coupons (${shortMonthYear})`;

    const rawTitle = store.seoTitle
        ? store.seoTitle
        : fallbackTitle.length <= 50
            ? fallbackTitle
            : shortFallbackTitle;
    const ogTitle = cleanSeoTitle(rawTitle);

    const cashbackSnippet = store.cashbackRate ? `Earn ${store.cashbackRate} cashback. ` : "";
    const rawDescription =
        store.seoDescription ||
        `Save with ${store.activeOfferCount || ""} verified ${store.name} promo codes & deals for ${fullMonthYear}. ${cashbackSnippet}Checked daily on CouponHub.`;
    const ogDescription = truncateMetaDescription(rawDescription, 155);


    const globalStore = isGlobalStore(store.slug, store.website);
    const canonicalUrl = `${siteUrl}/stores/${store.slug}`;
    const ogImageUrl = `${siteUrl}/api/og?title=${encodeURIComponent(ogTitle)}&description=${encodeURIComponent(ogDescription)}&type=store${store.logo ? `&logo=${encodeURIComponent(store.logo)}` : ''}`;

    return {
        title: ogTitle,
        description: ogDescription,
        alternates: {
            canonical: canonicalUrl,
            ...(globalStore
                ? {
                      languages: {
                          "x-default": canonicalUrl,
                          en: canonicalUrl,
                          "en-US": canonicalUrl,
                          "en-GB": canonicalUrl,
                          "en-SG": canonicalUrl,
                          "en-AU": canonicalUrl,
                          "en-AE": canonicalUrl,
                          "en-IN": canonicalUrl,
                      },
                  }
                : {}),
        },
        openGraph: {
            title: ogTitle,
            description: ogDescription,
            url: canonicalUrl,
            siteName: "CouponHub",
            locale: globalStore ? "en_US" : "en_IN",
            ...(globalStore ? { alternateLocale: ["en_IN", "en_GB", "en_SG", "en_AE"] } : {}),
            type: "website",
            images: [
                {
                    url: ogImageUrl,
                    width: 1200,
                    height: 630,
                    alt: ogTitle,
                }
            ]
        },
        twitter: {
            card: "summary_large_image",
            title: ogTitle,
            description: ogDescription,
            images: [ogImageUrl],
        },
        robots: (store.isFeatured || (store.activeOfferCount ?? 0) >= MIN_STORE_OFFERS_FOR_INDEXING)
            ? { index: true, follow: true }
            : { index: false, follow: true }
    };
}

export default async function StorePage({ params }: PageProps) {
    const { slug } = await params;
    const store = await merchantService.getMerchantBySlug(slug);

    if (!store) {
        notFound();
    }
    
    // Fetch competitors
    const categoryIds = store.categories.map((c: any) => c.id);
    const competitors = await merchantService.getCompetitors(store.id, categoryIds, 6);
    
    // Fetch hub knowledge sections
    const bankOffers = await merchantService.getStoreBankOffers(store.id);
    const shoppingTips = await merchantService.getStoreShoppingTips(categoryIds);
    
    // Fetch coupons (prioritizing unexpired active offers with resilient ranking)
    const coupons = await couponService.getStoreCoupons(slug);
    const rankedCoupons = rankCoupons(coupons);
    const activeCoupons = rankedCoupons.map((c) => ({
        ...c,
        discountValue: c._formattedDiscount,
    }));

    const bestDeal = activeCoupons.find((c) => !isApprovedDirectTripUrl(c.affiliateUrl || "")) || (activeCoupons.length > 0 ? activeCoupons[0] : null);
    const directTripPilotCoupon =
        store.slug === "tripcom"
            ? activeCoupons.find((c) => c.affiliateUrl === TRIPCOM_DIRECT_HOTELS_URL) || null
            : null;
    const directHotelsCta =
        store.slug === "tripcom"
            ? {
                  url: TRIPCOM_DIRECT_HOTELS_URL,
                  couponId: directTripPilotCoupon?.id || null,
                  label: "Check prices for your dates",
                  source: "tripcom-hero-hotel-dates",
              }
            : store.slug === "makemytrip-hotels"
            ? {
                  url: store.website || "https://www.makemytrip.com/hotels",
                  couponId: bestDeal?.id || null,
                  label: "Check prices for your dates",
                  source: "mmt-hero-hotel-dates",
              }
            : null;
    const findCouponIdByUrl = (u: string) => activeCoupons.find((c) => c.affiliateUrl === u)?.id || null;
    const directQuickLinks =
        store.slug === "tripcom"
            ? [
                  { label: "Compare attraction tickets", url: TRIPCOM_DIRECT_LINKS.attractions_and_tours, source: "tripcom-hero-attractions", couponId: findCouponIdByUrl(TRIPCOM_DIRECT_LINKS.attractions_and_tours) },
                  { label: "Flights", url: TRIPCOM_DIRECT_LINKS.flights, source: "tripcom-hero-flights", couponId: findCouponIdByUrl(TRIPCOM_DIRECT_LINKS.flights) },
                  { label: "Bangkok BTS Hotel Shortlist", url: "/blog/5-bangkok-hotels-near-bts-first-trip-from-india", source: "tripcom-hero-bangkok-shortlist", isInternal: true },
              ]
            : store.slug === "klook"
            ? [
                  { label: "Compare attraction tickets (Trip.com vs Klook)", url: "/compare/tripcom-vs-klook", source: "klook-hero-compare-tripcom", isInternal: true },
              ]
            : store.slug === "makemytrip-hotels"
            ? [
                  { label: "Compare Trip.com vs MakeMyTrip Hotels", url: "/compare/tripcom-vs-makemytrip-hotels", source: "mmt-hero-compare-tripcom", isInternal: true },
              ]
            : [];
    const topCodeCoupon = activeCoupons.find((c) => Boolean(cleanCouponCode(c.code))) || null;
    const bestVerifiedCode = cleanCouponCode(topCodeCoupon?.code);
    const promoCodeCount = activeCoupons.filter((c) => Boolean(cleanCouponCode(c.code))).length;
    const summaryRows = activeCoupons.slice(0, 5);
    const hasStudent = store.contents.some(c => c.type === 'STUDENT');
    const globalStore = isGlobalStore(store.slug, store.website);
    const { fullMonthYear } = getCurrentMonthYear();
    const snapshotDateLabel = new Intl.DateTimeFormat(globalStore ? "en-US" : "en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(new Date());

    const lastOfferAddedText = activeCoupons.length > 0
        ? formatDistanceToNow(new Date(Math.max(...activeCoupons.map((c: any) => new Date(c.createdAt).getTime()))), { addSuffix: true })
        : null;

    const bestBankOffer = bankOffers.length > 0 ? (bankOffers[0].discountDetails || (bankOffers[0] as any).discountValue) : undefined;
    const uniqueBankLinks = Array.from(
        new Map(
            bankOffers
                .filter((bo: any) => bo.bank?.slug && bo.bank?.name)
                .map((bo: any) => [bo.bank.slug, { bankSlug: bo.bank.slug, bankName: bo.bank.name }])
        ).values()
    ) as Array<{ bankSlug: string; bankName: string }>;

    // Factual, Category-Aware FAQs
    const shippingContent = store.contents.find((c: any) => c.type === 'SHIPPING')?.content;
    const returnsContent = store.contents.find((c: any) => c.type === 'RETURNS')?.content;
    const customFaqStr = store.contents.find((c: any) => c.type === 'FAQ')?.content;
    
    let customFaqs: { question: string; answer: string }[] = [];
    if (customFaqStr) {
        try {
            const parsed = JSON.parse(customFaqStr);
            if (Array.isArray(parsed)) {
                customFaqs = parsed;
            }
        } catch {}
    }

    const defaultFaqs = [
        {
            question: `What is the best working ${store.name} coupon code in ${fullMonthYear}?`,
            answer: bestVerifiedCode
                ? `As of ${snapshotDateLabel}, the top working ${store.name} coupon code on CouponHub is ${bestVerifiedCode} for ${formatDiscountBadge(topCodeCoupon?.discountValue, topCodeCoupon?.discountType, topCodeCoupon?.title)} (${topCodeCoupon?.title}). CouponHub currently tracks ${activeCoupons.length} active ${store.name} offers including ${promoCodeCount} verified promo ${promoCodeCount === 1 ? "code" : "codes"}.`
                : bestDeal?.discountValue
                ? `As of ${snapshotDateLabel}, the best verified ${store.name} offer on CouponHub saves ${bestDeal.discountValue} across ${activeCoupons.length} active deals—no promo code is required because the discount applies directly through the verified offer link.`
                : `Active ${store.name} discounts are updated daily on CouponHub based on live partner promotions and bank card campaigns.`
        },
        {
            question: `How do I apply a verified ${store.name} promo code at checkout?`,
            answer: `Click 'Copy Code' or 'Activate Deal' on any active ${store.name} offer on CouponHub. Add qualifying items to your cart on the ${store.name} website or app, paste the copied code into the promo code field at checkout, and pay with an eligible bank card if a stackable offer is live.`
        },
        {
            question: `Can I stack bank card discounts with ${store.name} coupon codes?`,
            answer: bankOffers.length > 0
                ? `Yes, ${store.name} currently features ${bankOffers.length} bank card offers on CouponHub (${uniqueBankLinks.map((b) => b.bankName).slice(0, 4).join(", ")}). Apply your ${store.name} promo code on the cart page first, verify the post-coupon total meets the bank minimum spend, and pay with your eligible credit or debit card.`
                : globalStore
                    ? `Yes, international shoppers on ${store.name} can apply a verified promo code at checkout and pay with a travel-rewards, zero-FX, or 5% cashback Visa/Mastercard (including HDFC, ICICI, SBI, or Axis cards) to stack card rewards with partner discounts.`
                    : `Many Indian online stores allow stacking HDFC, ICICI, SBI, or Axis Bank instant card discounts or 5% cashback cards on top of store promo codes, provided your post-coupon total meets the card promotion threshold.`
        },
        {
            question: `How does CouponHub verify ${store.name} coupons?`,
            answer: `CouponHub verifies ${store.name} promo codes and deals through official affiliate feeds, daily expiry checks, and duplicate/placeholder scrubbing. Expired festive codes are removed automatically so shoppers only see active offers.`
        }
    ];

    if (shippingContent) {
        defaultFaqs.push({
            question: globalStore
                ? `Are ${store.name} promo codes valid for international bookings?`
                : `Does ${store.name} offer free shipping in India?`,
            answer: shippingContent
        });
    }

    if (returnsContent) {
        defaultFaqs.push({
            question: `What is the return and refund policy for ${store.name}?`,
            answer: returnsContent
        });
    }

    // Deduplicate questions between default and stored FAQs
    const existingQuestions = new Set(defaultFaqs.map(f => f.question.toLowerCase().trim()));
    const additionalFaqs = customFaqs.filter(f => !existingQuestions.has(f.question.toLowerCase().trim()));
    const allFaqs = [...defaultFaqs, ...additionalFaqs];

    return (
        <div className="bg-background min-h-screen pb-24 relative">
            <ScrollTracker />
            <RecentStoreTracker storeSlug={store.slug} />
            <StickyStoreAssistant storeSlug={store.slug} storeName={store.name} />

            {/* STAGE 1: Immediate Answer (Hero) */}
            <StoreHero
                store={store}
                activeCoupons={activeCoupons}
                bestDeal={bestDeal}
                lastOfferAddedText={lastOfferAddedText}
                directHotelsCta={directHotelsCta}
                directQuickLinks={directQuickLinks}
            />

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 space-y-12">
                
                <ShoppingIntelligenceSummary 
                    storeName={store.name}
                    bestCouponValue={bestDeal?.discountValue || undefined}
                    bestCashbackValue={store.cashbackRate || undefined}
                    bestBankOfferValue={bestBankOffer}
                />

                {/* AEO Direct Answer + Visible 3-Step HowTo + Bank Stacking Links */}
                <StoreAeoAnswerBox
                    storeName={store.name}
                    storeSlug={store.slug}
                    activeOfferCount={activeCoupons.length}
                    promoCodeCount={promoCodeCount}
                    bestCode={bestVerifiedCode}
                    bestDiscount={
                        topCodeCoupon
                            ? formatDiscountBadge(topCodeCoupon.discountValue, topCodeCoupon.discountType, topCodeCoupon.title)
                            : bestDeal?.discountValue || null
                    }
                    bestTitle={topCodeCoupon?.title || bestDeal?.title || null}
                    cashbackRate={store.cashbackRate}
                    monthYear={fullMonthYear}
                    snapshotDateLabel={snapshotDateLabel}
                    bankLinks={uniqueBankLinks}
                    isGlobal={globalStore}
                />

                {/* STAGE 2: Savings Strategy Pipeline */}
                <SavingsStrategy store={store} bestDeal={bestDeal} />

                {/* STAGE 3: Active Offers */}
                <OfferFeed store={store} offers={activeCoupons} />

                {store.slug === "tripcom" && <TripcomBangkokBanner />}

                {/* SEO & AI Overview Scannable Summary Table */}
                {summaryRows.length > 0 && (
                    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm overflow-x-auto">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                            Top {store.name} Coupons &amp; Promo Codes Summary ({getCurrentMonthYear().fullMonthYear})
                        </h2>
                        <table className="w-full text-left text-sm border-collapse">
                            <thead>
                                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                                    <th className="py-2.5 pr-4">Offer</th>
                                    <th className="py-2.5 pr-4">Savings</th>
                                    <th className="py-2.5 pr-4">Code</th>
                                    <th className="py-2.5 text-right">Type</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {summaryRows.map((c) => {
                                    const code = cleanCouponCode(c.code);
                                    return (
                                        <tr key={`summary-${c.id}`}>
                                            <td className="py-2.5 pr-4 text-slate-800 dark:text-slate-200 font-medium">
                                                {c.title}
                                            </td>
                                            <td className="py-2.5 pr-4 font-bold text-brand-emerald whitespace-nowrap">
                                                {formatDiscountBadge(c.discountValue, c.discountType, c.title)}
                                            </td>
                                            <td className="py-2.5 pr-4 font-mono font-bold text-brand-indigo whitespace-nowrap">
                                                {code || "No code needed"}
                                            </td>
                                            <td className="py-2.5 text-right text-xs text-slate-500 whitespace-nowrap">
                                                {code ? "Promo Code" : "Instant Deal"}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </section>
                )}
                
                {/* STAGE 4: More Savings Available */}
                <div className="space-y-12">
                    <AdditionalSavings store={store} hasStudent={hasStudent} />
                    <BankOffers storeSlug={store.slug} offers={bankOffers} />
                </div>

                {/* STAGE 5 & 6: Smart Shopping, Trust & FAQ */}
                <div id="shopping-guide" className="scroll-mt-24 space-y-12">
                    <ShoppingTips storeSlug={store.slug} tips={shoppingTips} />
                    <TrustCenter storeName={store.name} lastOfferAddedText={lastOfferAddedText} activeCouponsCount={activeCoupons.length} cashbackRate={store.cashbackRate} />
                    <ShoppingGuide storeName={store.name} storeSlug={store.slug} bestDeal={bestDeal} contents={store.contents} />
                    <StoreFAQSection storeName={store.name} faqs={allFaqs} />
                </div>

                {/* STAGE 7: Discovery */}
                <DiscoveryRail competitors={competitors} currentStoreSlug={store.slug} />
                
            </div>
            
            <StoreSchema store={store} coupons={activeCoupons} faqs={allFaqs} isGlobal={globalStore} />
            {bestDeal && (
                <MobileStickyDealBar
                    storeId={store.id}
                    storeName={store.name}
                    couponId={bestDeal.id}
                    title={bestDeal.title}
                    discountBadge={formatDiscountBadge(bestDeal.discountValue, bestDeal.discountType, bestDeal.title)}
                    code={cleanCouponCode(bestDeal.code)}
                    affiliateUrl={bestDeal.affiliateUrl || store.website}
                />
            )}
        </div>
    );
}


// Unified Schema.org @graph JSON-LD for Store (SEO + AEO + GEO)
function StoreSchema({
    store,
    coupons,
    faqs = [],
    isGlobal = false,
}: {
    store: any;
    coupons: any[];
    faqs?: any[];
    isGlobal?: boolean;
}) {
    const siteUrl = getSiteUrl();
    const pageUrl = `${siteUrl}/stores/${store.slug}`;
    const merchantId = `${pageUrl}#merchant`;
    const absoluteLogo = store.logo
        ? store.logo.startsWith("http")
            ? store.logo
            : `${siteUrl}${store.logo.startsWith("/") ? store.logo : `/${store.logo}`}`
        : `${siteUrl}/brand-logo.png`;

    const latestModified =
        coupons.length > 0
            ? new Date(
                  Math.max(
                      ...coupons.map((c: any) =>
                          new Date(c.updatedAt || c.createdAt || Date.now()).getTime()
                      )
                  )
              ).toISOString()
            : new Date().toISOString();

    const graph: any[] = [
        {
            "@type": "CollectionPage",
            "@id": `${pageUrl}#webpage`,
            name: `${store.name} Coupons & Promo Codes`,
            description:
                store.seoDescription ||
                store.description ||
                (isGlobal
                    ? `Verified ${store.name} promo codes and global travel or online deals.`
                    : `Verified ${store.name} coupon codes and deals in India.`),
            url: pageUrl,
            inLanguage: isGlobal ? "en" : "en-IN",
            dateModified: latestModified,
            isPartOf: {
                "@type": "WebSite",
                "@id": `${siteUrl}#website`,
                name: isGlobal ? "CouponHub" : "CouponHub India",
                url: siteUrl,
            },
            about: { "@id": merchantId },
            breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
            speakable: {
                "@type": "SpeakableSpecification",
                cssSelector: ["h1", ".aeo-direct-answer", ".ai-store-summary"],
            },
            mainEntity: { "@id": `${pageUrl}#offers` },
        },
        {
            "@type": "BreadcrumbList",
            "@id": `${pageUrl}#breadcrumb`,
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
                { "@type": "ListItem", position: 2, name: "Stores", item: `${siteUrl}/stores` },
                { "@type": "ListItem", position: 3, name: store.name, item: pageUrl },
            ],
        },
        {
            "@type": "Organization",
            "@id": merchantId,
            name: store.name,
            url: store.website || pageUrl,
            logo: absoluteLogo,
            areaServed: isGlobal
                ? [
                      "Worldwide",
                      { "@type": "Country", name: "United States", identifier: "US" },
                      { "@type": "Country", name: "United Kingdom", identifier: "GB" },
                      { "@type": "Country", name: "Singapore", identifier: "SG" },
                      { "@type": "Country", name: "United Arab Emirates", identifier: "AE" },
                      { "@type": "Country", name: "India", identifier: "IN" },
                  ]
                : { "@type": "Country", name: "India", identifier: "IN" },
        },
        {
            "@type": "ItemList",
            "@id": `${pageUrl}#offers`,
            name: `${store.name} Verified Coupons & Deals`,
            numberOfItems: coupons.length,
            itemListElement: coupons.slice(0, 15).map((coupon: any, index: number) => {
                const code = cleanCouponCode(coupon.code);
                return {
                    "@type": "ListItem",
                    position: index + 1,
                    item: {
                        "@type": "Offer",
                        name: coupon.title,
                        description: coupon.description || coupon.title,
                        priceCurrency: isGlobal ? "USD" : "INR",
                        availability: "https://schema.org/InStock",
                        category: code ? "Promo Code" : "Deal",
                        seller: { "@id": merchantId },
                        url: pageUrl,
                        ...(code ? { identifier: code } : {}),
                        ...(coupon.expiresAt
                            ? { validThrough: new Date(coupon.expiresAt).toISOString() }
                            : {}),
                    },
                };
            }),
        },
        {
            "@type": "HowTo",
            "@id": `${pageUrl}#howto`,
            name: `How to Apply a ${store.name} Promo Code & Stack Bank Offers`,
            step: [
                {
                    "@type": "HowToStep",
                    position: 1,
                    name: "Copy a verified code",
                    text: `Click Copy Code or Activate Deal on any active ${store.name} offer on CouponHub to open the store checkout link.`,
                },
                {
                    "@type": "HowToStep",
                    position: 2,
                    name: "Apply on the cart page",
                    text: `Paste the promo code into the ${store.name} coupon box and verify the discounted cart subtotal.`,
                },
                {
                    "@type": "HowToStep",
                    position: 3,
                    name: isGlobal ? "Stack a rewards or bank card" : "Stack a bank card offer",
                    text: isGlobal
                        ? "Pay with a zero-FX, travel-rewards, or 5% cashback card (including HDFC, ICICI, SBI, Axis, Visa, or Mastercard) for extra savings."
                        : "Pay with an eligible HDFC, ICICI, SBI, or Axis credit card or a flat 5% cashback card for extra savings.",
                },
            ],
        },
    ];

    if (faqs.length > 0) {
        graph.push({
            "@type": "FAQPage",
            "@id": `${pageUrl}#faq`,
            mainEntity: faqs.map((faq: any) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: faq.answer,
                },
            })),
        });
    }

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                    "@context": "https://schema.org",
                    "@graph": graph,
                }),
            }}
        />
    );
}
