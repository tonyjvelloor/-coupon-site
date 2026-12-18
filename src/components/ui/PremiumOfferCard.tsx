"use client";

import { useState } from "react";
import { SafeImage } from "./SafeImage";
import { Copy, Check, ExternalLink, ShieldCheck, Tag, Clock } from "lucide-react";
import SaveDealButton from "./SaveDealButton";
import { trackEvent } from "@/lib/analytics";
import { useCouponModal } from "../providers/CouponModalProvider";
import confetti from "canvas-confetti";
import { SavingsBadge } from "./DesignBadges";
import { cleanCouponCode, formatDiscountBadge } from "@/lib/coupon-ranking";
import { openInstantAffiliateLink } from "@/lib/outbound";

interface PremiumOfferCardProps {
    coupon: {
        id: string;
        title: string;
        description: string | null;
        code: string | null;
        type: string;
        discountType?: string | null;
        discountValue: string | null;
        affiliateUrl: string;
        image?: string | null;
        isVerified: boolean;
        isExclusive: boolean;
        bank?: string | null;
        expiresAt?: Date | string | null;
        successRate?: number;
        successCount?: number;
        failureCount?: number;
        storeId?: string | null;
    };
    storeName: string;
    storeLogo?: string | null;
    badgeLabel?: string;
    highlight?: boolean;
    source?: string;
    dealCtaLabel?: string;
}

/** Masks the second half of a code: "FIRST10" -> "FIRS•••" */
function maskCode(code: string): string {
    const visibleLen = Math.ceil(code.length / 2);
    return code.slice(0, visibleLen) + "•".repeat(Math.max(2, code.length - visibleLen));
}

