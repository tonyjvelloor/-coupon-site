"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bell, Check, CheckCircle2, Copy, ExternalLink, MapPin, Share2, ShieldAlert, TrainFront } from "lucide-react";
import {
    BANGKOK_BTS_HOTELS,
    BANGKOK_FOLLOW_ONS,
    DUBAI_FOLLOW_ONS,
    DUBAI_METRO_HOTELS,
    SINGAPORE_FOLLOW_ONS,
    SINGAPORE_MRT_HOTELS,
    ShortlistHotel,
    TRIPCOM_STORE_ID,
} from "@/lib/travel-shortlists";
import { openInstantAffiliateLink } from "@/lib/outbound";
import { TripcomBangkokBanner } from "@/components/affiliate/TripcomBangkokBanner";

export interface TravelShortlistConfig {
    headingId: string;
    badge: string;
    heading: string;
    cityLabel: string;
    hotels: ShortlistHotel[];
    followOnEyebrow: string;
    followOnHeading: string;
    followOns: typeof BANGKOK_FOLLOW_ONS;
    showBangkokBanner?: boolean;
}

const BANGKOK_CONFIG: TravelShortlistConfig = {
    headingId: "bangkok-bts-shortlist-heading",
    badge: "BTS Skytrain Decision Shortlist",
    heading: "Compare All 5 BTS-Connected Bangkok Hotels",
    cityLabel: "Bangkok",
    hotels: BANGKOK_BTS_HOTELS,
    followOnEyebrow: "Next Booking Step for Bangkok Arrivals",
    followOnHeading: "Locked your BTS hotel? Cover the airport ride or family tickets next",
    followOns: BANGKOK_FOLLOW_ONS,
    showBangkokBanner: true,
};

const DUBAI_CONFIG: TravelShortlistConfig = {
    headingId: "dubai-metro-shortlist-heading",
    badge: "Dubai Metro Decision Shortlist",
    heading: "Compare All 5 Metro-Connected Dubai Hotels",
    cityLabel: "Dubai",
    hotels: DUBAI_METRO_HOTELS,
    followOnEyebrow: "Next Booking Step for Dubai Arrivals",
    followOnHeading: "Locked your Metro hotel? Cover DXB airport pickup or attraction passes next",
    followOns: DUBAI_FOLLOW_ONS,
    showBangkokBanner: false,
};

const SINGAPORE_CONFIG: TravelShortlistConfig = {
    headingId: "singapore-mrt-shortlist-heading",
    badge: "Singapore MRT Decision Shortlist",
    heading: "Compare All 5 MRT-Connected Singapore Hotels",
    cityLabel: "Singapore",
    hotels: SINGAPORE_MRT_HOTELS,
    followOnEyebrow: "Next Booking Step for Singapore Arrivals",
    followOnHeading: "Locked your MRT hotel? Cover Changi pickup or Sentosa passes next",
    followOns: SINGAPORE_FOLLOW_ONS,
    showBangkokBanner: false,
};

