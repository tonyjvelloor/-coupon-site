"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useShoppingProfile } from "@/components/providers/UserProvider";
import confetti from "canvas-confetti";
import { ArrowRight, Check, CheckCircle2, Copy, ExternalLink, Heart, ShieldCheck, Tag, TrendingUp } from "lucide-react";
import { useCouponModal } from "@/components/providers/CouponModalProvider";
import { cleanCouponCode, formatDiscountBadge } from "@/lib/coupon-ranking";
import { openInstantAffiliateLink } from "@/lib/outbound";

export interface DirectQuickLink {
    label: string;
    url: string;
    source: string;
    couponId?: string | null;
    isInternal?: boolean;
}

export interface StoreHeroProps {
    store: any;
    activeCoupons: any[];
    bestDeal: any;
    lastOfferAddedText?: string | null;
    directHotelsCta?: {
        url: string;
        couponId?: string | null;
        label: string;
        source?: string;
    } | null;
    directQuickLinks?: DirectQuickLink[];
}

export function StoreHero({
    store,
    activeCoupons,
    bestDeal,
    lastOfferAddedText,
    directHotelsCta,
    directQuickLinks = [],
}: StoreHeroProps) {
    const [copied, setCopied] = useState(false);
    const { openCouponModal } = useCouponModal();
    const { isStoreSaved, saveStore, removeStore, addRecentStore } = useShoppingProfile();
    const isSaved = store?.slug ? isStoreSaved(store.slug) : false;

    const bestCode = cleanCouponCode(bestDeal?.code);
    const bestFormattedSavings = bestDeal
        ? formatDiscountBadge(bestDeal.discountValue, bestDeal.discountType, bestDeal.title)
        : "Verified Deals";

    useEffect(() => {
        if (store) {
            addRecentStore({ slug: store.slug, name: store.name, logo: store.logo });
        }
    }, [store?.slug]);

    const handleActivateBestOffer = (e: React.MouseEvent) => {
        if (!bestDeal) return;
        const clickSource = bestCode ? "store-hero-copy" : "store-hero-deal";

        if (bestCode) {
            navigator.clipboard?.writeText(bestCode).catch(() => {});
            setCopied(true);
            try {
                const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                const x = (rect.left + rect.width / 2) / window.innerWidth;
                const y = (rect.top + rect.height / 2) / window.innerHeight;
                confetti({
                    particleCount: 36,
                    spread: 48,
                    origin: { x, y },
                    colors: ["#4f46e5", "#10b981"],
                    disableForReducedMotion: true,
                    zIndex: 100,
                });
            } catch {}
            setTimeout(() => setCopied(false), 2500);
        }

        openCouponModal({
            id: bestDeal.id,
            title: bestDeal.title,
            code: bestCode || undefined,
            description: bestDeal.description || undefined,
            affiliateUrl: bestDeal.affiliateUrl,
            storeId: store.id,
            storeName: store.name,
            storeLogo: store.logo || undefined,
            source: clickSource,
        });

        openInstantAffiliateLink({
            rawUrl: bestDeal.affiliateUrl,
            storeId: store.id,
            couponId: bestDeal.id,
            source: clickSource,
        });
    };

    return (
        <section className="w-full bg-white dark:bg-slate-950 border-b border-slate-200/90 dark:border-slate-800">
            <div className="max-w-max-width mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                    {/* Store Brand Badge & Info */}
                    <div className="flex items-start gap-5 flex-1 min-w-0">
                        <div className="relative shrink-0">
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border border-slate-200/90 dark:border-slate-700 bg-white flex items-center justify-center p-2.5 shadow-sm overflow-hidden relative">
                                {store.logo ? (
                                    <Image
                                        unoptimized
                                        src={store.logo}
                                        alt={`${store.name} store logo`}
                                        fill
                                        className="object-contain p-2.5"
                                    />
                                ) : (
                                    <span className="text-3xl tracking-widest text-slate-400 font-black leading-none select-none uppercase">
                                        {store.name.charAt(0)}
                                    </span>
                                )}
                            </div>
                            <div
                                className="absolute -bottom-1.5 -right-1.5 bg-emerald-600 text-white w-6 h-6 rounded-full flex items-center justify-center shadow-sm border-2 border-white dark:border-slate-950"
                                title="Verified Merchant"
                            >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                            </div>
                        </div>

                        {/* Store Title & Metrics */}
                        <div className="flex flex-col min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                                <span className="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 text-[11px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-md inline-flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3" /> Verified Merchant
                                </span>
                                <span className="bg-indigo-50 dark:bg-indigo-950/60 text-brand-indigo dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/60 text-[11px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-md inline-flex items-center gap-1">
                                    <Tag className="w-3 h-3" /> Checked Daily
                                </span>
                            </div>

                            <h1 className="text-balance text-2xl sm:text-3xl lg:text-4xl text-slate-950 dark:text-white font-extrabold tracking-tight leading-tight">
                                {store.name} Coupons &amp; Promo Codes
                            </h1>

                            <p className="ai-store-summary text-pretty text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl line-clamp-2">
                                {store.description ||
                                    `Browse verified ${store.name} promo codes, seasonal deals, and bank card offers at checkout.`}
                            </p>

                            <div className="flex flex-wrap items-center gap-y-2 gap-x-4 mt-4 text-xs sm:text-sm">
                                <div className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 px-3 py-1 rounded-full text-emerald-800 dark:text-emerald-300 font-semibold tabular-nums">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                    <span>{activeCoupons.length} Active Offers</span>
                                </div>

                                {lastOfferAddedText && <div className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    <span>
                                        Latest offer added{" "}
                                        <strong className="text-slate-900 dark:text-slate-200">
                                            {lastOfferAddedText}
                                        </strong>
                                    </span>
                                </div>}

                                <div className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                                    <TrendingUp className="w-4 h-4 text-brand-indigo dark:text-indigo-400 shrink-0" />
                                    <span>
                                        {store.cashbackRate ? `${store.cashbackRate} Partner Rewards` : "No Login Required"}
                                    </span>
                                </div>
                            </div>

                            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
                                Affiliate Disclosure: CouponHub may earn an affiliate commission on qualifying purchases made through partner links, at no extra cost to you.{" "}
                                <Link href="/disclosure" className="underline hover:text-brand-indigo dark:hover:text-indigo-300 font-medium">
                                    Disclosure
                                </Link>
                            </p>

                            {directQuickLinks.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                                        Trip Actions:
                                    </span>
                                    {directQuickLinks.map((ql) =>
                                        ql.isInternal ? (
                                            <Link
                                                key={ql.source}
                                                href={ql.url}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/70 text-brand-indigo dark:text-indigo-300 text-xs font-semibold transition-colors"
                                            >
                                                <span>{ql.label}</span>
                                                <ArrowRight className="w-3 h-3 opacity-80" />
                                            </Link>
                                        ) : (
                                            <a
                                                key={ql.source}
                                                href={`/out?url=${encodeURIComponent(ql.url)}&storeId=${encodeURIComponent(store.id)}${ql.couponId ? `&couponId=${encodeURIComponent(ql.couponId)}` : ""}&source=${encodeURIComponent(ql.source)}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    openInstantAffiliateLink({
                                                        rawUrl: ql.url,
                                                        storeId: store.id,
                                                        couponId: ql.couponId || undefined,
                                                        source: ql.source,
                                                    });
                                                }}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-indigo-950/60 text-slate-700 hover:text-brand-indigo dark:text-slate-300 dark:hover:text-indigo-300 text-xs font-semibold transition-colors"
                                            >
                                                <span>{ql.label}</span>
                                                <ExternalLink className="w-3 h-3 opacity-70" />
                                            </a>
                                        )
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Featured Best Offer Box & Save Store */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
                        <div className="w-full lg:w-80 bg-slate-900 dark:bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 dark:border-slate-700 shadow-md flex flex-col justify-between">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                                    Top Verified Offer
                                </span>
                                <Tag className="w-4 h-4 text-slate-400 shrink-0" />
                            </div>
                            <div className="my-3">
                                <div className="tabular-nums text-xl font-extrabold leading-tight line-clamp-1 text-white">
                                    {bestFormattedSavings}
                                </div>
                                <p className="text-xs text-slate-300 line-clamp-2 mt-1 leading-relaxed">
                                    {bestDeal?.title || `Unlock verified savings on your ${store.name} order.`}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={handleActivateBestOffer}
                                disabled={!bestDeal}
                                className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors duration-200"
                            >
                                {copied ? (
                                    <>
                                        <Check className="w-4 h-4" />
                                        <span>Code Copied!</span>
                                    </>
                                ) : bestCode ? (
                                    <>
                                        <Copy className="w-4 h-4" />
                                        <span className="truncate">Copy Code: {bestCode}</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Activate Deal</span>
                                        <ExternalLink className="w-4 h-4" />
                                    </>
                                )}
                            </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 w-full justify-between sm:justify-end">
                            {directHotelsCta && (
                                <a
                                    href={`/out?url=${encodeURIComponent(directHotelsCta.url)}&storeId=${encodeURIComponent(store.id)}${directHotelsCta.couponId ? `&couponId=${encodeURIComponent(directHotelsCta.couponId)}` : ""}&source=${encodeURIComponent(directHotelsCta.source || "store-hotel-dates")}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        openInstantAffiliateLink({
                                            rawUrl: directHotelsCta.url,
                                            storeId: store.id,
                                            couponId: directHotelsCta.couponId || undefined,
                                            source: directHotelsCta.source || "store-hotel-dates",
                                        });
                                    }}
                                    className="text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/70 text-brand-indigo dark:text-indigo-200 inline-flex items-center gap-1.5 transition-colors duration-200"
                                >
                                    <span>{directHotelsCta.label}</span>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                            )}
                            <button
                                type="button"
                                onClick={() => (isSaved ? removeStore(store.slug) : saveStore(store.slug))}
                                className={`text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl border inline-flex items-center gap-1.5 transition-colors duration-200 ${
                                    isSaved
                                        ? "bg-indigo-50 dark:bg-indigo-950/60 border-brand-indigo text-brand-indigo dark:text-indigo-300"
                                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600"
                                }`}
                            >
                                <Heart className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
                                <span>{isSaved ? "Saved Store" : "Save Store"}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
