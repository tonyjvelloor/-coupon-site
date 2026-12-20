import { Metadata } from "next";
import dynamic from "next/dynamic";
import { getCurrentMonthYear, getSiteUrl, truncateMetaDescription } from "@/lib/seo-utils";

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
const BrandBannersModule = dynamic(
    () => import("@/components/modules/homepage/BrandBannersModule").then((mod) => mod.BrandBannersModule),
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

export const revalidate = 43200; // 12h edge cache to keep Neon Free compute usage low

export async function generateMetadata(): Promise<Metadata> {
    const siteUrl = getSiteUrl();
    const { shortMonthYear, fullMonthYear } = getCurrentMonthYear();
    const title = `CouponHub: Verified Coupons, Bank Offers & Cards (${shortMonthYear})`;
    const description = truncateMetaDescription(
        `Verified ${fullMonthYear} promo codes, instant bank card offers, and 5% cashback credit card guides across 300+ Indian & global stores.`,
        155
    );
    const ogImage = `${siteUrl}/api/og?title=${encodeURIComponent(
        `Verified Coupons & Bank Offers (${shortMonthYear})`
    )}&description=${encodeURIComponent(
        "1,600+ active verified promo codes, instant bank discounts & 5% cashback card calculators."
    )}&type=home`;

    return {
        title: { absolute: title },
        description,
        alternates: {
            canonical: siteUrl,
        },
        openGraph: {
            title,
            description,
            url: siteUrl,
            siteName: "CouponHub",
            locale: "en_US",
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

                {/* 4b. Multi-Brand Partner Campaigns Banner Grid (CMS /admin/banners + Curated Partner Fallback) */}
                <BrandBannersModule />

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
