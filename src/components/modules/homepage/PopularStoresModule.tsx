import { prisma } from "@/lib/db";
import { MerchantCard } from "@/components/ui/MerchantCard";
import { FALLBACK_STORES } from "@/lib/fallback-catalog";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const FALLBACK_POPULAR_STORES = FALLBACK_STORES.slice(0, 6).map((s) => ({
    id: s.id,
    name: s.name,
    slug: s.slug,
    logo: s.logo,
    offerCount: s.offerCount,
    verified: true,
    bestSavings: s.cashbackRate ? `${s.cashbackRate} Cashback` : "Verified Deals",
}));

export async function PopularStoresModule() {
    let popularStores: any[] = [];
    try {
        popularStores = await prisma.store.findMany({
            where: { isActive: true, activeOfferCount: { gt: 0 } },
            take: 6,
            orderBy: [{ isFeatured: "desc" }, { activeOfferCount: "desc" }, { clicks: "desc" }],
        });
    } catch (err) {
        console.error("[PopularStoresModule] DB query failed, using fallback stores:", err);
    }

    const storesToDisplay = popularStores.length
        ? popularStores.map((store) => ({
              id: store.id,
              name: store.name,
              slug: store.slug,
              logo: store.logo,
              offerCount: store.activeOfferCount || 1,
              verified: true,
              bestSavings: store.cashbackRate ? `${store.cashbackRate} Cashback` : "Verified Deals",
          }))
        : FALLBACK_POPULAR_STORES;

    return (
        <section className="bg-white dark:bg-slate-950 border-y border-slate-200/70 dark:border-slate-800/80 py-14 transition-colors duration-200">
            <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                    <div>
                        <h2 className="text-balance text-2xl md:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                            Top Verified Stores
                        </h2>
                        <p className="text-pretty text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5">
                            Browse active promo codes, partner cashback rates, and bank stacking offers across popular merchants.
                        </p>
                    </div>
                    <Link
                        href="/stores"
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-indigo dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors duration-200 shrink-0"
                    >
                        <span>View All Stores</span>
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {storesToDisplay.map((store) => (
                        <MerchantCard
                            key={store.id}
                            store={{
                                id: store.id,
                                name: store.name,
                                slug: store.slug,
                                logo: store.logo,
                                offerCount: store.offerCount,
                                verified: true,
                                bestSavings: store.bestSavings || "Verified Deals",
                            }}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
