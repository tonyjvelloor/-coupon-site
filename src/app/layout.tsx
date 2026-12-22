import type { Metadata, Viewport } from "next";
import { Inter, Outfit, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.couponhub.store";

export const metadata: Metadata = {
  title: {
    default: "CouponHub - Verified Coupons, Bank Offers & Cashback India",
    template: "%s | CouponHub",
  },
  description:
    "Save big in India with verified promo codes, instant bank card offers, and cashback guides for Amazon, Flipkart, Myntra, AJIO & 300+ top stores.",
  keywords: [
    "coupons India",
    "promo codes India",
    "online shopping discount India",
    "cashback offers India",
    "Amazon India coupons",
    "Ajio coupon code today",
    "Flipkart deals",
    "Myntra discount code",
    "UPI cashback",
    "bank credit card offers",
    "verified coupons",
  ],
  authors: [{ name: "CouponHub Editorial Team" }],
  creator: "CouponHub",
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["en_IN", "en_GB", "en_SG", "en_AE"],
    siteName: "CouponHub",
    title: "CouponHub - Verified Coupons, Travel Deals & Cashback",
    description:
      "Save across India and worldwide with tested promo codes, Trip.com travel deals, SaaS discounts, and bank card offers.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CouponHub - Verified Coupons, Travel Deals & Cashback",
    description:
      "Save across India and worldwide with tested promo codes, Trip.com travel deals, SaaS discounts, and bank card offers.",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "7OKZPsR8Q1yyEz2nCicFxuCjGkTznbxAwibu4vVfFUQ",
  },
};

import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { CouponModalProvider } from "@/components/providers/CouponModalProvider";
import { ConsentManager } from "@/components/ui/ConsentManager";
import { AnalyticsProvider } from "@/components/providers/AnalyticsProvider";
import { GlobalSearchProvider } from "@/components/providers/GlobalSearchProvider";

