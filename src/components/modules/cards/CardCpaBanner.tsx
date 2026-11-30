import React from "react";
import Link from "next/link";
import { CreditCard, ExternalLink, Sparkles, ArrowRight } from "lucide-react";
import {
  INDIAN_SHOPPING_CARDS,
  getCardApplyOutUrl,
  getCardsByBankSlug,
} from "@/lib/credit-cards-data";

interface CardCpaBannerProps {
  bankSlug?: string;
  heading?: string;
  subtitle?: string;
  source: string;
  limit?: number;
}

export function CardCpaBanner({
  bankSlug,
  heading,
  subtitle,
  source,
  limit = 2,
}: CardCpaBannerProps) {
  const matched = bankSlug ? getCardsByBankSlug(bankSlug) : [];
  const cards = (matched.length > 0 ? matched : INDIAN_SHOPPING_CARDS).slice(0, limit);

  if (cards.length === 0) return null;

  return (
    <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 md:p-8 shadow-md border border-indigo-900/60">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Don&apos;t Have an Eligible Card Yet?
          </span>
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight">
            {heading || "Top Shopping Credit Cards for Instant Discounts & 5% Cashback"}
          </h2>
          <p className="text-sm text-indigo-200 mt-1 max-w-2xl">
            {subtitle ||
              "Unlock 5% everyday online cashback or 10% instant festive sale discounts across Amazon, Flipkart, Myntra, and Swiggy."}
          </p>
        </div>
        <Link
          href="/cards"
          className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-white bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-xl transition-colors"
        >
          Compare All {INDIAN_SHOPPING_CARDS.length} Cards <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards.map((card) => (
          <div
            key={card.id}
            className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <CreditCard className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-[11px] font-bold uppercase tracking-wide text-indigo-200">
                  {card.badge} · {card.feeLabel}
                </span>
              </div>
              <h3 className="font-bold text-base text-white">{card.name}</h3>
              <p className="text-xs text-indigo-100/80 mt-1 line-clamp-2">
                {card.headlineReward} — {card.feeWaiver}.
              </p>
            </div>
            <a
              href={getCardApplyOutUrl(card, `${source}-${card.id}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition-colors shadow-sm"
            >
              Apply Now <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ))}
      </div>

      <p className="text-[11px] text-indigo-200/70 mt-4">
        Affiliate disclosure: Approval &amp; terms depend on bank eligibility criteria. CouponHub may earn a referral fee when you apply through partner links.
      </p>
    </section>
  );
}
