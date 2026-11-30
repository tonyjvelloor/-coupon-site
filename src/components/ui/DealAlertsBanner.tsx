import React from "react";
import Link from "next/link";
import { BellRing, CreditCard, Send, MessageCircle, ArrowRight, Sparkles } from "lucide-react";

export function DealAlertsBanner() {
  const telegramUrl = process.env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL?.trim() || "";
  const whatsappUrl = process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL?.trim() || "";
  const hasSocialChannels = Boolean(telegramUrl || whatsappUrl);

  return (
    <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop mt-16">
      <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 rounded-3xl p-6 sm:p-8 md:p-10 text-white shadow-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full mb-3">
            <BellRing className="w-3.5 h-3.5 text-amber-300" />
            Instant Price Drops &amp; Verified Codes
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {hasSocialChannels
              ? "Join Daily Verified Deal & Loot Alerts"
              : "Never Overpay on Amazon, Flipkart, Myntra & Flights"}
          </h2>
          <p className="text-indigo-100 text-sm sm:text-base mt-2 leading-relaxed">
            {hasSocialChannels
              ? "Get instant alerts when limited-time promo codes, bank card flash sales, and high-value price drops go live — zero spam."
              : "Check your credit cards against live 10% instant bank discounts or compare India's best 5% cashback cards before checking out."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0 w-full lg:w-auto">
          {telegramUrl && (
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 lg:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-indigo-900 font-bold text-sm hover:bg-indigo-50 transition-colors shadow-sm"
            >
              <Send className="w-4 h-4 text-sky-600" />
              Join Telegram
            </a>
          )}
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 lg:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Alerts
            </a>
          )}
          {!hasSocialChannels && (
            <>
              <Link
                href="/cards"
                className="flex-1 lg:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-indigo-900 font-bold text-sm hover:bg-indigo-50 transition-colors shadow-sm"
              >
                <CreditCard className="w-4 h-4 text-indigo-600" />
                Best 5% Cashback Cards
              </Link>
              <Link
                href="/tools/card-finder"
                className="flex-1 lg:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm transition-colors border border-white/20"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                Match My Cards <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
