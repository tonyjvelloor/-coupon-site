import { TRIPCOM_DIRECT_LINKS } from "@/lib/coupon-ranking";

export const TRIPCOM_STORE_ID = "77b74c5a-6b4b-49ad-8dcd-7ede07908e07";

export interface ShortlistHotel {
    id: string;
    name: string;
    btsStation: string;
    area: string;
    bestFor: string;
    whyPick: string;
    tradeOff: string;
    /**
     * Uses CouponHub's verified Trip.com Hotels URL until a property-specific URL
     * is generated in Trip.com's Affiliate Link tool.
     */
    bookingUrl: string;
    placementTag: string;
    ctaLabel: string;
}

export const BANGKOK_BTS_HOTELS: ShortlistHotel[] = [
    {
        id: "gcp-terminal-21",
        name: "Grande Centre Point Hotel Terminal 21",
        btsStation: "Asok BTS & Sukhumvit MRT Interchange",
        area: "Asok / Sukhumvit 21",
        bestFor: "First-time visitors wanting zero cab stress",
        whyPick:
            "Direct indoor skybridge connection into Terminal 21 mall (home to Pier 21 budget food court) and both BTS Skytrain + MRT Blue Line platforms.",
        tradeOff:
            "Pricier nightly rate than side-soi boutique stays, and the shared mall elevator lobby gets busy in the evenings.",
        bookingUrl: TRIPCOM_DIRECT_LINKS.hotels,
        placementTag: "bangkok-shortlist-gcp-terminal21",
        ctaLabel: "Check prices for your dates",
    },
    {
        id: "novotel-siam-square",
        name: "Novotel Bangkok on Siam Square",
        btsStation: "Siam BTS Interchange (2-min walk)",
        area: "Siam Square",
        bestFor: "Mall shopping + central Silom/Sukhumvit transfers",
        whyPick:
            "Sits directly inside Siam Square steps from Siam BTS interchange (the only station connecting both BTS lines), Siam Paragon, and MBK Center.",
        tradeOff:
            "Rooms follow a compact business-hotel footprint, and street noise around Siam Square runs lively late on weekends.",
        bookingUrl: TRIPCOM_DIRECT_LINKS.hotels,
        placementTag: "bangkok-shortlist-novotel-siam",
        ctaLabel: "Check prices for your dates",
    },
    {
        id: "holiday-inn-chidlom",
        name: "Holiday Inn Bangkok",
        btsStation: "Chit Lom BTS (Skywalk outside hotel)",
        area: "Ratchaprasong / Chit Lom",
        bestFor: "Indian families & predictable chain comfort",
        whyPick:
            "Directly opposite CentralwOrld and the Erawan Shrine with kid-friendly twin/connecting rooms and predictable InterContinental group service.",
        tradeOff:
            "Served only by the BTS Sukhumvit Line at Chit Lom (a short skywalk west to Siam is required for Silom Line transfers).",
        bookingUrl: TRIPCOM_DIRECT_LINKS.hotels,
        placementTag: "bangkok-shortlist-holidayinn-chidlom",
        ctaLabel: "Check prices for your dates",
    },
    {
        id: "solaria-nishitetsu-asok",
        name: "Solaria Nishitetsu Hotel Bangkok",
        btsStation: "Asok BTS (Skywalk-adjacent)",
        area: "Asok / Sukhumvit 14",
        bestFor: "Clean Japanese-style comfort near Asok junction",
        whyPick:
            "Modern Japanese hospitality directly beside Asok BTS exit, giving dual BTS/MRT access in a quieter building than mall-attached towers.",
        tradeOff:
            "Standard rooms are noticeably tighter for large multi-bag family luggage compared with older Sukhumvit hotels.",
        bookingUrl: TRIPCOM_DIRECT_LINKS.hotels,
        placementTag: "bangkok-shortlist-solaria-asok",
        ctaLabel: "Check prices for your dates",
    },
    {
        id: "skyview-phrom-phong",
        name: "SKYVIEW Hotel Bangkok",
        btsStation: "Phrom Phong BTS (Steps away)",
        area: "Phrom Phong / Sukhumvit 24",
        bestFor: "Young couples & upscale dining without Soi Nana crowds",
        whyPick:
            "Steps from Phrom Phong BTS, EmQuartier/Emporium malls, and Benjakitti Park, featuring a 32nd-floor rooftop pool and calmer neighbourhood streets.",
        tradeOff:
            "Two stops east of Asok and less nightlife-heavy right outside the door—requires quick BTS hops back toward Siam.",
        bookingUrl: TRIPCOM_DIRECT_LINKS.hotels,
        placementTag: "bangkok-shortlist-skyview-phromphong",
        ctaLabel: "Check prices for your dates",
    },
];

export const BANGKOK_FOLLOW_ONS = [
    {
        title: "Late arrival at Suvarnabhumi (BKK) or Don Mueang (DMK)?",
        summary: "Skip midnight taxi haggling after long flights from India by pre-booking a fixed-fare airport pickup to your Sukhumvit or Siam hotel.",
        ctaLabel: "Book an airport transfer",
        url: TRIPCOM_DIRECT_LINKS.airport_transfers,
        placementTag: "bangkok-followup-airport-transfer",
    },
    {
        title: "Travelling with family or booking day tours?",
        summary: "Compare Bangkok attraction tickets (Chao Phraya dinner cruises, SEA LIFE Ocean World, Safari World & skydecks) alongside your hotel dates.",
        ctaLabel: "Compare attraction tickets",
        url: TRIPCOM_DIRECT_LINKS.attractions_and_tours,
        placementTag: "bangkok-followup-attraction-tickets",
    },
];
