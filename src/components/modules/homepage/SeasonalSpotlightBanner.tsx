"use client";

import Link from "next/link";
import { ArrowRight, Calculator, CalendarDays, CreditCard, Plane, Tag } from "lucide-react";

export function SeasonalSpotlightBanner() {
    return (
        <div className="rounded-3xl bg-slate-900 dark:bg-slate-900 p-6 md:p-8 text-white border border-slate-800 shadow-lg">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 border border-emerald-500/30">
                        <CalendarDays className="w-3.5 h-3.5 text-emerald-400" />
                        <span>New Year 2027 Live Sale Tracker · Verified Dec 27, 2026</span>
                    </div>

                    <h2 className="text-balance text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                        New Year 2027 Travel, Tech, Fashion &amp; Upskill Coupon Drops
                    </h2>

                    <p className="text-pretty text-slate-300 text-sm sm:text-base leading-relaxed">
                        Save before Dec 31–Jan 1 deadlines across <strong className="text-white">Trip.com</strong> (hotels &amp; <code className="text-emerald-300">TRIPCAR8</code>),{" "}
                        <strong className="text-white">Klook</strong> (<code className="text-emerald-300">YESTOKLOOK26</code> &amp; <code className="text-emerald-300">HOTHOTEL26</code>),{" "}
                        <strong className="text-white">MakeMyTrip</strong> (<code className="text-emerald-300">MMTAXISINTFEST</code>),{" "}
                        <strong className="text-white">Pepperfry</strong>, and <strong className="text-white">Coursera</strong>.
                    </p>

                    <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold">
                        <Link
                            href="/events/new-year-sale-2027"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 px-3 py-1.5 text-emerald-200 border border-emerald-500/40 transition-colors duration-200"
                        >
                            <Tag className="w-3.5 h-3.5 text-emerald-300" />
                            New Year 2027 Live Offers
                        </Link>
                        <Link
                            href="/stores/tripcom"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-slate-100 border border-slate-700 transition-colors duration-200"
                        >
                            <Plane className="w-3.5 h-3.5 text-sky-400" />
                            Trip.com Direct Codes
                        </Link>
                        <Link
                            href="/offers/new-year-2027-offers"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-slate-100 border border-slate-700 transition-colors duration-200"
                        >
                            <CalendarDays className="w-3.5 h-3.5 text-emerald-400" />
                            All New Year Coupons
                        </Link>
                        <Link
                            href="/tools/card-vs-cashback-calculator"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-slate-100 border border-slate-700 transition-colors duration-200"
                        >
                            <Calculator className="w-3.5 h-3.5 text-amber-400" />
                            4.13% Forex &amp; EMI Calculator
                        </Link>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                    <Link
                        href="/blog/new-year-2027-sale-coupon-codes-india-global-deals"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 transition-colors duration-200 hover:bg-slate-100"
                    >
                        <span>New Year 2027 Guide</span>
                        <ArrowRight className="w-4 h-4 text-brand-indigo" />
                    </Link>

                    <Link
                        href="/cards"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 px-5 py-3 text-sm font-semibold text-white border border-slate-700 transition-colors duration-200 hover:bg-slate-700"
                    >
                        <CreditCard className="w-4 h-4 text-emerald-400" />
                        <span>Compare Zero-FX &amp; 5% Cards</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
