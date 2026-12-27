import Link from "next/link";
import { ArrowRight, ExternalLink, Sparkles } from "lucide-react";
import { prisma } from "@/lib/db";
import { monetizeAffiliateUrl, TRIPCOM_DIRECT_LINKS } from "@/lib/coupon-ranking";

interface FallbackBrandBanner {
    slug: string;
    storeId: string;
    brand: string;
    category: string;
    headline: string;
    subtext: string;
    code?: string;
    ctaLabel: string;
    rawUrl: string;
    logo: string;
    accentClass: string;
    badgeClass: string;
}

const CURATED_BRAND_BANNERS: FallbackBrandBanner[] = [
    {
        slug: "tripcom",
        storeId: "77b74c5a-6b4b-49ad-8dcd-7ede07908e07",
        brand: "Trip.com",
        category: "Global Travel Partner",
        headline: "Hotels, Flights, Transfers & Car Rentals",
        subtext: "Direct partner booking links · Code TRIPCAR8 (8% off car hire)",
        code: "TRIPCAR8",
        ctaLabel: "Browse Hotels",
        rawUrl: TRIPCOM_DIRECT_LINKS.hotels,
        logo: "/images/stores/tripcom.jpg",
        accentClass: "from-sky-600 via-blue-700 to-indigo-800",
        badgeClass: "bg-sky-500/20 text-sky-100 border-sky-300/30",
    },
    {
        slug: "myntra",
        storeId: "fb-myntra",
        brand: "Myntra",
        category: "New Year Clearance",
        headline: "Winterwear & New Year Apparel Markdowns",
        subtext: "Stack cart coupons with HDFC, ICICI & Kotak card discounts",
        ctaLabel: "Shop Myntra",
        rawUrl: "https://www.myntra.com/",
        logo: "/images/stores/myntra.png",
        accentClass: "from-rose-600 via-pink-700 to-fuchsia-800",
        badgeClass: "bg-pink-500/20 text-pink-100 border-pink-300/30",
    },
    {
        slug: "ajio",
        storeId: "fb-ajio",
        brand: "AJIO",
        category: "New Year Fashion",
        headline: "Year-End Clearance & All Stars Deals",
        subtext: "Verified cart coupon codes · Extra savings on winter tiers",
        code: "ALLSTARS400",
        ctaLabel: "Shop AJIO",
        rawUrl: "https://www.ajio.com/",
        logo: "/images/stores/ajio.png",
        accentClass: "from-slate-800 via-slate-900 to-zinc-950",
        badgeClass: "bg-white/15 text-slate-100 border-white/25",
    },
    {
        slug: "hostinger",
        storeId: "fb-hostinger",
        brand: "Hostinger India",
        category: "Hosting & Domains",
        headline: "WordPress, Cloud & VPS Hosting Deals",
        subtext: "Free domain on annual plans · 30-day money-back guarantee",
        ctaLabel: "Check Plans",
        rawUrl: "https://www.hostinger.in/",
        logo: "/images/stores/hostinger.jpg",
        accentClass: "from-violet-700 via-purple-800 to-indigo-900",
        badgeClass: "bg-violet-400/20 text-violet-100 border-violet-300/30",
    },
    {
        slug: "klook",
        storeId: "fb-klook",
        brand: "Klook",
        category: "New Year Tours & Hotels",
        headline: "New Year Sale: ₹500 Off Experiences · 20% Off Hotels",
        subtext: "Live Cuelinks codes through Dec 31–Jan 1 (HOTHOTEL26, KLOOKVN10)",
        code: "YESTOKLOOK26",
        ctaLabel: "Explore Tours",
        rawUrl: "https://linksredirect.com/?cid=302299&source=api&url=https%3A%2F%2Fwww.klook.com%2Fen-IN%2F",
        logo: "/images/stores/klook.jpg",
        accentClass: "from-orange-600 via-amber-600 to-red-700",
        badgeClass: "bg-orange-400/20 text-orange-50 border-orange-200/30",
    },
    {
        slug: "air-india-express",
        storeId: "fb-air-india-express",
        brand: "Air India Express",
        category: "Flights & Travel",
        headline: "Domestic & Gulf Route Fare Drops",
        subtext: "Mastercard & partner bank offers on eligible flight bookings",
        code: "FLYMASTER",
        ctaLabel: "Search Fares",
        rawUrl: "https://www.airindiaexpress.com/",
        logo: "/images/stores/air-india-express.jpg",
        accentClass: "from-teal-700 via-emerald-800 to-slate-900",
        badgeClass: "bg-emerald-400/20 text-emerald-100 border-emerald-300/30",
    },
];

