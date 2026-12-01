import { Metadata } from "next";
import dynamic from "next/dynamic";
import { getCurrentMonthYear } from "@/lib/seo-utils";

// Modular Homepage Composition Layer
import { HeroModule } from "@/components/modules/homepage/HeroModule";
import { TrustMarkersModule } from "@/components/modules/homepage/TrustMarkersModule";
import { PopularStoresModule } from "@/components/modules/homepage/PopularStoresModule";
import { SeasonalSpotlightBanner } from "@/components/modules/homepage/SeasonalSpotlightBanner";
import { FeaturedGuidesModule } from "@/components/modules/homepage/FeaturedGuidesModule";
import { AdBannerHorizontal } from "@/components/ui/AdBanner";
const BestOffersModule = dynamic(
    () => import("@/components/modules/homepage/BestOffersModule").then((mod) => mod.BestOffersModule),
    { ssr: true }
);
const UpcomingSalesModule = dynamic(
    () => import("@/components/modules/homepage/UpcomingSalesModule").then((mod) => mod.UpcomingSalesModule),
    { ssr: true }
);
const CategoriesModule = dynamic(
    () => import("@/components/modules/homepage/CategoriesModule").then((mod) => mod.CategoriesModule),
    { ssr: true }
);
const NewsletterModule = dynamic(
    () => import("@/components/modules/homepage/NewsletterModule").then((mod) => mod.NewsletterModule),
    { ssr: true }
);

export const revalidate = 21600; // 6h edge cache to keep Neon Free compute usage low

export async function generateMetadata(): Promise<Metadata> {
    const { shortMonthYear, fullMonthYear } = getCurrentMonthYear();
    return {
        title: `CouponHub | Verified Coupons, Bank Offers & Credit Card Deals in India (${shortMonthYear})`,
        description: `Find verified ${fullMonthYear} coupon codes, Myntra EORS & winter sale deals, instant bank card discounts, and 5% cashback card guides for Amazon, Flipkart, Myntra, AJIO, Klook & 340+ stores.`,
        alternates: {
            canonical: process.env.NEXT_PUBLIC_SITE_URL || "https://www.couponhub.store",
        },
    };
}

export default async function Home() {
    return (
        <div className="min-h-screen pb-20 bg-slate-50/50 dark:bg-slate-950 transition-colors duration-200">
            {/* 1. HERO SECTION (Search, Quick Actions & Trending Stores) */}
            <HeroModule copyVariant="control" layoutVariant="control" topDeals={[]} />

            {/* 2. Live Verification Metrics */}
            <TrustMarkersModule />

            {/* 3. December / Current Season Sale Spotlight */}
            <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop pt-2 pb-4">
                <SeasonalSpotlightBanner />
            </div>

            {/* MAIN CONTENT — MODULAR ORCHESTRATION */}
            <div className="space-y-8 py-6">
                {/* 4. Top Verified Coupons & Promo Codes (High-intent conversion above the fold) */}
                <BestOffersModule />

                {/* 5. Start Shopping (Top Stores Grid) */}
                <PopularStoresModule />

                {/* 6. Trending Categories & Upcoming Sales */}
                <CategoriesModule />

                <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
                    <UpcomingSalesModule />
                </div>

                {/* In-feed Compliant Ad Placement (renders only when slot env is set) */}
                <AdBannerHorizontal className="my-6" />

                {/* 7. Original Editorial Buying Guides & Calculators */}
                <FeaturedGuidesModule />

                {/* 8. Newsletter Capture Engine */}
                <NewsletterModule />
            </div>
        </div>
    );
}
