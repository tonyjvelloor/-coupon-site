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
        bookingUrl:
            "https://www.trip.com/hotels/bangkok-hotel-detail-701868/grande-centre-point-hotel-terminal21/?Allianceid=11770361&SID=338745639&trip_sub1=couponhub-bkk-terminal21&trip_sub3=D22377021",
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
        bookingUrl:
            "https://www.trip.com/hotels/bangkok-hotel-detail-1497031/novotel-bangkok-on-siam-square/?Allianceid=11770361&SID=338745639&trip_sub1=couponhub-bkk-novotel-siam&trip_sub3=D22377035",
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
        bookingUrl:
            "https://www.trip.com/hotels/bangkok-hotel-detail-1306382/holiday-inn-bangkok-by-ihg/?Allianceid=11770361&SID=338745639&trip_sub1=couponhub-bkk-holiday-inn&trip_sub3=D22377035",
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
        bookingUrl:
            "https://www.trip.com/hotels/bangkok-hotel-detail-56161658/solaria-nishitetsu-hotel-bangkok/?Allianceid=11770361&SID=338745639&trip_sub1=couponhub-bkk-solaria&trip_sub3=D22377035",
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
        bookingUrl:
            "https://www.trip.com/hotels/bangkok-hotel-detail-4661916/compass-skyview-hotel-bangkok/?Allianceid=11770361&SID=338745639&trip_sub1=couponhub-bkk-skyview&trip_sub3=D22377035",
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

export const DUBAI_METRO_HOTELS: ShortlistHotel[] = [
    {
        id: "roplex-downtown-dubai",
        name: "Rove Downtown Dubai",
        btsStation: "Burj Khalifa / Dubai Mall Metro (10-min walk)",
        area: "Downtown Dubai",
        bestFor: "First-time visitors wanting Burj Khalifa views without luxury resort rates",
        whyPick:
            "Consistent mid-range pricing within walking distance of Dubai Mall and Burj Khalifa Metro station, plus shuttle drops to Kite Beach.",
        tradeOff:
            "Compact boutique rooms (about 26 sqm) fill up fast during December–March peak winter weeks.",
        bookingUrl:
            "https://www.trip.com/hotels/dubai-hotel-detail-4978346/rove-downtown-dubai/?Allianceid=11770361&SID=338745639&trip_sub1=couponhub-dxb-rove&trip_sub3=D22377035",
        placementTag: "dubai-shortlist-rove-downtown",
        ctaLabel: "Check prices for your dates",
    },
    {
        id: "novotel-bur-dubai",
        name: "Novotel Bur Dubai",
        btsStation: "Dubai Healthcare City Metro (5-min walk)",
        area: "Bur Dubai / Oud Metha",
        bestFor: "Families prioritizing Green Line Metro access & Indian dining nearby",
        whyPick:
            "Larger family rooms near Oud Metha / Karama Indian vegetarian restaurants and a quick 15-minute ride from DXB Airport.",
        tradeOff:
            "Located east of Downtown, so Marina and Palm Jumeirah attractions require ~35–40 minutes by Metro.",
        bookingUrl:
            "https://www.trip.com/hotels/dubai-hotel-detail-41630913/novotel-bur-dubai/?Allianceid=11770361&SID=338745639&trip_sub1=couponhub-dxb-novotel-bur&trip_sub3=D22377035",
        placementTag: "dubai-shortlist-novotel-burdubai",
        ctaLabel: "Check prices for your dates",
    },
    {
        id: "holiday-inn-express-internet-city",
        name: "Holiday Inn Express Dubai Internet City",
        btsStation: "Dubai Internet City Metro (6-min walk)",
        area: "Barsha Heights / Internet City",
        bestFor: "Budget-smart couples & Mall of the Emirates access",
        whyPick:
            "Usually includes complimentary breakfast and sits directly along Red Line Metro between Mall of the Emirates and Dubai Marina.",
        tradeOff:
            "Business-park surroundings with less evening street-level bustle than Marina Walk or Downtown Boulevard.",
        bookingUrl:
            "https://www.trip.com/hotels/dubai-hotel-detail-2196241/holiday-inn-express-dubai-internet-city-by-ihg/?Allianceid=11770361&SID=338745639&trip_sub1=couponhub-dxb-hiex-dic&trip_sub3=D22377035",
        placementTag: "dubai-shortlist-hiex-dic",
        ctaLabel: "Check prices for your dates",
    },
    {
        id: "millennium-place-marina",
        name: "Millennium Place Marina",
        btsStation: "DMCC Metro Interchange (2-min walk)",
        area: "Dubai Marina",
        bestFor: "Evening promenade walks, dhow cruises & JBR beach access",
        whyPick:
            "Steps from DMCC Metro (Red Line + Tram connection to JBR and Palm Monorail gateway) with clean modern rooms.",
        tradeOff:
            "Longer 35-minute airport ride from DXB compared with Bur Dubai or Deira stays.",
        bookingUrl:
            "https://www.trip.com/hotels/dubai-hotel-detail-37499010/millennium-place-marina/?Allianceid=11770361&SID=338745639&trip_sub1=couponhub-dxb-millennium&trip_sub3=D22377056",
        placementTag: "dubai-shortlist-millennium-marina",
        ctaLabel: "Check prices for your dates",
    },
    {
        id: "al-seef-heritage-deira",
        name: "Canopy by Hilton Dubai Al Seef",
        btsStation: "BurJuman Metro Interchange (12-min walk / Red + Green)",
        area: "Al Seef / Dubai Creek",
        bestFor: "Scenic Creek views near the Red + Green Metro hub",
        whyPick:
            "Sits on the Al Seef waterfront promenade near BurJuman dual-line interchange and old Gold/Spice Souk abra crossings.",
        tradeOff:
            "Short walk or taxi needed to reach BurJuman Metro during hot afternoon hours.",
        bookingUrl:
            "https://www.trip.com/hotels/dubai-hotel-detail-15942198/zabeel-house-al-seef-by-jumeirah/?Allianceid=11770361&SID=338745639&trip_sub1=couponhub-dxb-canopy&trip_sub3=D22377056",
        placementTag: "dubai-shortlist-canopy-alseef",
        ctaLabel: "Check prices for your dates",
    },
];

