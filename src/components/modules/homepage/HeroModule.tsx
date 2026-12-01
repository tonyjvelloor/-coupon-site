"use client";

import React from "react";
import Link from "next/link";
import { SearchBox } from "@/components/ui/SearchBox";
import { ArrowRight, CreditCard, ShieldCheck, SlidersHorizontal, TicketPercent } from "lucide-react";

const TRENDING_STORES = [
  { label: "Amazon", slug: "amazon" },
  { label: "Flipkart", slug: "flipkart" },
  { label: "Myntra", slug: "myntra" },
  { label: "AJIO", slug: "ajio" },
  { label: "Nykaa Beauty", slug: "nykaa-beauty" },
  { label: "Klook", slug: "klook" },
  { label: "Hostinger", slug: "hostinger" },
];

export function HeroModule({
  copyVariant = "control",
  layoutVariant = "control",
  topDeals = [],
}: {
  copyVariant?: string;
  layoutVariant?: string;
  topDeals?: any[];
}) {
  const isVariantB = copyVariant === "variant_b";
  const showDeals = layoutVariant === "deals_in_hero" && topDeals.length > 0;

  return (
    <div className="relative w-full bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80">
      <section className="relative max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop pt-10 sm:pt-14 pb-16 sm:pb-20 text-center">
        {/* Live Freshness Status Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 mb-6">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold tracking-wide">
            Verified Daily &middot; Zero Expired Codes
          </span>
        </div>

        {/* Main Editorial Headline */}
        <h1 className="text-balance text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 dark:text-white max-w-3xl mx-auto mb-4 tracking-tight leading-[1.08]">
          {isVariantB ? "Find working coupons " : "Never pay full price "}
          <span className="text-brand-indigo dark:text-indigo-400">
            {isVariantB ? "in seconds." : "online again."}
          </span>
        </h1>

        <p className="text-pretty text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-8 leading-relaxed">
          {isVariantB
            ? "Skip dead codes. Search any Indian store, category, or bank card to unlock verified promo codes and stacking guides."
            : "Search 340+ Indian and global stores for verified coupon codes, instant bank card offers, and real post-GST savings calculators."}
        </p>

        {/* Primary Search Container */}
        <div className="max-w-2xl mx-auto mb-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-900/5 p-1.5 transition-colors duration-200 focus-within:border-brand-indigo focus-within:ring-2 focus-within:ring-brand-indigo/15">
            <SearchBox
              placeholder="Search Amazon, Myntra, AJIO, Klook, Hostinger, or a bank..."
              className="w-full"
            />
          </div>
        </div>

        {/* High-Intent Quick Action Shortcuts */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-7">
          <Link
            href="/best-offers"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs sm:text-sm font-semibold hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors duration-200"
          >
            <TicketPercent className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
            <span>Top Promo Codes</span>
          </Link>
          <Link
            href="/tools/card-finder"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold hover:border-brand-indigo/50 hover:text-brand-indigo dark:hover:text-indigo-400 transition-colors duration-200"
          >
            <SlidersHorizontal className="w-4 h-4 text-brand-indigo dark:text-indigo-400" />
            <span>Match My Bank Cards</span>
          </Link>
          <Link
            href="/cards"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold hover:border-emerald-500/50 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors duration-200"
          >
            <CreditCard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Best 5% Cashback Cards</span>
          </Link>
        </div>

        {/* Layout Variant B: Deals in Hero */}
        {showDeals ? (
          <div className="mt-8 max-w-4xl mx-auto">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-4 uppercase tracking-wider">
              Top Deals Right Now
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
              {topDeals.map((deal) => (
                <Link
                  key={deal.id}
                  href={`/out?url=${encodeURIComponent(deal.affiliateUrl)}&couponId=${deal.id}&storeId=${deal.merchantIdentity.store.id}&source=hero_variant`}
                  target="_blank"
                  className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-indigo/40 transition-colors duration-200 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-md bg-white border border-slate-100 flex items-center justify-center overflow-hidden shrink-0">
                        {deal.merchantIdentity.store.logo ? (
                          <img
                            src={deal.merchantIdentity.store.logo}
                            alt={deal.merchantIdentity.store.name}
                            className="w-full h-full object-contain p-0.5"
                          />
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400">
                            {deal.merchantIdentity.store.name.charAt(0)}
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                        {deal.merchantIdentity.store.name}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-2 leading-snug group-hover:text-brand-indigo transition-colors">
                      {deal.title}
                    </h3>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                      {deal.code ? "CODE" : "DEAL"}
                    </span>
                    <span className="text-xs text-brand-indigo dark:text-indigo-400 font-semibold flex items-center gap-1">
                      Get Deal <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          /* Trending Store Pills */
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300 mr-1">
              Popular stores:
            </span>
            {TRENDING_STORES.map((store) => (
              <Link
                key={store.slug}
                href={`/stores/${store.slug}`}
                className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-medium hover:border-brand-indigo/40 hover:text-brand-indigo dark:hover:text-indigo-400 transition-colors duration-200"
              >
                {store.label}
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