export function PremiumOfferCard({
    coupon,
    storeName,
    storeLogo,
    badgeLabel,
    highlight = false,
    source = "coupon-card",
    dealCtaLabel = "Activate Deal",
}: PremiumOfferCardProps) {
    const [revealed, setRevealed] = useState(false);
    const [copied, setCopied] = useState(false);
    const [activated, setActivated] = useState(false);
    const { openCouponModal } = useCouponModal();

    const cleanedCode = cleanCouponCode(coupon.code);
    const hasCouponCode = Boolean(cleanedCode);
    const formattedSavings = formatDiscountBadge(coupon.discountValue, coupon.discountType, coupon.title);

    const initialTotalVotes = (coupon.successCount || 0) + (coupon.failureCount || 0);
    const computedSuccessRate =
        initialTotalVotes > 0 ? Math.round(((coupon.successCount || 0) / initialTotalVotes) * 100) : null;

    const expiryDate = coupon.expiresAt ? new Date(coupon.expiresAt) : null;
    const isActiveExpiry = expiryDate ? expiryDate.getTime() > Date.now() : false;
    const isExpiringSoon =
        expiryDate && isActiveExpiry
            ? expiryDate.getTime() - Date.now() < 5 * 24 * 60 * 60 * 1000
            : false;

    const handleRevealAndCopy = (e: React.MouseEvent) => {
        setRevealed(true);
        if (cleanedCode) {
            navigator.clipboard?.writeText(cleanedCode).catch(() => {});
            setCopied(true);

            try {
                const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                const x = (rect.left + rect.width / 2) / window.innerWidth;
                const y = (rect.top + rect.height / 2) / window.innerHeight;
                confetti({
                    particleCount: 36,
                    spread: 48,
                    origin: { x, y },
                    colors: ["#4f46e5", "#10b981", "#f59e0b"],
                    disableForReducedMotion: true,
                    zIndex: 100,
                });
            } catch {}

            setTimeout(() => setCopied(false), 3000);
        }

        trackEvent("coupon_copied", { couponId: coupon.id });

        const clickSource = `${source}-copy`;
        openCouponModal({
            ...coupon,
            code: cleanedCode || undefined,
            description: coupon.description || undefined,
            storeName,
            storeLogo: storeLogo || undefined,
            source: clickSource,
        });

        openInstantAffiliateLink({
            rawUrl: coupon.affiliateUrl,
            storeId: coupon.storeId || null,
            couponId: coupon.id,
            source: clickSource,
        });
    };

    const handleGetDeal = () => {
        setActivated(true);
        trackEvent("deal_clicked", { couponId: coupon.id });

        const clickSource = `${source}-deal`;
        openCouponModal({
            ...coupon,
            code: undefined,
            description: coupon.description || undefined,
            storeName,
            storeLogo: storeLogo || undefined,
            source: clickSource,
        });

        openInstantAffiliateLink({
            rawUrl: coupon.affiliateUrl,
            storeId: coupon.storeId || null,
            couponId: coupon.id,
            source: clickSource,
        });
    };

    return (
        <article
            className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all duration-200 flex flex-col relative group p-5 h-full ${
                highlight
                    ? "border-brand-indigo/60 dark:border-indigo-500/60 ring-2 ring-brand-indigo/15 dark:ring-indigo-500/20 shadow-md"
                    : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm hover:shadow-md"
            }`}
        >
            {/* Header: Store Info & Save Deal */}
            <div className="flex items-center justify-between gap-2 mb-3.5">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 relative bg-white rounded-xl border border-slate-200/80 dark:border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
                        <SafeImage
                            unoptimized
                            src={storeLogo}
                            alt={storeName}
                            fill
                            className="object-contain p-1.5"
                            fallbackText={storeName}
                            fallbackClassName="text-sm font-bold text-slate-500"
                        />
                    </div>

                    <div className="min-w-0">
                        <span className="text-sm font-bold text-slate-950 dark:text-white block leading-tight truncate">
                            {storeName}
                        </span>
                        {badgeLabel && (
                            <span
                                className={`inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                    highlight
                                        ? "bg-brand-indigo text-white"
                                        : "bg-indigo-50 dark:bg-indigo-950/70 text-brand-indigo dark:text-indigo-300"
                                }`}
                            >
                                {badgeLabel}
                            </span>
                        )}
                    </div>
                </div>

                <SaveDealButton dealId={coupon.id} />
            </div>

            {/* 1. Formatted Savings Headline */}
            <SavingsBadge value={formattedSavings} className="mb-2 tabular-nums" />

            {/* 2. Coupon Title */}
            <h3 className="text-pretty text-sm sm:text-[15px] font-semibold text-slate-800 dark:text-slate-100 leading-snug mb-4 line-clamp-2">
                {coupon.title}
            </h3>

            {/* 3. Factual Offer Metadata */}
            <div className="mt-auto grid grid-cols-2 gap-2 py-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-medium">
                    <Tag className="w-3.5 h-3.5 text-brand-indigo dark:text-indigo-400 shrink-0" />
                    <span className="truncate">{hasCouponCode ? "Promo Code" : "Auto Deal"}</span>
                </div>

                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-medium justify-end">
                    {isExpiringSoon && expiryDate ? (
                        <>
                            <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <span className="tabular-nums text-amber-700 dark:text-amber-400 font-semibold truncate">
                                Ends {expiryDate.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                            </span>
                        </>
                    ) : computedSuccessRate !== null ? (
                        <>
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span className="tabular-nums text-emerald-700 dark:text-emerald-400 font-semibold">
                                {computedSuccessRate}% Worked
                            </span>
                        </>
                    ) : (
                        <>
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span className="truncate">{coupon.isVerified ? "Verified" : "Active Feed"}</span>
                        </>
                    )}
                </div>
            </div>

            {/* Action Area — Tactile Perforated Coupon Ticket or Clean Deal CTA */}
            <div className="mt-1">
                {hasCouponCode ? (
                    <button
                        type="button"
                        onClick={handleRevealAndCopy}
                        className="w-full h-11 flex items-stretch rounded-xl overflow-hidden border border-emerald-600/20 dark:border-emerald-500/30 shadow-sm active:scale-[0.98] transition-transform duration-200 group/btn"
                    >
                        <div className="flex-1 flex items-center justify-center bg-emerald-50 dark:bg-emerald-950/60 border-r-2 border-dashed border-emerald-300 dark:border-emerald-700 px-2.5">
                            <span className="font-mono text-xs sm:text-sm font-bold tracking-wider text-emerald-900 dark:text-emerald-200 truncate">
                                {revealed ? cleanedCode : maskCode(cleanedCode!)}
                            </span>
                        </div>
                        <div
                            className={`flex items-center gap-1.5 px-3.5 text-xs sm:text-sm font-bold transition-colors duration-200 shrink-0 ${
                                copied
                                    ? "bg-emerald-700 text-white"
                                    : "bg-emerald-600 text-white group-hover/btn:bg-emerald-700"
                            }`}
                        >
                            {copied ? (
                                <>
                                    <Check className="w-4 h-4" /> Copied
                                </>
                            ) : revealed ? (
                                <>
                                    <Copy className="w-4 h-4" /> Copy
                                </>
                            ) : (
                                <>
                                    <Copy className="w-4 h-4" /> Copy Code
                                </>
                            )}
                        </div>
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={handleGetDeal}
                        className={`w-full h-11 flex items-center justify-center gap-2 rounded-xl text-xs sm:text-sm font-bold transition-colors duration-200 active:scale-[0.98] ${
                            activated
                                ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                                : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                        }`}
                    >
                        {activated ? (
                            <>
                                <Check className="w-4 h-4" /> Deal Activated
                            </>
                        ) : (
                            <>
                                {dealCtaLabel} <ExternalLink className="w-4 h-4" />
                            </>
                        )}
                    </button>
                )}
            </div>
        </article>
    );
}