export const DUBAI_FOLLOW_ONS = [
    {
        title: "Landing late at Dubai International (DXB Terminals 1, 2 or 3)?",
        summary: "Dubai Metro pauses overnight—lock a fixed-fare private sedan or family MPV pickup before flying in from India.",
        ctaLabel: "Book an airport transfer",
        url: TRIPCOM_DIRECT_LINKS.airport_transfers,
        placementTag: "dubai-followup-airport-transfer",
    },
    {
        title: "Booking Burj Khalifa, Museum of the Future & Desert Safari?",
        summary: "Check timed-entry availability and multi-attraction bundle rates once your Metro-adjacent hotel dates are locked.",
        ctaLabel: "Compare attraction tickets",
        url: TRIPCOM_DIRECT_LINKS.attractions_and_tours,
        placementTag: "dubai-followup-attraction-tickets",
    },
];

export const SINGAPORE_MRT_HOTELS: ShortlistHotel[] = [
    {
        id: "hotel-g-singapore-bugis",
        name: "Village Hotel Bugis by Far East Hospitality",
        btsStation: "Bugis MRT Interchange (3-min walk / EW & DT Lines)",
        area: "Bugis / Arab Street",
        bestFor: "Indian families needing larger rooms near halal & Indian vegetarian spots",
        whyPick:
            "Larger 32+ sqm family-friendly rooms right beside Bugis MRT interchange, walkable to Kampong Glam and a quick 2-stop ride to Little India.",
        tradeOff:
            "Slightly older classic tower interiors compared with newer compact boutique properties along Bugis Street.",
        bookingUrl: TRIPCOM_DIRECT_LINKS.hotels,
        placementTag: "singapore-shortlist-village-bugis",
        ctaLabel: "Check prices for your dates",
    },
    {
        id: "parkroyal-clarke-quay-robertson",
        name: "Paradox Singapore Merchant Court at Clarke Quay",
        btsStation: "Clarke Quay MRT (2-min walk / Purple Line)",
        area: "Clarke Quay / Singapore River",
        bestFor: "Central river walks & effortless Sentosa / Chinatown transfers",
        whyPick:
            "Two-minute walk from Clarke Quay MRT (one direct Purple Line hop down to HarbourFront for Sentosa) plus a large resort pool overlooking the river.",
        tradeOff:
            "Resort-style rates price above compact downtown business hotels during school holidays.",
        bookingUrl: TRIPCOM_DIRECT_LINKS.hotels,
        placementTag: "singapore-shortlist-paradox-clarkequay",
        ctaLabel: "Check prices for your dates",
    },
    {
        id: "peninsula-excelsior-cityhall",
        name: "Peninsula Excelsior Singapore, A Wyndham Hotel",
        btsStation: "City Hall MRT Interchange (4-min walk / NS & EW Lines)",
        area: "City Hall / Civic District",
        bestFor: "Walking to Merlion Park, Marina Bay Sands waterfront & Fort Canning",
        whyPick:
            "Prime dual-line City Hall MRT hub with direct walks to Funan Mall, Marina Bay boardwalk, and quick rail access straight from Changi Airport.",
        tradeOff:
            "Rooms facing the street side sit close to urban traffic; ask for higher Marina-facing floors when available.",
        bookingUrl: TRIPCOM_DIRECT_LINKS.hotels,
        placementTag: "singapore-shortlist-peninsula-cityhall",
        ctaLabel: "Check prices for your dates",
    },
    {
        id: "holiday-inn-little-india-farrer",
        name: "Park Hotel Farrer Park",
        btsStation: "Farrer Park MRT Exit (Steps outside / NE Line)",
        area: "Farrer Park / Little India",
        bestFor: "Zero-effort Indian vegetarian dining & Mustafa Centre access",
        whyPick:
            "Built directly over Farrer Park MRT exit next to City Square Mall and minutes from Little India's pure-veg and South/North Indian restaurants.",
        tradeOff:
            "Compact loft-style rooms prioritize transit convenience over sprawling floor space.",
        bookingUrl: TRIPCOM_DIRECT_LINKS.hotels,
        placementTag: "singapore-shortlist-park-farrer",
        ctaLabel: "Check prices for your dates",
    },
    {
        id: "jen-orchardgateway-somerset",
        name: "JEN Singapore Orchardgateway by Shangri-La",
        btsStation: "Somerset MRT (Indoor elevator access / NS Line)",
        area: "Orchard Road",
        bestFor: "Shoppers wanting indoor MRT access & rooftop infinity pool",
        whyPick:
            "Direct indoor link into Somerset MRT and Orchardgateway mall—stay completely dry during sudden tropical afternoon rainstorms.",
        tradeOff:
            "Premium Orchard pricing means fewer budget dining stalls right downstairs compared with Bugis or Little India.",
        bookingUrl: TRIPCOM_DIRECT_LINKS.hotels,
        placementTag: "singapore-shortlist-jen-orchard",
        ctaLabel: "Check prices for your dates",
    },
];

export const SINGAPORE_FOLLOW_ONS = [
    {
        title: "Landing at Changi Airport (SIN Terminals 1–4) after midnight?",
        summary: "Changi MRT pauses late overnight—pre-book a fixed-rate private transfer directly to Bugis, Orchard, or Clarke Quay without midnight surge fees.",
        ctaLabel: "Book an airport transfer",
        url: TRIPCOM_DIRECT_LINKS.airport_transfers,
        placementTag: "singapore-followup-airport-transfer",
    },
    {
        title: "Booking Universal Studios Singapore, Night Safari & Gardens by the Bay?",
        summary: "Compare timed-entry theme park tickets and bundle passes once your MRT hotel dates are confirmed.",
        ctaLabel: "Compare attraction tickets",
        url: TRIPCOM_DIRECT_LINKS.attractions_and_tours,
        placementTag: "singapore-followup-attraction-tickets",
    },
];
