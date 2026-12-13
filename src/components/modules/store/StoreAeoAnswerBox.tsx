import Link from "next/link";
import { ArrowRight, CheckCircle2, CreditCard, ShieldCheck, Tag } from "lucide-react";

interface StoreAeoAnswerBoxProps {
    storeName: string;
    storeSlug: string;
    activeOfferCount: number;
    promoCodeCount: number;
    bestCode: string | null;
    bestDiscount: string | null;
    bestTitle: string | null;
    cashbackRate?: string | null;
    monthYear: string;
    snapshotDateLabel: string;
    bankLinks: Array<{ bankSlug: string; bankName: string }>;
    isGlobal?: boolean;
}

export function StoreAeoAnswerBox({
    storeName,
    storeSlug,
    activeOfferCount,
    promoCodeCount,
    bestCode,
    bestDiscount,
    bestTitle,
    cashbackRate,
    monthYear,
    snapshotDateLabel,
    bankLinks,
    isGlobal = false,
}: StoreAeoAnswerBoxProps) {
    return (
        <section
            aria-labelledby="aeo-quick-answer-heading"
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5"
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-indigo dark:text-indigo-400">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Offer Snapshot &middot; {monthYear}</span>
                </div>
            </div>

            <div className="space-y-2">
                <h2
                    id="aeo-quick-answer-heading"
                    className="text-balance text-lg sm:text-xl font-extrabold text-slate-950 dark:text-white tracking-tight"
                >
                    What is the best working {storeName} coupon code today?
                </h2>
                <p className="aeo-direct-answer text-pretty text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
                    As of <strong>{snapshotDateLabel}</strong>, CouponHub lists{" "}
                    <strong className="tabular-nums">{activeOfferCount} active {storeName} offers</strong>
                    {promoCodeCount > 0 ? (
                        <>
                            {" "}including{" "}
                            <strong className="tabular-nums">
                                {promoCodeCount} verified promo {promoCodeCount === 1 ? "code" : "codes"}
                            </strong>
                        </>
                    ) : null}
                    .{" "}
                    {bestCode ? (
                        <>
                            The top working {storeName} promo code today is{" "}
                            <code className="font-mono font-bold text-brand-indigo dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/70 px-1.5 py-0.5 rounded">
                                {bestCode}
                            </code>
                            {bestDiscount ? (
                                <>
                                    {" "}for <strong>{bestDiscount}</strong>
                                </>
                            ) : null}
                            {bestTitle ? <> ({bestTitle})</> : null}.
                        </>
                    ) : bestDiscount ? (
                        <>
                            The highest verified {storeName} saving available today is{" "}
                            <strong>{bestDiscount}</strong> via direct deal activation (no promo code required at checkout).
                        </>
                    ) : (
                        <>
                            Activate any verified offer above to unlock current {storeName} markdowns and bank card discounts.
                        </>
                    )}
                    {cashbackRate ? (
                        <>
                            {" "}Eligible partner orders also track up to <strong>{cashbackRate}</strong> in rewards.
                        </>
                    ) : null}
                </p>
            </div>

            {/* Visible 3-Step HowTo (matches HowTo JSON-LD 1:1) */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                    How to Apply a {storeName} Promo Code &amp; Stack Bank Offers
                </h3>
                <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    <li className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 p-3">
                        <span className="font-bold text-slate-900 dark:text-white block mb-1">
                            1. Copy a verified code
                        </span>
                        Click Copy Code or Activate Deal on any active {storeName} offer to open the store checkout link.
                    </li>
                    <li className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 p-3">
                        <span className="font-bold text-slate-900 dark:text-white block mb-1">
                            2. Apply on the cart page
                        </span>
                        Paste the promo code into the {storeName} coupon box and verify the discounted cart subtotal.
                    </li>
                    <li className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 p-3">
                        <span className="font-bold text-slate-900 dark:text-white block mb-1">
                            3. {isGlobal ? "Stack a rewards or bank card" : "Stack a bank card offer"}
                        </span>
                        {isGlobal
                            ? "Pay with a zero-FX, travel-rewards, or 5% cashback card (including HDFC, ICICI, SBI, Axis, Visa, or Mastercard) for extra savings."
                            : "Pay with an eligible HDFC, ICICI, SBI, or Axis credit card or a flat 5% cashback card for extra savings."}
                    </li>
                </ol>
            </div>

            {/* Internal Linking Strip to Bank×Store Pages & Card Tools */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-400 mr-1">
                    <CreditCard className="w-3.5 h-3.5 text-brand-indigo dark:text-indigo-400" />
                    Stack bank offers:
                </span>
                {bankLinks.length > 0 ? (
                    bankLinks.slice(0, 4).map((b) => (
                        <Link
                            key={b.bankSlug}
                            href={`/banks/${b.bankSlug}/${storeSlug}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold hover:text-brand-indigo dark:hover:text-indigo-400 transition-colors"
                        >
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            {b.bankName} on {storeName}
                        </Link>
                    ))
                ) : (
                    <Link
                        href="/tools/card-finder"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-brand-indigo dark:text-indigo-300 font-semibold hover:underline"
                    >
                        <Tag className="w-3 h-3" />
                        Match Your Bank Cards
                    </Link>
                )}
                <Link
                    href="/cards"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-semibold hover:underline ml-auto"
                >
                    Best 5% Cashback Cards <ArrowRight className="w-3 h-3" />
                </Link>
            </div>
        </section>
    );
}
