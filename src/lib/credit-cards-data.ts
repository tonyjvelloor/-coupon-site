export type CardCategoryTag =
  | "all-rounder"
  | "amazon-flipkart"
  | "food-grocery"
  | "lifetime-free"
  | "sale-discounts";

export interface IndianShoppingCard {
  id: string;
  name: string;
  issuer: string;
  bankSlug: string;
  badge: string;
  tagline: string;
  categoryTags: CardCategoryTag[];
  joiningFee: number;
  annualFee: number;
  feeLabel: string;
  feeWaiver: string;
  headlineReward: string;
  /** Conservative blended online reward rate used by the interactive savings estimator */
  rewardRateOnline: number;
  /** Monthly cashback cap in INR (null = uncapped) */
  monthlyCapInr: number | null;
  bestForStores: Array<{ name: string; slug: string }>;
  pros: string[];
  watchouts: string[];
  applyUrl: string;
  accentFrom: string;
  accentTo: string;
}

export const INDIAN_SHOPPING_CARDS: IndianShoppingCard[] = [
  {
    id: "sbi-cashback",
    name: "SBI Cashback Credit Card",
    issuer: "SBI Card",
    bankSlug: "sbi",
    badge: "Best All-Rounder Online",
    tagline: "Flat 5% cashback across almost all Indian e-commerce websites with no merchant lock-in.",
    categoryTags: ["all-rounder", "amazon-flipkart"],
    joiningFee: 999,
    annualFee: 999,
    feeLabel: "₹999 + GST",
    feeWaiver: "Waived on ₹2,00,000 annual spend",
    headlineReward: "5% Direct Statement Cashback Online",
    rewardRateOnline: 0.05,
    monthlyCapInr: 5000,
    bestForStores: [
      { name: "Amazon India", slug: "amazon" },
      { name: "Flipkart", slug: "flipkart" },
      { name: "Myntra", slug: "myntra" },
      { name: "AJIO", slug: "ajio" },
      { name: "Trip.com", slug: "tripcom" },
    ],
    pros: [
      "5% cashback on online spends across Amazon, Flipkart, Myntra, AJIO, Nykaa, D2C brands & INR travel bookings (use zero-FX cards when billed in foreign currency on Trip.com)",
      "Auto-credited directly to statement within 2 days of bill generation (up to ₹5,000/month)",
      "Beats capped 10% sale discounts on carts above ₹35,000",
    ],
    watchouts: [
      "Usually excluded from 10% instant SBI bank sale banners during Big Billion Days / GIF",
      "Excludes rent, utility, fuel, jewellery, and wallet loads",
    ],
    applyUrl:
      process.env.NEXT_PUBLIC_CARD_URL_SBI_CASHBACK ||
      "https://www.sbicard.com/sprint/cashback",
    accentFrom: "#1d4ed8",
    accentTo: "#0f172a",
  },
  {
    id: "amazon-pay-icici",
    name: "Amazon Pay ICICI Credit Card",
    issuer: "ICICI Bank",
    bankSlug: "icici",
    badge: "Best Lifetime Free",
    tagline: "Unlimited 5% cashback on Amazon India for Prime members with zero annual fee forever.",
    categoryTags: ["amazon-flipkart", "lifetime-free"],
    joiningFee: 0,
    annualFee: 0,
    feeLabel: "₹0 (Lifetime Free)",
    feeWaiver: "Lifetime Free — no minimum spend required",
    headlineReward: "5% Unlimited Cashback (Prime) · 3% (Non-Prime)",
    rewardRateOnline: 0.05,
    monthlyCapInr: null,
    bestForStores: [
      { name: "Amazon India", slug: "amazon" },
      { name: "MakeMyTrip", slug: "makemytrip-hotels" },
    ],
    pros: [
      "Zero joining fee and zero annual fee for life",
      "Uncapped 5% cashback for Amazon Prime shoppers — ideal for high-ticket phones & laptops",
      "2% cashback on 100+ Amazon Pay partner merchants & bill payments",
    ],
    watchouts: [
      "Cashback credits as Amazon Pay Balance rather than statement credit",
      "Excluded from core ICICI 10% instant discount banners on non-Amazon platforms",
    ],
    applyUrl:
      process.env.NEXT_PUBLIC_CARD_URL_AMAZON_PAY_ICICI ||
      "https://www.amazon.in/cbcc/marketpage",
    accentFrom: "#ea580c",
    accentTo: "#1e293b",
  },
  {
    id: "swiggy-hdfc",
    name: "Swiggy HDFC Bank Credit Card",
    issuer: "HDFC Bank",
    bankSlug: "hdfc",
    badge: "Best Food + Online Hybrid",
    tagline: "10% cashback on Swiggy Food & Instamart plus 5% cashback across major shopping apps.",
    categoryTags: ["food-grocery", "all-rounder", "sale-discounts"],
    joiningFee: 500,
    annualFee: 500,
    feeLabel: "₹500 + GST (Often LTF Offer)",
    feeWaiver: "Waived on ₹2,00,000 annual spend",
    headlineReward: "10% Swiggy + 5% Top Online Merchants",
    rewardRateOnline: 0.05,
    monthlyCapInr: 1500,
    bestForStores: [
      { name: "Swiggy", slug: "swiggy" },
      { name: "Amazon India", slug: "amazon" },
      { name: "Flipkart", slug: "flipkart" },
      { name: "Myntra", slug: "myntra" },
    ],
    pros: [
      "10% cashback on Swiggy Food, Instamart, Dineout & Genie (up to ₹1,500/month)",
      "5% cashback on Amazon, Flipkart, Myntra, Nykaa, and Ola/Uber (up to ₹1,500/month)",
      "Direct statement cashback credit (no reward redemption fee)",
    ],
    watchouts: [
      "5% online cashback caps at ₹1,500/month (₹30,000 monthly spend)",
      "Co-branded HDFC cards may not qualify for core HDFC 10% instant sale promos",
    ],
    applyUrl:
      process.env.NEXT_PUBLIC_CARD_URL_SWIGGY_HDFC ||
      "https://www.hdfcbank.com/personal/pay/cards/credit-cards/swiggy-hdfc-bank-credit-card",
    accentFrom: "#f97316",
    accentTo: "#7c2d12",
  },
  {
    id: "flipkart-axis",
    name: "Flipkart Axis Bank Credit Card",
    issuer: "Axis Bank",
    bankSlug: "axis",
    badge: "Best for Flipkart & Myntra",
    tagline: "5% unlimited cashback on Flipkart & Cleartrip plus 4% on preferred dining/shopping partners.",
    categoryTags: ["amazon-flipkart", "food-grocery"],
    joiningFee: 500,
    annualFee: 500,
    feeLabel: "₹500 + GST",
    feeWaiver: "Waived on ₹3,50,000 annual spend",
    headlineReward: "5% Unlimited Cashback on Flipkart",
    rewardRateOnline: 0.05,
    monthlyCapInr: null,
    bestForStores: [
      { name: "Flipkart", slug: "flipkart" },
      { name: "Myntra", slug: "myntra" },
      { name: "Swiggy", slug: "swiggy" },
    ],
    pros: [
      "5% cashback directly to card statement on Flipkart & Cleartrip",
      "4% cashback on preferred partners including Swiggy, Cult.fit, PVR, and Uber",
      "Strong everyday companion for Flipkart Plus shoppers",
    ],
    watchouts: [
      "Annual fee waiver threshold increased to ₹3.5L",
      "Standard 1% base rate on non-partner websites",
    ],
    applyUrl:
      process.env.NEXT_PUBLIC_CARD_URL_FLIPKART_AXIS ||
      "https://www.axisbank.com/retail/cards/credit-card/flipkart-axisbank-credit-card",
    accentFrom: "#2563eb",
    accentTo: "#1e1b4b",
  },
  {
    id: "hdfc-millennia",
    name: "HDFC Bank Millennia Credit Card",
    issuer: "HDFC Bank",
    bankSlug: "hdfc",
    badge: "Best Core Sale Card",
    tagline: "Core HDFC card eligible for 10% festive instant discounts PLUS 5% cashback on 10 top brands.",
    categoryTags: ["sale-discounts", "all-rounder"],
    joiningFee: 1000,
    annualFee: 1000,
    feeLabel: "₹1,000 + GST",
    feeWaiver: "Waived on ₹1,00,000 annual spend",
    headlineReward: "5% Top Brands + 10% Core Sale Eligibility",
    rewardRateOnline: 0.05,
    monthlyCapInr: 1000,
    bestForStores: [
      { name: "Amazon India", slug: "amazon" },
      { name: "Croma Retail", slug: "croma-retail" },
      { name: "Myntra", slug: "myntra" },
      { name: "Tata Cliq", slug: "tata-cliq" },
    ],
    pros: [
      "Qualifies for core HDFC 10% instant discount banners on Amazon, Croma, Apple & MakeMyTrip",
      "Low ₹1L annual spend waiver makes it effectively free for regular online shoppers",
      "5% cashback on Amazon, Flipkart, Myntra, Swiggy, Zomato, BookMyShow, and Tata CLiQ",
    ],
    watchouts: [
      "5% CashPoints capped at ₹1,000/month (₹20,000 spend)",
      "₹50 + GST redemption fee when converting CashPoints to statement cash",
    ],
    applyUrl:
      process.env.NEXT_PUBLIC_CARD_URL_HDFC_MILLENNIA ||
      "https://www.hdfcbank.com/personal/pay/cards/millennia-cards/millennia-cc-new",
    accentFrom: "#0f172a",
    accentTo: "#312e81",
  },
  {
    id: "sbi-simplyclick",
    name: "SBI SimplyCLICK Credit Card",
    issuer: "SBI Card",
    bankSlug: "sbi",
    badge: "Best Festive Instant Offer Card",
    tagline: "Core SBI card that unlocks 10% instant discounts across Amazon, AJIO, Klook, and festive sales.",
    categoryTags: ["sale-discounts", "amazon-flipkart"],
    joiningFee: 499,
    annualFee: 499,
    feeLabel: "₹499 + GST",
    feeWaiver: "Waived on ₹1,00,000 annual spend",
    headlineReward: "10% Core SBI Sale Eligibility + 10X Partner Rewards",
    rewardRateOnline: 0.025,
    monthlyCapInr: 2500,
    bestForStores: [
      { name: "Amazon India", slug: "amazon" },
      { name: "Klook", slug: "klook" },
      { name: "AJIO", slug: "ajio" },
      { name: "Zomato", slug: "zomato" },
    ],
    pros: [
      "Eligible for virtually every SBI 10% instant sale discount (Great Indian Festival, Black Friday, Klook SBICKLOOK20)",
      "₹500 Amazon gift card welcome benefit offsets the first-year joining fee",
      "Easy ₹1L annual fee waiver + Cleartrip/Yatra milestone vouchers",
    ],
    watchouts: [
      "Base online reward rate (~2.5% on exclusive partners) is lower than SBI Cashback outside sales",
    ],
    applyUrl:
      process.env.NEXT_PUBLIC_CARD_URL_SBI_SIMPLYCLICK ||
      "https://www.sbicard.com/en/personal/credit-cards/shopping/simplyclick-sbi-card.page",
    accentFrom: "#0284c7",
    accentTo: "#0f172a",
  },
  {
    id: "kotak-league",
    name: "Kotak League Platinum / Core Cards",
    issuer: "Kotak Mahindra Bank",
    bankSlug: "kotak",
    badge: "Best Fashion Sale Partner",
    tagline: "Frequent 10% instant discounts on Myntra EORS and Flipkart fashion sales with low fee.",
    categoryTags: ["sale-discounts", "lifetime-free"],
    joiningFee: 0,
    annualFee: 500,
    feeLabel: "₹0 – ₹500 (Often LTF)",
    feeWaiver: "Waived on ₹50,000 annual spend",
    headlineReward: "10% Instant Off on Myntra & Flipkart Sales",
    rewardRateOnline: 0.02,
    monthlyCapInr: 1500,
    bestForStores: [
      { name: "Myntra", slug: "myntra" },
      { name: "Flipkart", slug: "flipkart" },
    ],
    pros: [
      "Core partner for Myntra End of Reason Sale (10% instant off up to ₹1,000)",
      "Very easy ₹50,000 spend waiver or lifetime-free promotional eligibility",
    ],
    watchouts: [
      "Lower everyday reward rate outside instant bank discount campaigns",
    ],
    applyUrl:
      process.env.NEXT_PUBLIC_CARD_URL_KOTAK ||
      "https://www.kotak.com/en/personal-banking/cards/credit-cards.html",
    accentFrom: "#dc2626",
    accentTo: "#1e293b",
  },
  {
    id: "au-lit",
    name: "AU Small Finance Bank LIT Credit Card",
    issuer: "AU Small Finance Bank",
    bankSlug: "au-bank",
    badge: "Customizable Lifetime Free",
    tagline: "Lifetime free modular card with AU Bank 10% instant offers on Nykaa, dining, and shopping.",
    categoryTags: ["lifetime-free", "sale-discounts"],
    joiningFee: 0,
    annualFee: 0,
    feeLabel: "₹0 (Lifetime Free Base)",
    feeWaiver: "Lifetime Free — pay only for optional 90-day feature packs",
    headlineReward: "Lifetime Free + Up to 5% Custom Cashback Packs",
    rewardRateOnline: 0.03,
    monthlyCapInr: 1500,
    bestForStores: [
      { name: "Nykaa Beauty", slug: "nykaa-beauty" },
    ],
    pros: [
      "Lifetime free core card that unlocks AU Bank 10% instant offers on Nykaa & partner apps",
      "Switch on 5% dining/travel/grocery cashback packs only for quarters when you spend heavily",
    ],
    watchouts: [
      "Optional booster feature packs carry a small 90-day activation fee if toggled on",
    ],
    applyUrl:
      process.env.NEXT_PUBLIC_CARD_URL_AU_LIT ||
      "https://www.aubank.in/personal-banking/credit-cards/lit-credit-card",
    accentFrom: "#7c3aed",
    accentTo: "#3b0764",
  },
  {
    id: "federal-scapia",
    name: "Scapia Federal Bank Credit Card",
    issuer: "Federal Bank",
    bankSlug: "federal-bank",
    badge: "Best Zero-Forex Travel Card",
    tagline: "Lifetime Free card with 0% forex markup on Trip.com & international bookings plus unlimited domestic lounge access.",
    categoryTags: ["lifetime-free", "all-rounder"],
    joiningFee: 0,
    annualFee: 0,
    feeLabel: "₹0 (Lifetime Free)",
    feeWaiver: "Lifetime Free — zero joining or annual fee",
    headlineReward: "0% Forex Markup + 10% Travel Rewards",
    rewardRateOnline: 0.04,
    monthlyCapInr: null,
    bestForStores: [
      { name: "Trip.com", slug: "tripcom" },
      { name: "Klook", slug: "klook" },
      { name: "MakeMyTrip", slug: "makemytrip-hotels" },
      { name: "Air India", slug: "air-india" },
    ],
    pros: [
      "Zero forex markup fees (saves 3.5% + GST vs standard cards) on international hotels & flights",
      "10% rewards on online spends & 20% rewards on travel booked through Scapia",
      "Unlimited domestic airport lounge access on ₹10,000+ monthly Visa spend",
    ],
    watchouts: [
      "Reward points redeem primarily within the Scapia travel ecosystem",
    ],
    applyUrl:
      process.env.NEXT_PUBLIC_CARD_URL_SCAPIA ||
      "https://apply.scapia.cards/landing_page",
    accentFrom: "#ec4899",
    accentTo: "#4c1d95",
  },
  {
    id: "tata-neu-hdfc",
    name: "Tata Neu Plus / Infinity HDFC Card",
    issuer: "HDFC Bank",
    bankSlug: "hdfc",
    badge: "Best Tata CLiQ & Croma Card",
    tagline: "Earn 2%–5% base Tata NeuCoins plus up to 5% bonus NeuCoins on Tata CLiQ, Croma, Air India & BigBasket.",
    categoryTags: ["all-rounder", "sale-discounts"],
    joiningFee: 499,
    annualFee: 499,
    feeLabel: "₹499 – ₹1,499 + GST",
    feeWaiver: "Waived on ₹1,00,000–₹3,00,000 annual spend",
    headlineReward: "Up to 10% Back as NeuCoins on Tata Brands",
    rewardRateOnline: 0.05,
    monthlyCapInr: null,
    bestForStores: [
      { name: "Tata CLiQ", slug: "tata-cliq" },
      { name: "Croma Retail", slug: "croma-retail" },
      { name: "Air India", slug: "air-india" },
    ],
    pros: [
      "1 NeuCoin = ₹1 redeemable directly across Croma, Tata CLiQ, BigBasket, and Air India",
      "Up to 1.5% back on UPI payments via RuPay variant",
      "Zero-hassle digital onboarding with instant approval checks",
    ],
    watchouts: [
      "Highest 10% total earn applies specifically via Tata Neu app checkouts",
    ],
    applyUrl:
      process.env.NEXT_PUBLIC_CARD_URL_TATA_NEU ||
      "https://www.tataneu.com/creditcard/",
    accentFrom: "#7e22ce",
    accentTo: "#0f172a",
  },
];

export function getCardApplyOutUrl(card: IndianShoppingCard, source: string): string {
  return `/out?url=${encodeURIComponent(card.applyUrl)}&source=${encodeURIComponent(source)}&storeId=${encodeURIComponent(card.id)}&type=card`;
}

export function getCardsByBankSlug(bankSlug: string): IndianShoppingCard[] {
  return INDIAN_SHOPPING_CARDS.filter((c) => c.bankSlug === bankSlug);
}
