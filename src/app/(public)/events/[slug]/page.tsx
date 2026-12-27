import { prisma } from "@/lib/db";
import { getSaleEventBySlug, getAllSaleEvents } from "@/lib/events-data";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSiteUrl, cleanSeoTitle, truncateMetaDescription } from "@/lib/seo-utils";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { FALLBACK_COUPONS, getFallbackCouponsByStoreSlug } from "@/lib/fallback-catalog";

interface PageProps {
    params: Promise<{ slug: string }>;
}

export const revalidate = 21600; // 6h ISR to minimize Neon Free compute wakeups

export async function generateStaticParams() {
    try {
        const events = await getAllSaleEvents();
        return events.map((e) => ({ slug: e.slug }));
    } catch (error) {
        return [];
    }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const event = await getSaleEventBySlug(slug);

    if (!event) return { title: "Event Not Found" };

    const siteUrl = getSiteUrl();
    const ogTitle = cleanSeoTitle(event.seoTitle || `${event.title} Deals & Promo Codes`);
    const ogDescription = truncateMetaDescription(
        event.description || `Find verified deals, promo codes & bank card discounts for ${event.title}. Updated daily on CouponHub.`,
        155
    );
    const ogImage = `${siteUrl}/api/og?title=${encodeURIComponent(event.title)}&description=${encodeURIComponent(ogDescription.slice(0, 100))}&type=event`;

    return {
        title: ogTitle,
        description: ogDescription,
        alternates: {
            canonical: `${siteUrl}/events/${slug}`,
        },
        openGraph: {
            title: ogTitle,
            description: ogDescription,
            url: `${siteUrl}/events/${slug}`,
            siteName: "CouponHub",
            type: "website",
            images: [{ url: ogImage, width: 1200, height: 630, alt: ogTitle }],
        },
        twitter: {
            card: "summary_large_image",
            title: ogTitle,
            description: ogDescription,
            images: [ogImage],
        },
    };
}

