import { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, CreditCard, ShieldCheck } from "lucide-react";
import { INDIAN_SHOPPING_CARDS } from "@/lib/credit-cards-data";
import { CreditCardHubClient } from "@/components/modules/cards/CreditCardHubClient";
import { getCurrentMonthYear, getSiteUrl } from "@/lib/seo-utils";

export const revalidate = 43200; // 12h static/ISR

const siteUrl = getSiteUrl();
const { fullMonthYear } = getCurrentMonthYear();

export const metadata: Metadata = {
  title: `Best Online Shopping Credit Cards in India (${fullMonthYear}) – Cashback & 10% Sale Cards`,
  description:
    "Compare India's best online shopping credit cards including SBI Cashback, Amazon Pay ICICI, Swiggy HDFC, Flipkart Axis, and HDFC Millennia. Calculate estimated net annual savings after fees and caps.",
  alternates: {
    canonical: `${siteUrl}/cards`,
  },
  openGraph: {
    title: `Best Online Shopping Credit Cards in India (${fullMonthYear})`,
    description:
      "Compare lifetime-free & 5% cashback credit cards for Amazon, Flipkart, Myntra, and Swiggy with an interactive annual savings estimator.",
    url: `${siteUrl}/cards`,
    siteName: "CouponHub India",
    type: "website",
    images: [
      {
        url: `${siteUrl}/api/og?title=${encodeURIComponent(
          "Best Online Shopping Credit Cards India"
        )}&description=${encodeURIComponent(
          "Compare SBI Cashback, Amazon Pay ICICI, Swiggy HDFC, Flipkart Axis & HDFC Millennia."
        )}&type=cards`,
        width: 1200,
        height: 630,
        alt: "Best Online Shopping Credit Cards India – CouponHub",
      },
    ],
  },
};

export default function CreditCardsHubPage() {
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Best Online Shopping Credit Cards in India (${fullMonthYear})`,
    url: `${siteUrl}/cards`,
    numberOfItems: INDIAN_SHOPPING_CARDS.length,
    itemListElement: INDIAN_SHOPPING_CARDS.map((card, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: card.name,
      description: `${card.headlineReward}. Fee: ${card.feeLabel}. ${card.feeWaiver}.`,
    })),
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Which is the best credit card for online shopping across all Indian websites?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The SBI Cashback Credit Card offers a flat 5% statement cashback across almost all online merchants up to ₹5,000 per month. For a lifetime-free Amazon-focused option, Amazon Pay ICICI offers uncapped 5% cashback for Prime members.",
        },
      },
      {
        "@type": "Question",
        name: "Should I carry both a cashback credit card and a core bank card?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Co-branded cashback cards like Amazon Pay ICICI or SBI Cashback are frequently excluded from 10% festive instant discount banners. Pairing one 5% cashback card with a core bank card like HDFC Millennia or SBI SimplyCLICK covers both everyday purchases and mega sales.",
        },
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <nav className="flex items-center text-sm text-slate-500 dark:text-slate-400 mb-4">
            <Link href="/" className="hover:text-indigo-600 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-4 h-4 mx-2" />
            <Link href="/banks" className="hover:text-indigo-600 transition-colors">
              Bank Offers
            </Link>
            <ChevronRight className="w-4 h-4 mx-2" />
            <span className="text-slate-900 dark:text-white font-medium">
              Shopping Credit Cards
            </span>
          </nav>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            Updated for {fullMonthYear} · Transparent Fee &amp; Cap Math
          </div>

          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600">
              <CreditCard className="w-6 h-6" />
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Best Online Shopping Credit Cards in India
            </h1>
          </div>

          <p className="mt-3 text-slate-600 dark:text-slate-300 max-w-3xl text-base md:text-lg leading-relaxed">
            Pair the right credit card with verified CouponHub promo codes to save ₹10,000–₹30,000+ a year across Amazon, Flipkart, Myntra, Swiggy, and travel bookings.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
        <CreditCardHubClient cards={INDIAN_SHOPPING_CARDS} />

        {/* Quick Scannable Comparison Table for SEO & AI Overviews */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 shadow-sm overflow-x-auto">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
            Quick Comparison Table: Fees, Waivers &amp; Caps ({fullMonthYear})
          </h2>
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                <th className="py-3 pr-4">Credit Card</th>
                <th className="py-3 pr-4">Headline Reward</th>
                <th className="py-3 pr-4">Annual Fee</th>
                <th className="py-3 pr-4">Fee Waiver</th>
                <th className="py-3 text-right">Live Bank Offers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {INDIAN_SHOPPING_CARDS.map((card) => (
                <tr key={`tbl-${card.id}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 pr-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    {card.name}
                  </td>
                  <td className="py-3 pr-4 text-emerald-700 dark:text-emerald-400 font-semibold">
                    {card.headlineReward}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">{card.feeLabel}</td>
                  <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">{card.feeWaiver}</td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <Link
                      href={`/banks/${card.bankSlug}`}
                      className="text-indigo-600 font-bold hover:underline"
                    >
                      {card.issuer} Offers →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}
