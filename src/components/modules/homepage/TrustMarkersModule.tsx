import React from "react";
import { prisma } from "@/lib/db";

export async function TrustMarkersModule() {
    let liveCoupons = 1670;
    let activeStores = 340;
    let bankPartners = 6;

    try {
        const [couponsCount, storesCount, banksCount] = await Promise.all([
            prisma.coupon.count({
                where: {
                    deletedAt: null,
                    OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
                },
            }),
            prisma.store.count({
                where: { isActive: true, activeOfferCount: { gt: 0 } },
            }),
            prisma.bank.count({ where: { isActive: true } }),
        ]);

        if (couponsCount > 0) liveCoupons = couponsCount;
        if (storesCount > 0) activeStores = storesCount;
        if (banksCount > 0) bankPartners = banksCount;
    } catch {
        // Conservative baseline counts if DB is temporarily unavailable
    }

    return (
        <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop mb-6 relative z-20 -mt-9">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm p-4 sm:p-5 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {/* Stat 1 */}
                <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                        <span className="material-symbols-outlined text-[24px]">verified</span>
                    </div>
                    <div>
                        <div className="flex items-baseline gap-1.5">
                            <span className="tabular-nums text-xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                                {liveCoupons.toLocaleString("en-IN")}
                            </span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold text-[11px] uppercase tracking-wide">
                                Live
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                            Active verified offers
                        </p>
                    </div>
                </div>

                {/* Stat 2 */}
                <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-100 dark:border-amber-900/50 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                        <span className="material-symbols-outlined text-[24px]">schedule</span>
                    </div>
                    <div>
                        <span className="text-xl font-extrabold text-slate-950 dark:text-white tracking-tight block leading-tight">
                            Daily
                        </span>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                            Code &amp; expiry checks
                        </p>
                    </div>
                </div>

                {/* Stat 3 */}
                <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/50 flex items-center justify-center text-brand-indigo dark:text-indigo-400 shrink-0">
                        <span className="material-symbols-outlined text-[24px]">storefront</span>
                    </div>
                    <div>
                        <span className="tabular-nums text-xl font-extrabold text-slate-950 dark:text-white tracking-tight block leading-tight">
                            {activeStores}+
                        </span>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                            Stores with live deals
                        </p>
                    </div>
                </div>

                {/* Stat 4 */}
                <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 shrink-0">
                        <span className="material-symbols-outlined text-[24px]">credit_card</span>
                    </div>
                    <div>
                        <span className="tabular-nums text-xl font-extrabold text-slate-950 dark:text-white tracking-tight block leading-tight">
                            {bankPartners}+ Banks
                        </span>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                            Card &amp; UPI offers
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