export default async function EventPage({ params }: PageProps) {
    const { slug } = await params;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.couponhub.store";

    const event = await getSaleEventBySlug(slug);

    if (!event) {
        notFound();
    }

    const isPast = new Date(event.date) < new Date();
    
    let deals: any[] = [];
    try {
        if ((event as any).storeId) {
            deals = await prisma.coupon.findMany({
                where: { deletedAt: null, merchantIdentity: { canonicalStoreId: (event as any).storeId }, isVerified: true },
                orderBy: { createdAt: "desc" },
                take: 12,
                include: { merchantIdentity: { include: { store: true } } }
            });
        } else {
            deals = await prisma.coupon.findMany({
                where: { deletedAt: null, isFeatured: true, isVerified: true },
                orderBy: { createdAt: "desc" },
                take: 12,
                include: { merchantIdentity: { include: { store: true } } }
            });
        }
    } catch (err) {
        console.warn("[events/[slug]] Database deals lookup failed, using fallback deals");
        const fallbackList = event.store?.slug
            ? getFallbackCouponsByStoreSlug(event.store.slug)
            : FALLBACK_COUPONS.slice(0, 12);
        deals = fallbackList.map((c) => ({
            ...c,
            merchantIdentity: {
                store: {
                    id: `fb-${c.merchantSlug}`,
                    name: c.merchantName,
                    slug: c.merchantSlug,
                },
            },
        }));
    }

    return (
        <div className="bg-background min-h-screen pb-24">
            <div className="max-w-container-max mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <Breadcrumbs items={[
                    { name: "Events", href: "/events" },
                    { name: event.title }
                ]} />
            </div>

            {/* Header */}
            <section className="bg-slate-900 text-white py-16 mb-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 -z-10 w-[500px] h-[500px] bg-orange-500/20 rounded-full blur-[120px] translate-x-1/3 -translate-y-1/3"></div>
                
                <div className="max-w-container-max mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800 border border-slate-700 text-orange-400 font-semibold mb-6">
                        <Icon name={event.icon || "local_fire_department"} className="text-xl" />
                        {isPast ? 'Ended on' : 'Starts on'} {new Date(event.date).toLocaleDateString(undefined, {
                            weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
                        })}
                    </div>
                    
                    <h1 className="text-4xl md:text-6xl font-headline-lg font-bold mb-6 tracking-tight">
                        {event.title}
                    </h1>
                    
                    <p className="text-slate-300 text-lg md:text-xl max-w-3xl mx-auto mb-8">
                        {event.description || event.subtitle || `Discover the massive discounts and offers dropping for ${event.title}.`}
                    </p>

                    {event.store && (
                        <div className="flex items-center justify-center gap-2">
                            <span className="text-slate-400">Exclusive event by:</span>
                            <Link href={`/stores/${event.store.slug}`} className="text-white font-bold underline decoration-orange-500 underline-offset-4">
                                {event.store.name}
                            </Link>
                        </div>
                    )}
                </div>
            </section>

            <div className="max-w-container-max mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
                <section>
                    <div className="flex items-center gap-2 mb-6">
                        <Icon name="loyalty" className="text-2xl text-orange-600" />
                        <h2 className="text-2xl font-headline-md font-bold text-slate-900 dark:text-white">
                            {event.title} Deals
                        </h2>
                    </div>

                    {deals.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {deals.map((deal) => (
                                <Link key={deal.id} href={`/out?url=${encodeURIComponent(deal.affiliateUrl)}&source=event-page&couponId=${deal.id}&storeId=${deal.merchantIdentity?.store?.id || ''}`} target="_blank" className="bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 rounded-xl p-5 hover:shadow-lg hover:border-orange-300 transition-all flex flex-col h-full group">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="bg-orange-50 text-orange-700 text-xs font-bold px-2 py-1 rounded uppercase tracking-wide">
                                            {deal.discountValue || deal.type}
                                        </div>
                                    </div>
                                    <h3 className="font-bold text-slate-900 dark:text-white mb-2 line-clamp-2 group-hover:text-orange-600 transition-colors">
                                        {deal.title}
                                    </h3>
                                    <p className="text-sm text-surface-500 dark:text-surface-400 line-clamp-2 mb-4 flex-grow">
                                        {deal.description}
                                    </p>
                                    <div className="mt-auto pt-4 border-t border-surface-100 dark:border-surface-800 text-sm font-semibold text-center text-orange-600">
                                        {deal.code ? 'Show Coupon Code' : 'Get Deal'}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-surface-50 dark:bg-surface-900 rounded-2xl border border-dashed border-surface-300 dark:border-surface-700">
                            <Icon name="inventory_2" className="text-4xl text-surface-400 mb-4" />
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No deals revealed yet</h3>
                            <p className="text-surface-500 max-w-md mx-auto mb-6">
                                The deals for this event haven't been revealed or are currently being updated.
                            </p>
                        </div>
                    )}
                </section>
            </div>

            {/* Structured Data: Event and Breadcrumbs */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "Event",
                        name: event.title,
                        description: event.description || event.subtitle || `${event.title} deals and discounts in India.`,
                        startDate: event.date.toISOString(),
                        eventStatus: "https://schema.org/EventScheduled",
                        eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
                        location: {
                            "@type": "VirtualLocation",
                            url: `${siteUrl}/events/${event.slug}`,
                        },
                        organizer: event.store ? {
                            "@type": "Organization",
                            name: event.store.name,
                            url: `${siteUrl}/stores/${event.store.slug}`,
                        } : {
                            "@type": "Organization",
                            name: "CouponHub India",
                            url: siteUrl,
                        },
                        offers: deals.slice(0, 10).map((deal) => ({
                            "@type": "Offer",
                            name: deal.title,
                            description: deal.description || deal.title,
                            price: "0",
                            priceCurrency: "INR",
                            url: `${siteUrl}/events/${event.slug}`,
                        })),
                    }),
                }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "BreadcrumbList",
                        itemListElement: [
                            {
                                "@type": "ListItem",
                                position: 1,
                                name: "Home",
                                item: siteUrl,
                            },
                            {
                                "@type": "ListItem",
                                position: 2,
                                name: "Events",
                                item: `${siteUrl}/events`,
                            },
                            {
                                "@type": "ListItem",
                                position: 3,
                                name: event.title,
                                item: `${siteUrl}/events/${event.slug}`,
                            },
                        ],
                    }),
                }}
            />
        </div>
    );
}