function buildTrackedBannerHref(rawUrl: string, source: string, storeId?: string): string {
    if (rawUrl.startsWith("/")) return rawUrl;
    const monetized = monetizeAffiliateUrl(rawUrl, source) || rawUrl;
    const storeParam = storeId ? `&storeId=${encodeURIComponent(storeId)}` : "";
    return `/out?url=${encodeURIComponent(monetized)}${storeParam}&source=${encodeURIComponent(source)}`;
}

export async function BrandBannersModule() {
    let dbBanners: Array<{ id: string; imageUrl: string; link: string; title: string | null }> = [];
    try {
        dbBanners = await prisma.banner.findMany({
            where: { isActive: true, deletedAt: null },
            orderBy: { order: "asc" },
            take: 6,
            select: { id: true, imageUrl: true, link: true, title: true },
        });
    } catch {
        dbBanners = [];
    }

    return (
        <section
            aria-labelledby="featured-brand-banners-heading"
            className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop"
        >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
                <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-indigo dark:text-indigo-300 mb-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Official Partner Spotlights</span>
                    </div>
                    <h2
                        id="featured-brand-banners-heading"
                        className="text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-white tracking-tight"
                    >
                        Featured Brand Campaigns &amp; Partner Deals
                    </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                    Verified partner links ·{" "}
                    <Link href="/disclosure" className="underline hover:text-brand-indigo">
                        Affiliate Disclosure
                    </Link>
                </p>
            </div>

            {dbBanners.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {dbBanners.map((banner, idx) => {
                        const source = `home-banner-cms-${idx + 1}`;
                        const href = buildTrackedBannerHref(banner.link, source);
                        const isExternal = !banner.link.startsWith("/");
                        return (
                            <a
                                key={banner.id}
                                href={href}
                                target={isExternal ? "_blank" : undefined}
                                rel={isExternal ? "noopener noreferrer sponsored" : undefined}
                                className="group relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-all"
                            >
                                <div className="aspect-[16/7] w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                    <img
                                        src={banner.imageUrl}
                                        alt={banner.title || "Featured partner campaign banner"}
                                        loading="lazy"
                                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                                    />
                                </div>
                                {banner.title && (
                                    <div className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                        <span className="truncate">{banner.title}</span>
                                        <ExternalLink className="w-3.5 h-3.5 shrink-0 text-slate-400 group-hover:text-brand-indigo" />
                                    </div>
                                )}
                            </a>
                        );
                    })}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {CURATED_BRAND_BANNERS.map((item) => {
                        const source = `home-banner-${item.slug}`;
                        const outHref = buildTrackedBannerHref(item.rawUrl, source, item.storeId);
                        return (
                            <div
                                key={item.slug}
                                className={`rounded-2xl bg-gradient-to-br ${item.accentClass} text-white p-5 shadow-sm border border-white/10 flex flex-col justify-between gap-4`}
                            >
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
                                                <img
                                                    src={item.logo}
                                                    alt={item.brand}
                                                    loading="lazy"
                                                    className="w-full h-full object-contain"
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="font-extrabold text-sm text-white truncate">
                                                    {item.brand}
                                                </div>
                                                <div className="text-[11px] text-white/80 truncate">
                                                    {item.category}
                                                </div>
                                            </div>
                                        </div>
                                        {item.code && (
                                            <span
                                                className={`text-[11px] font-mono font-bold px-2 py-1 rounded-md border shrink-0 ${item.badgeClass}`}
                                            >
                                                {item.code}
                                            </span>
                                        )}
                                    </div>

                                    <div>
                                        <h3 className="text-base sm:text-lg font-extrabold leading-snug text-white">
                                            {item.headline}
                                        </h3>
                                        <p className="text-xs text-white/85 mt-1 leading-relaxed">
                                            {item.subtext}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/15">
                                    <a
                                        href={outHref}
                                        target="_blank"
                                        rel="noopener noreferrer sponsored"
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-bold text-xs transition-colors shadow-sm"
                                    >
                                        <span>{item.ctaLabel}</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                    <Link
                                        href={`/stores/${item.slug}`}
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-white/90 hover:text-white transition-colors"
                                    >
                                        <span>All offers</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
