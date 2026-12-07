import { Metadata } from "next";
import Link from "next/link";
import {
  ChevronRight,
  Handshake,
  Tag,
  Megaphone,
  CreditCard,
  BarChart3,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { AdvertiseFormClient } from "@/components/modules/advertise/AdvertiseFormClient";
import { getSiteUrl } from "@/lib/seo-utils";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "Partner With CouponHub India – Brand Sponsorships & Exclusive Promo Codes",
  description:
    "Reach high-intent Indian online shoppers at the exact moment of checkout. Launch exclusive promo codes, featured store placements, seasonal sale sponsorships, and BFSI card campaigns on CouponHub.",
  alternates: {
    canonical: `${siteUrl}/advertise`,
  },
  openGraph: {
    title: "Partner With CouponHub India – Brand Sponsorships & Affiliate Growth",
    description:
      "Drive incremental checkouts with exclusive promo codes, featured placements, and bank-offer spotlights on CouponHub India.",
    url: `${siteUrl}/advertise`,
    siteName: "CouponHub India",
    type: "website",
  },
};

const FORMATS = [
  {
    icon: Tag,
    title: "Exclusive Promo Code Campaigns",
    badge: "Performance / Hybrid",
    description:
      "Issue a dedicated CouponHub code (e.g. COUPONHUB10 or CHUB15) pinned to the #1 Editor's Spotlight slot on your store page, /best-offers, and mobile sticky bar. Code-based attribution tracks cleanly even across mobile apps.",
    bullets: [
      "Pinned #1 highlighted badge on your brand's store hub",
      "Indexed across AI answer feeds (/llms-full.txt & /ai-index.json)",
      "Zero wasted spend — verified active terms & minimum spend displayed clearly",
    ],
  },
  {
    icon: Megaphone,
    title: "Featured Store & Category Tenancy",
    badge: "Fixed Monthly Spotlight",
    description:
      "Secure above-the-fold visibility on CouponHub's Homepage Featured Stores strip, Category Hubs (/best/fashion-coupons, /best/electronics-coupons, /best/health-beauty-coupons), and high-intent comparison pages.",
    bullets: [
      "Clear sponsored labeling compliant with Google & FTC/ASCI guidelines",
      "High-intent shoppers actively comparing checkout prices",
      "Flexible 14-day festive bursts or monthly placements",
    ],
  },
  {
    icon: CreditCard,
    title: "BFSI, Credit Card & Fintech CPA",
    badge: "High-Intent Finance Audience",
    description:
      "Feature your credit card, UPI app, or BNPL offer directly inside our My Cards & Bank Offer Finder (/tools/card-finder), Card vs. Cashback Calculator, and /cards comparison hub.",
    bullets: [
      "Reaches shoppers already calculating 10% instant discount vs. 5% cashback math",
      "Dedicated /banks/[bank]/[store] co-marketing landing pages",
      "Full sub-ID tracking per placement",
    ],
  },
  {
    icon: BarChart3,
    title: "Seasonal Sale Guide Sponsorships",
    badge: "Peak Conversion Windows",
    description:
      "Feature your flagship offers inside CouponHub's seasonal editorial playbooks for Myntra EORS, Black Friday, Republic Day, Prime Day, Great Indian Festival, and Diwali sales.",
    bullets: [
      "Included in structured comparison tables and IndexNow-pinged guides",
      "Contextual deal strips embedded mid-article",
      "Direct affiliate link attribution via Cuelinks, vCommission, Admitad, Impact, or direct tracking",
    ],
  },
];

export default function AdvertisePage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white py-14 border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center text-sm text-indigo-200/80 mb-5">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="w-4 h-4 mx-2" />
            <span className="text-white font-medium">Partner &amp; Advertise</span>
          </nav>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-emerald-300 mb-4">
            <Handshake className="w-3.5 h-3.5" />
            For Indian D2C Brands, Agencies &amp; Affiliate Managers
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight max-w-3xl leading-tight">
            Reach High-Intent Indian Shoppers Right Before Checkout
          </h1>
          <p className="mt-4 text-indigo-100/90 text-base md:text-lg max-w-2xl leading-relaxed">
            Partner with CouponHub India (operated by TheBrandManiacs) to promote exclusive coupon codes, bank card partnerships, and seasonal campaigns across 300+ retail categories and interactive savings tools.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Partnership Formats Grid */}
        <section>
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white">
              Partnership &amp; Sponsorship Options
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              Flexible performance (CPA/CPS), exclusive-code, and flat-fee spotlight placements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FORMATS.map((fmt) => {
              const IconComp = fmt.icon;
              return (
                <div
                  key={fmt.title}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 md:p-7 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center">
                        <IconComp className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                        {fmt.badge}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                      {fmt.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                      {fmt.description}
                    </p>

                    <ul className="space-y-2">
                      {fmt.bullets.map((b) => (
                        <li
                          key={b}
                          className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Inquiry Form Section */}
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-10 shadow-sm">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2">
              <ShieldCheck className="w-4 h-4" />
              Direct Brand Desk
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
              Request Media Kit or Submit an Exclusive Code
            </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
              Prefer email? Reach us directly at{" "}
              <a
                href="mailto:partnerships@couponhub.store?subject=CouponHub%20partnership%20inquiry"
                className="text-indigo-600 font-bold hover:underline"
              >
                partnerships@couponhub.store
              </a>
              . We integrate with Cuelinks, vCommission, Admitad, Impact, CJ, Amazon Associates, and direct Shopify/D2C tracking.
            </p>
            <AdvertiseFormClient />
          </div>
        </section>
      </div>
    </div>
  );
}
