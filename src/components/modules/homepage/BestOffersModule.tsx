import { SectionHeader } from "@/components/ui/SectionHeader";
import { PremiumOfferCard } from "@/components/ui/PremiumOfferCard";
import { couponService } from "@/lib/services/coupon.service";
import { FALLBACK_COUPONS } from "@/lib/fallback-catalog";
import { formatDiscountBadge, getOfferBadgeLabel } from "@/lib/coupon-ranking";

export async function BestOffersModule() {
    let bestCoupons: any[] = [];
    try {
        bestCoupons = await couponService.getBestCoupons(8, 1);
    } catch (err) {
        console.error("[BestOffersModule] Query failed, using fallback spotlight offers:", err);
    }

    const displayCoupons = bestCoupons.length > 0 ? bestCoupons : FALLBACK_COUPONS.slice(0, 8);

    return (
        <section className="py-8 max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
            <div className="bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-8 shadow-sm">
                <SectionHeader
                    title="Top Verified Coupons & Promo Codes"
                    subtitle="Highest-value working promo codes and bank-stackable offers refreshed daily across top stores."
                    action={{ label: "View all top coupons", href: "/best-offers" }}
                />
                <div className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-4 -mx-2 px-2 sm:mx-0 sm:px-0 md:grid md:grid-cols-2 lg:grid-cols-4 md:overflow-visible gap-5 md:pb-0">
                    {displayCoupons.map((coupon, index) => (
                        <div key={coupon.id} className="shrink-0 snap-start w-[290px] md:w-auto">
                            <PremiumOfferCard
                                highlight={index === 0}
                                badgeLabel={getOfferBadgeLabel(coupon, index)}
                                source="homepage-spotlight"
                                coupon={{
                                    id: coupon.id,
                                    title: coupon.title,
                                    description: coupon.description,
                                    code: coupon.code,
                                    type: coupon.code ? "coupon" : coupon.type || "deal",
                                    discountType: coupon.discountType,
                                    discountValue: formatDiscountBadge(
                                        coupon.discountValue,
                                        coupon.discountType,
                                        coupon.title
                                    ),
                                    affiliateUrl: coupon.affiliateUrl || `/stores/${coupon.merchantSlug || ""}`,
                                    isVerified: coupon.isVerified ?? true,
                                    isExclusive: coupon.isExclusive ?? false,
                                    expiresAt: coupon.expiresAt,
                                    storeId: coupon.store?.id || coupon.storeId || null,
                                }}
                                storeName={coupon.merchantName || "Partner Store"}
                                storeLogo={coupon.merchantLogo}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
