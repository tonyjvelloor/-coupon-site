import React from "react";
import Link from "next/link";

export function TripcomBangkokBanner() {
    return (
        <aside
            aria-label="Bangkok hotel deals on Trip.com"
            className="my-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm"
        >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white tracking-tight">
                        Bangkok hotel deals
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        Live hotel offers hosted directly by Trip.com
                    </p>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Affiliate Disclosure: We may earn a commission on bookings.{" "}
                    <Link href="/disclosure" className="underline hover:text-brand-indigo">
                        Disclosure
                    </Link>
                </span>
            </div>

            <div className="w-full flex justify-center overflow-hidden rounded-xl bg-slate-50/70 dark:bg-slate-950/50 py-2">
                <iframe
                    id="DB22363273"
                    title="Bangkok hotel deals on Trip.com"
                    src="https://www.trip.com/partners/widgets/DB22363273?Allianceid=11770361&SID=338745639&trip_sub1=couponhub-bangkok-banner"
                    width={300}
                    height={250}
                    loading="lazy"
                    style={{ display: "block", border: 0, maxWidth: "100%" }}
                />
            </div>
        </aside>
    );
}
