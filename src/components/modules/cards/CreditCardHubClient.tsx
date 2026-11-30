"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Sparkles,
  Calculator,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import {
  CardCategoryTag,
  IndianShoppingCard,
  getCardApplyOutUrl,
} from "@/lib/credit-cards-data";

interface CreditCardHubClientProps {
  cards: IndianShoppingCard[];
}

const FILTER_OPTIONS: Array<{ id: "all" | CardCategoryTag; label: string }> = [
  { id: "all", label: "All Top Cards" },
  { id: "all-rounder", label: "5% All-Rounders" },
  { id: "amazon-flipkart", label: "Amazon & Flipkart" },
  { id: "sale-discounts", label: "10% Sale Eligible" },
  { id: "food-grocery", label: "Food & Swiggy" },
  { id: "lifetime-free", label: "Lifetime Free" },
];

function computeAnnualNetSavings(card: IndianShoppingCard, monthlySpend: number): number {
  const monthlyRaw = monthlySpend * card.rewardRateOnline;
  const monthlyCapped = card.monthlyCapInr ? Math.min(monthlyRaw, card.monthlyCapInr) : monthlyRaw;
  const annualCashback = Math.round(monthlyCapped * 12);
  const annualSpend = monthlySpend * 12;
  // Estimate fee waiver: if spend >= 2L (or 1L for 1L-waiver cards), fee is likely waived
  const feeWaived =
    card.annualFee === 0 ||
    (card.feeWaiver.includes("₹50,000") && annualSpend >= 50000) ||
    (card.feeWaiver.includes("₹1,00,000") && annualSpend >= 100000) ||
    (card.feeWaiver.includes("₹2,00,000") && annualSpend >= 200000) ||
    (card.feeWaiver.includes("₹3,50,000") && annualSpend >= 350000);
  const netFee = feeWaived ? 0 : Math.round(card.annualFee * 1.18); // include 18% GST
  return Math.max(0, annualCashback - netFee);
}

export function CreditCardHubClient({ cards }: CreditCardHubClientProps) {
  const [filter, setFilter] = useState<"all" | CardCategoryTag>("all");
  const [monthlySpend, setMonthlySpend] = useState<number>(20000);

  const rankedCards = useMemo(() => {
    return cards
      .filter((c) => filter === "all" || c.categoryTags.includes(filter))
      .map((c) => ({
        ...c,
        estAnnualNet: computeAnnualNetSavings(c, monthlySpend),
      }))
      .sort((a, b) => b.estAnnualNet - a.estAnnualNet);
  }, [cards, filter, monthlySpend]);

  return (
    <div className="space-y-8">
      {/* Interactive Savings Estimator & Filter Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 shadow-sm space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Interactive Annual Savings Estimator
            </span>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              How much do you spend online per month?
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Slide your monthly online spend to sort cards by estimated net annual savings (after monthly cashback caps &amp; annual fee + 18% GST).
            </p>
          </div>

          <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase text-slate-500">Monthly Online Spend</span>
              <span className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
                ₹{monthlySpend.toLocaleString("en-IN")}/mo
              </span>
            </div>
            <input
              type="range"
              min={5000}
              max={100000}
              step={2500}
              value={monthlySpend}
              onChange={(e) => setMonthlySpend(Number(e.target.value))}
              aria-label="Monthly online shopping spend in rupees"
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1">
              <span>₹5k</span>
              <span>₹25k</span>
              <span>₹50k</span>
              <span>₹1L</span>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  filter === opt.id
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Link
            href="/tools/card-vs-cashback-calculator"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline"
          >
            <Calculator className="w-4 h-4" />
            Compare 10% Instant vs 5% Cashback Math
          </Link>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {rankedCards.map((card, idx) => {
          const applyOutUrl = getCardApplyOutUrl(card, `cards-hub-${card.id}`);
          return (
            <article
              key={card.id}
              className={`bg-white dark:bg-slate-900 rounded-2xl border overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
                idx === 0
                  ? "border-indigo-400 ring-2 ring-indigo-500/15"
                  : "border-slate-200 dark:border-slate-800"
              }`}
            >
              <div>
                {/* Visual Card Header */}
                <div
                  className="p-6 text-white relative"
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${card.accentFrom}, ${card.accentTo})`,
                  }}
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-white/15 backdrop-blur-sm px-2.5 py-1 rounded-full">
                      <Sparkles className="w-3 h-3 text-amber-300" />
                      {card.badge}
                    </span>
                    <div className="text-right">
                      <div className="text-[10px] uppercase tracking-wider text-white/75 font-bold">
                        Est. Net Value / Yr
                      </div>
                      <div className="text-2xl font-extrabold text-emerald-300">
                        ₹{card.estAnnualNet.toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <CreditCard className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold leading-tight">{card.name}</h3>
                      <p className="text-xs text-white/80 mt-0.5">{card.issuer} · {card.headlineReward}</p>
                    </div>
                  </div>
                </div>

                {/* Card Details */}
                <div className="p-6 space-y-5">
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {card.tagline}
                  </p>

                  {/* Fee & Waiver Strip */}
                  <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3.5 border border-slate-100 dark:border-slate-800 text-xs">
                    <div>
                      <span className="text-slate-400 font-semibold block">Annual Fee</span>
                      <span className="font-bold text-slate-900 dark:text-white">{card.feeLabel}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold block">Fee Waiver</span>
                      <span className="font-bold text-slate-900 dark:text-white">{card.feeWaiver}</span>
                    </div>
                  </div>

                  {/* Pros & Watchouts */}
                  <div className="space-y-2.5">
                    {card.pros.map((pro, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{pro}</span>
                      </div>
                    ))}
                    {card.watchouts.map((w, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>

                  {/* Best Paired Stores */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] font-bold uppercase text-slate-400 mr-1">Best On:</span>
                    {card.bestForStores.map((st) => (
                      <Link
                        key={st.slug}
                        href={`/stores/${st.slug}`}
                        className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                      >
                        {st.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-3">
                <a
                  href={applyOutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-colors shadow-sm"
                >
                  Check Eligibility &amp; Apply
                  <ExternalLink className="w-4 h-4" />
                </a>
                <Link
                  href={`/banks/${card.bankSlug}`}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-300 hover:text-indigo-600 transition-colors"
                >
                  Live {card.issuer} Deals <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* Transparency & Disclosure Note */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3 text-xs text-slate-500">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Editorial &amp; Affiliate Disclosure:</strong> Card approval, credit limits, and final fee waivers are solely determined by the issuing bank under RBI guidelines. CouponHub may earn a referral commission when you apply via our links at no extra cost to you. Estimates assume qualifying non-excluded online categories.
        </p>
      </div>
    </div>
  );
}