const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "ca-pub-2697580332564903";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://linksredirect.com" />
        <link rel="dns-prefetch" href="https://linksredirect.com" />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="dns-prefetch" href="https://cdn0.cuelinks.com" />
        <link rel="alternate" type="text/plain" title="LLMs Context Index" href="/llms.txt" />
        <link rel="alternate" type="text/plain" title="LLMs Full Catalog" href="/llms-full.txt" />
        <link rel="alternate" type="application/json" title="AI Structured Deals Feed" href="/ai-index.json" />
        <link rel="alternate" type="application/rss+xml" title="CouponHub RSS Feed" href="/feed.xml" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
        <meta name="google-adsense-account" content={adsenseClientId} />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = window.gtag || gtag;
              try {
                var saved = localStorage.getItem('couponhub-consent');
                var parsed = saved ? JSON.parse(saved) : null;
                gtag('consent', 'default', {
                  region: ['AT','BE','BG','CH','CY','CZ','DE','DK','EE','ES','FI','FR','GB','GR','HR','HU','IE','IS','IT','LI','LT','LU','LV','MT','NL','NO','PL','PT','RO','SE','SI','SK'],
                  ad_storage: parsed && parsed.marketing ? 'granted' : 'denied',
                  ad_user_data: parsed && parsed.marketing ? 'granted' : 'denied',
                  ad_personalization: parsed && parsed.marketing ? 'granted' : 'denied',
                  analytics_storage: parsed && parsed.analytics ? 'granted' : 'denied',
                  wait_for_update: 500
                });
                gtag('consent', 'default', {
                  ad_storage: parsed && parsed.marketing === false ? 'denied' : 'granted',
                  ad_user_data: parsed && parsed.marketing === false ? 'denied' : 'granted',
                  ad_personalization: parsed && parsed.marketing === false ? 'denied' : 'granted',
                  analytics_storage: parsed && parsed.analytics === false ? 'denied' : 'granted',
                });
              } catch (e) {
                gtag('consent', 'default', {
                  region: ['AT','BE','BG','CH','CY','CZ','DE','DK','EE','ES','FI','FR','GB','GR','HR','HU','IE','IS','IT','LI','LT','LU','LV','MT','NL','NO','PL','PT','RO','SE','SI','SK'],
                  ad_storage: 'denied',
                  ad_user_data: 'denied',
                  ad_personalization: 'denied',
                  analytics_storage: 'denied',
                  wait_for_update: 500
                });
                gtag('consent', 'default', {
                  ad_storage: 'granted',
                  ad_user_data: 'granted',
                  ad_personalization: 'granted',
                  analytics_storage: 'granted',
                });
              }
            `,
          }}
        />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
          crossOrigin="anonymous"
        />
      </head>
      <body
        className={`${inter.variable} ${outfit.variable} ${jakarta.variable} font-sans antialiased bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white overflow-x-hidden transition-colors duration-300`}
        suppressHydrationWarning
      >
        <AnalyticsProvider />
        <ConsentManager />
        <Script
          id="cuelinks-script"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `
              var cId = '302299';
              (function(d, t) {
                var s = document.createElement('script');
                s.type = 'text/javascript';
                s.async = true;
                s.src = (document.location.protocol == 'https:' ? 'https://cdn0.cuelinks.com/js/' : 'http://cdn0.cuelinks.com/js/')  + 'cuelinksv2.js';
                document.getElementsByTagName('body')[0].appendChild(s);
              }());
            `,
          }}
        />
        <ThemeProvider attribute="class" defaultTheme="light" disableTransitionOnChange>
          <GlobalSearchProvider>
            <CouponModalProvider>
              {children}
            </CouponModalProvider>
          </GlobalSearchProvider>
        </ThemeProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": `${siteUrl}#website`,
                  name: "CouponHub",
                  url: siteUrl,
                  inLanguage: "en",
                  publisher: { "@id": `${siteUrl}#organization` },
                  potentialAction: {
                    "@type": "SearchAction",
                    target: {
                      "@type": "EntryPoint",
                      urlTemplate: `${siteUrl}/search?q={search_term_string}`,
                    },
                    "query-input": "required name=search_term_string",
                  },
                },
                {
                  "@type": "Organization",
                  "@id": `${siteUrl}#organization`,
                  name: "CouponHub",
                  alternateName: "CouponHub Global & India",
                  url: siteUrl,
                  parentOrganization: {
                    "@type": "Organization",
                    name: "The Brand Maniacs",
                  },
                  ...(() => {
                    const sameAsList = [
                      ...(process.env.NEXT_PUBLIC_SOCIAL_SAME_AS || "").split(","),
                      process.env.NEXT_PUBLIC_LINKEDIN_URL || "",
                      process.env.NEXT_PUBLIC_YOUTUBE_URL || "",
                      process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
                      process.env.NEXT_PUBLIC_X_URL || "",
                      process.env.NEXT_PUBLIC_MEDIUM_URL || "",
                      process.env.NEXT_PUBLIC_CRUNCHBASE_URL || "",
                      process.env.NEXT_PUBLIC_TRUSTPILOT_URL || "",
                    ]
                      .map((u) => u.trim())
                      .filter((u) => u.startsWith("https://"));
                    const unique = Array.from(new Set(sameAsList));
                    return unique.length > 0 ? { sameAs: unique } : {};
                  })(),
                  logo: {
                    "@type": "ImageObject",
                    url: `${siteUrl}/brand-logo.png`,
                  },
                  publishingPrinciples: `${siteUrl}/editorial-policy`,
                  correctionsPolicy: `${siteUrl}/contact`,
                  areaServed: [
                    "Worldwide",
                    {
                      "@type": "Country",
                      name: "India",
                      identifier: "IN",
                    },
                    {
                      "@type": "Country",
                      name: "United States",
                      identifier: "US",
                    },
                    {
                      "@type": "Country",
                      name: "United Kingdom",
                      identifier: "GB",
                    },
                    {
                      "@type": "Country",
                      name: "Singapore",
                      identifier: "SG",
                    },
                    {
                      "@type": "Country",
                      name: "United Arab Emirates",
                      identifier: "AE",
                    },
                  ],
                  knowsAbout: [
                    "Global Travel & Hotel Promo Codes",
                    "Trip.com Flight and Hotel Discounts",
                    "E-Commerce Promo Codes",
                    "Credit Card Instant Discounts",
                    "5% Cashback Credit Cards",
                  ],
                  contactPoint: {
                    "@type": "ContactPoint",
                    contactType: "customer support",
                    email: "support@couponhub.store",
                    url: `${siteUrl}/contact`,
                    availableLanguage: ["English"],
                  },
                },
              ],
            }),
          }}
        />
      </body>
    </html>
  );
}
