import { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, CreditCard, ShieldCheck } from "lucide-react";
import { INDIAN_SHOPPING_CARDS } from "@/lib/credit-cards-data";
import { CreditCardHubClient } from "@/components/modules/cards/CreditCardHubClient";
import { getCurrentMonthYear, getSiteUrl, truncateMetaDescription } from "@/lib/seo-utils";

export const revalidate = 43200; // 12h static/ISR

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  const { shortMonthYear, fullMonthYear } = getCurrentMonthYear();
  const title = `Best Shopping Credit Cards (${shortMonthYear})`;
  const description = truncateMetaDescription(
    `Compare India's top online shopping credit cards for ${fullMonthYear}: SBI Cashback, Amazon Pay ICICI, Swiggy HDFC & Flipkart Axis.`,
    155
  );
  const ogImage = `${siteUrl}/api/og?title=${encodeURIComponent(
    `Best Shopping Credit Cards India (${shortMonthYear})`
  )}&description=${encodeURIComponent(
    "Compare SBI Cashback, Amazon Pay ICICI, Swiggy HDFC, Flipkart Axis & HDFC Millennia."
  )}&type=cards`;

  return {
    title,
    description,
    alternates: {
      canonical: `${siteUrl}/cards`,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/cards`,
      siteName: "CouponHub India",
      locale: "en_IN",
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default function CreditCardsHubPage() {
  const siteUrl = getSiteUrl();
  const { fullMonthYear } = getCurrentMonthYear();
  const pageUrl = `${siteUrl}/cards`;

  const faqs = [
    {
      question: "Which is the best credit card for online shopping across all Indian websites?",
      answer:
        "The SBI Cashback Credit Card offers a flat 5% statement cashback across almost all online merchants up to ₹5,000 per month. For a lifetime-free Amazon-focused option, Amazon Pay ICICI offers uncapped 5% cashback for Prime members.",
    },
    {
      question: "Should I carry both a cashback credit card and a core bank card?",
      answer:
        "Yes. Co-branded cashback cards like Amazon Pay ICICI or SBI Cashback are frequently excluded from 10% festive instant discount banners. Pairing one 5% cashback card with a core bank card like HDFC Millennia or SBI SimplyCLICK covers both everyday purchases and mega sales.",
    },
  ];

  const schemaGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#webpage`,
        name: `Best Online Shopping Credit Cards in India (${fullMonthYear})`,
        url: pageUrl,
        inLanguage: "en-IN",
        dateModified: new Date().toISOString(),
        isPartOf: { "@type": "WebSite", "@id": `${siteUrl}#website`, name: "CouponHub", url: siteUrl },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".aeo-direct-answer"],
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Bank Offers", item: `${siteUrl}/banks` },
          { "@type": "ListItem", position: 3, name: "Shopping Credit Cards", item: pageUrl },
        ],
      },
      {
        "@type": "ItemList",
        name: `Best Online Shopping Credit Cards in India (${fullMonthYear})`,
        url: pageUrl,
        numberOfItems: INDIAN_SHOPPING_CARDS.length,
        itemListElement: INDIAN_SHOPPING_CARDS.map((card, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: card.name,
          description: `${card.headlineReward}. Fee: ${card.feeLabel}. ${card.feeWaiver}.`,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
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

          <p className="aeo-direct-answer mt-3 text-slate-600 dark:text-slate-300 max-w-3xl text-base md:text-lg leading-relaxed">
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
        {/* Visible FAQ section matching FAQPage JSON-LD */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
            Credit Card Stacking FAQs ({fullMonthYear})
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {faqs.map((faq) => (
              <div key={faq.question} className="py-4 first:pt-0 last:pb-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{faq.question}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaGraph) }}
      />
    </div>
  );
}