export function TravelHotelShortlist({ config }: { config: TravelShortlistConfig }) {
    const [copied, setCopied] = useState(false);
    const [email, setEmail] = useState("");
    const [subStatus, setSubStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [subMessage, setSubMessage] = useState("");

    const whatsappChannelUrl = process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL;
    const telegramChannelUrl = process.env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL;

    const handleShareWhatsApp = () => {
        const shareUrl = typeof window !== "undefined" ? window.location.href : "https://www.couponhub.store/stores/tripcom";
        const text = `Check out this ${config.cityLabel} hotel shortlist near transit (with trade-offs & live Trip.com links): ${shareUrl}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    };

    const handleCopyShortlistLink = async () => {
        if (typeof window === "undefined") return;
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // ignore clipboard permission errors
        }
    };

    const handleSubscribe = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim()) return;
        setSubStatus("loading");
        setSubMessage("");
        try {
            const res = await fetch("/api/subscribe", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim() }),
            });
            const data = await res.json();
            if (res.ok) {
                setSubStatus("success");
                setSubMessage(data.message || "You're on the Friday Travel Deal Drop!");
                setEmail("");
            } else {
                setSubStatus("error");
                setSubMessage(data.error || "Could not subscribe right now. Please try again.");
            }
        } catch {
            setSubStatus("error");
            setSubMessage("Network error. Please try again.");
        }
    };

    return (
        <section aria-labelledby={config.headingId} className="my-8 space-y-6 not-prose">
            <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-gradient-to-br from-slate-50 to-indigo-50/40 dark:from-slate-900 dark:to-indigo-950/20 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-indigo dark:text-indigo-300">
                        <TrainFront className="w-4 h-4" /> {config.badge}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={handleShareWhatsApp}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-colors"
                        >
                            <Share2 className="w-3 h-3" />
                            <span>Share on WhatsApp</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleCopyShortlistLink}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-300 text-[11px] font-bold transition-colors"
                        >
                            {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                            <span>{copied ? "Copied!" : "Copy Link"}</span>
                        </button>
                    </div>
                </div>
                <h2 id={config.headingId} className="text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                    {config.heading}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Each button opens Trip.com Hotels so you can check live rates for your exact dates.{" "}
                    <Link href="/disclosure" className="underline hover:text-brand-indigo">
                        Affiliate Disclosure
                    </Link>
                </p>
            </div>

            <div className="space-y-4">
                {config.hotels.map((hotel, idx) => (
                    <article
                        key={hotel.id}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                        <div className="space-y-2 flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                    #{idx + 1} · {hotel.area}
                                </span>
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-indigo dark:text-indigo-300">
                                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                                    {hotel.btsStation}
                                </span>
                            </div>

                            <h3 className="text-lg font-bold text-slate-950 dark:text-white leading-snug">
                                {hotel.name}
                            </h3>
                            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                                Best for: {hotel.bestFor}
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1 text-xs sm:text-[13px] leading-relaxed">
                                <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50 p-3 text-slate-700 dark:text-slate-200">
                                    <span className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1 mb-1">
                                        <CheckCircle2 className="w-3.5 h-3.5" /> Clear reason to pick it
                                    </span>
                                    {hotel.whyPick}
                                </div>
                                <div className="rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/50 p-3 text-slate-700 dark:text-slate-200">
                                    <span className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1 mb-1">
                                        <ShieldAlert className="w-3.5 h-3.5" /> Honest trade-off
                                    </span>
                                    {hotel.tradeOff}
                                </div>
                            </div>
                        </div>

                        <div className="shrink-0 sm:w-52 flex flex-col gap-2">
                            <a
                                href={`/out?url=${encodeURIComponent(hotel.bookingUrl)}&storeId=${encodeURIComponent(TRIPCOM_STORE_ID)}&source=${encodeURIComponent(hotel.placementTag)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => {
                                    e.preventDefault();
                                    openInstantAffiliateLink({
                                        rawUrl: hotel.bookingUrl,
                                        storeId: TRIPCOM_STORE_ID,
                                        source: hotel.placementTag,
                                    });
                                }}
                                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition-colors shadow-sm"
                            >
                                <span>{hotel.ctaLabel}</span>
                                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                            </a>
                            <span className="text-[11px] text-center text-slate-500 dark:text-slate-400">
                                Opens Trip.com Hotels ({hotel.area})
                            </span>
                        </div>
                    </article>
                ))}
            </div>

            {/* Official Trip.com Dynamic Banner (DB22363273) — Bangkok only */}
            {config.showBangkokBanner && <TripcomBangkokBanner />}

            {/* Tied Follow-On Decision (#4) */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-white p-5 sm:p-6">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1">
                    {config.followOnEyebrow}
                </div>
                <h3 className="text-lg font-extrabold text-white mb-4">
                    {config.followOnHeading}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {config.followOns.map((item) => (
                        <div key={item.placementTag} className="rounded-xl bg-slate-800/90 border border-slate-700 p-4 flex flex-col justify-between gap-3">
                            <div>
                                <div className="font-bold text-sm text-white mb-1">{item.title}</div>
                                <p className="text-xs text-slate-300 leading-relaxed">{item.summary}</p>
                            </div>
                            <a
                                href={`/out?url=${encodeURIComponent(item.url)}&storeId=${encodeURIComponent(TRIPCOM_STORE_ID)}&source=${encodeURIComponent(item.placementTag)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => {
                                    e.preventDefault();
                                    openInstantAffiliateLink({
                                        rawUrl: item.url,
                                        storeId: TRIPCOM_STORE_ID,
                                        source: item.placementTag,
                                    });
                                }}
                                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-slate-950 hover:bg-slate-100 font-bold text-xs transition-colors w-full sm:w-auto"
                            >
                                <span>{item.ctaLabel}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </a>
                        </div>
                    ))}
                </div>
            </div>

            {/* Weekly Travel Deal Drop Capture */}
            <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/25 p-5 sm:p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1 max-w-xl">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-indigo dark:text-indigo-300">
                            <Bell className="w-3.5 h-3.5" /> Weekly Travel &amp; Zero-FX Deal Drop
                        </div>
                        <h3 className="text-base sm:text-lg font-extrabold text-slate-950 dark:text-white">
                            Get 3 verified Trip.com &amp; flight drops every Friday — zero spam
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                            Only current offers with real eligibility and expiry dates for {config.cityLabel} &amp; international trips.
                        </p>
                    </div>
                    <div className="w-full md:w-auto flex flex-col gap-2 min-w-[260px]">
                        <form onSubmit={handleSubscribe} className="flex gap-2">
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@email.com"
                                className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-indigo"
                            />
                            <button
                                type="submit"
                                disabled={subStatus === "loading"}
                                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm transition-colors disabled:opacity-60 shrink-0"
                            >
                                {subStatus === "loading" ? "Joining..." : "Join Free"}
                            </button>
                        </form>
                        {subMessage && (
                            <p className={`text-xs font-medium ${subStatus === "success" ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-300"}`}>
                                {subMessage}
                            </p>
                        )}
                        {(whatsappChannelUrl || telegramChannelUrl) && (
                            <div className="flex flex-wrap gap-2 pt-1">
                                {whatsappChannelUrl && (
                                    <a
                                        href={whatsappChannelUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                                    >
                                        Join WhatsApp Channel <ExternalLink className="w-3 h-3" />
                                    </a>
                                )}
                                {telegramChannelUrl && (
                                    <a
                                        href={telegramChannelUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
                                    >
                                        Join Telegram Alerts <ExternalLink className="w-3 h-3" />
                                    </a>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}

export function BangkokHotelShortlist() {
    return <TravelHotelShortlist config={BANGKOK_CONFIG} />;
}

export function DubaiHotelShortlist() {
    return <TravelHotelShortlist config={DUBAI_CONFIG} />;
}

export function SingaporeHotelShortlist() {
    return <TravelHotelShortlist config={SINGAPORE_CONFIG} />;
}
