import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, Tag } from "lucide-react";

export interface MerchantCardProps {
    store: {
        id: string;
        name: string;
        slug: string;
        logo: string | null;
        cashbackRate?: string | null;
        offerCount: number;
        verified?: boolean;
        lastVerified?: string;
        bestSavings?: string;
    };
    className?: string;
    priority?: boolean;
}

export function MerchantCard({ store, className = "", priority = false }: MerchantCardProps) {
    const savingsHeadline = store.bestSavings || (store.cashbackRate ? `${store.cashbackRate} Rewards` : "Verified Deals");

    return (
        <Link
            href={`/stores/${store.slug}`}
            className={`store-card group bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-brand-indigo/40 dark:hover:border-indigo-500/40 transition-all duration-200 flex flex-col justify-between relative h-full ${className}`}
        >
            <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-13 h-13 w-[52px] h-[52px] rounded-xl border border-slate-200/80 dark:border-slate-700 flex items-center justify-center p-2 shrink-0 relative overflow-hidden bg-white">
                        {store.logo && store.logo.trim() !== "" ? (
                            <Image
                                unoptimized
                                src={store.logo}
                                alt={store.name}
                                fill
                                className="object-contain p-1.5"
                                loading={priority ? undefined : "lazy"}
                                priority={priority}
                            />
                        ) : (
                            <span className="text-lg font-bold text-slate-500 uppercase font-mono">
                                {store.name.charAt(0)}
                            </span>
                        )}
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                            <h3 className="text-base text-slate-950 dark:text-white font-bold group-hover:text-brand-indigo dark:group-hover:text-indigo-400 transition-colors duration-200 truncate">
                                {store.name}
                            </h3>
                            <CheckCircle2
                                className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                                aria-label="Verified merchant"
                            />
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                            Verified partner store
                        </span>
                    </div>
                </div>

                <span className="tabular-nums inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-brand-indigo dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/60 font-semibold shrink-0">
                    <Tag className="w-3 h-3" />
                    {store.offerCount} Active
                </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-xl p-3.5 mb-4">
                <div className="flex items-baseline justify-between gap-2">
                    <span className="tabular-nums text-emerald-700 dark:text-emerald-400 font-extrabold text-lg truncate">
                        {savingsHeadline}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 shrink-0">
                        Live Offers
                    </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1 mt-1">
                    Verified codes &amp; bank card deals checked daily
                </p>
            </div>

            <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {store.lastVerified ? `Checked ${store.lastVerified}` : "No login required"}
                </span>
                <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 group-hover:bg-brand-indigo group-hover:text-white text-slate-800 dark:text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors duration-200">
                    <span>View Offers</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                </span>
            </div>
        </Link>
    );
}
