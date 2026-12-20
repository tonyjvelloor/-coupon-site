import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import {
  TRIPCOM_APPROVED_ALLIANCE_ID,
  TRIPCOM_APPROVED_SITE_ID,
  TRIPCOM_DIRECT_HOTELS_URL,
  TRIPCOM_DIRECT_LINKS,
  detectAffiliateProvider,
  formatDiscountBadge,
  isApprovedDirectTripUrl,
  monetizeAffiliateUrl,
} from "../src/lib/coupon-ranking";
import { resolveDirectAffiliateUrl } from "../src/lib/outbound";
import { BANGKOK_BTS_HOTELS, DUBAI_METRO_HOTELS, SINGAPORE_MRT_HOTELS } from "../src/lib/travel-shortlists";
import { getFallbackCouponsByStoreSlug, getFallbackMerchantBySlug } from "../src/lib/fallback-catalog";
import { GET as outRedirectHandler } from "../src/app/out/route";

async function runTests() {
  const verifiedUrl = TRIPCOM_DIRECT_HOTELS_URL;

  // 1. Direct Trip.com recognizer checks
  assert.equal(isApprovedDirectTripUrl(verifiedUrl), true, "Official Trip.com Hotels URL must be recognized");
  assert.equal(
    isApprovedDirectTripUrl(
      `https://uk.trip.com/hotels?Allianceid=${TRIPCOM_APPROVED_ALLIANCE_ID}&SID=${TRIPCOM_APPROVED_SITE_ID}&trip_sub1=uk-hotels`
    ),
    true,
    "Approved .trip.com subdomain with expected Allianceid & SID must be recognized"
  );
  assert.equal(
    isApprovedDirectTripUrl(
      `https://trip.com/hotels?Allianceid=${TRIPCOM_APPROVED_ALLIANCE_ID}&SID=${TRIPCOM_APPROVED_SITE_ID}`
    ),
    true,
    "Apex trip.com host with expected Allianceid & SID must be recognized"
  );

  // 1b. Official Dynamic Banner widget URL must pass verbatim without Cuelinks wrapping
  const bannerUrl =
    "https://www.trip.com/partners/widgets/DB22363273?Allianceid=11770361&SID=338745639&trip_sub1=couponhub-bangkok-banner";
  assert.equal(isApprovedDirectTripUrl(bannerUrl), true, "Trip.com DB22363273 widget URL must pass direct check");
  assert.equal(monetizeAffiliateUrl(bannerUrl, "sub_ignored"), bannerUrl, "Widget URL must never wrap in Cuelinks");

  // Security / spoofing / HTTP / untagged negative tests
  assert.equal(
    isApprovedDirectTripUrl(
      `http://www.trip.com/hotels?Allianceid=${TRIPCOM_APPROVED_ALLIANCE_ID}&SID=${TRIPCOM_APPROVED_SITE_ID}`
    ),
    false,
    "Insecure http:// Trip.com URL must NOT pass direct check"
  );
  assert.equal(
    isApprovedDirectTripUrl(
      `https://trip.com.evil.com/hotels?Allianceid=${TRIPCOM_APPROVED_ALLIANCE_ID}&SID=${TRIPCOM_APPROVED_SITE_ID}`
    ),
    false,
    "Spoofed subdomain trip.com.evil.com must NOT match"
  );
  assert.equal(
    isApprovedDirectTripUrl(
      `https://faketrip.com/hotels?Allianceid=${TRIPCOM_APPROVED_ALLIANCE_ID}&SID=${TRIPCOM_APPROVED_SITE_ID}`
    ),
    false,
    "Lookalike domain faketrip.com must NOT match"
  );
  assert.equal(
    isApprovedDirectTripUrl("https://www.trip.com/hotels?Allianceid=1027674&SID=2904979"),
    false,
    "Third-party / different Allianceid & SID must NOT match CouponHub's approved direct IDs"
  );
  assert.equal(
    isApprovedDirectTripUrl("https://www.trip.com/hotels?locale=en-XX"),
    false,
    "Untagged Trip.com URL without Allianceid & SID must NOT match direct bypass"
  );

  // 2. monetizeAffiliateUrl preserves ALL 9 official Trip.com direct links & parameters verbatim
  for (const [key, link] of Object.entries(TRIPCOM_DIRECT_LINKS)) {
    assert.equal(isApprovedDirectTripUrl(link), true, `Approved link '${key}' must be recognized`);
    assert.equal(detectAffiliateProvider(link), "tripcom_direct", `Provider for '${key}' must be tripcom_direct`);

    const directOut = monetizeAffiliateUrl(link, "subid_should_not_appear");
    assert.equal(directOut, link, `monetizeAffiliateUrl must preserve '${key}' verbatim`);
    assert.ok(!directOut?.includes("linksredirect.com"), `Must NOT wrap '${key}' in Cuelinks`);
    assert.ok(!directOut?.includes("subid="), `Must NOT add subid to '${key}'`);
    assert.ok(!directOut?.includes("subid1="), `Must NOT add subid1 to '${key}'`);

    const clientResolved = resolveDirectAffiliateUrl(link, `tripcom-direct-${key}`);
    assert.equal(clientResolved.url, link, `Client resolver must preserve '${key}' verbatim`);
    assert.equal(clientResolved.provider, "tripcom_direct");

    const redirectReq = new NextRequest(
      `https://www.couponhub.store/out?url=${encodeURIComponent(link)}&source=${encodeURIComponent(`placement-${key}`)}`
    );
    const redirectRes = await outRedirectHandler(redirectReq);
    assert.equal(redirectRes.status, 302);
    assert.equal(redirectRes.headers.get("location"), link, `/out redirect must preserve '${key}' verbatim`);
  }

  // 2b. All 15 shortlist hotel bookingUrls across Bangkok, Dubai & Singapore must pass verbatim without Cuelinks wrapping
  const allShortlistHotels = [...BANGKOK_BTS_HOTELS, ...DUBAI_METRO_HOTELS, ...SINGAPORE_MRT_HOTELS];
  assert.equal(allShortlistHotels.length, 15, "Expected 15 property shortlist entries");
  for (const hotel of allShortlistHotels) {
    assert.ok(hotel.bookingUrl.includes("trip.com/hotels"), `Expected Trip.com hotels URL for '${hotel.id}'`);
    assert.equal(isApprovedDirectTripUrl(hotel.bookingUrl), true, `Approved property URL for '${hotel.id}' must match`);
    assert.equal(monetizeAffiliateUrl(hotel.bookingUrl, "subid_ignored"), hotel.bookingUrl);
    const clientResolved = resolveDirectAffiliateUrl(hotel.bookingUrl, hotel.placementTag);
    assert.equal(clientResolved.url, hotel.bookingUrl);
    assert.equal(clientResolved.provider, "tripcom_direct");
    const redirectReq = new NextRequest(
      `https://www.couponhub.store/out?url=${encodeURIComponent(hotel.bookingUrl)}&source=${encodeURIComponent(hotel.placementTag)}`
    );
    const redirectRes = await outRedirectHandler(redirectReq);
    assert.equal(redirectRes.status, 302);
    assert.equal(redirectRes.headers.get("location"), hotel.bookingUrl);
  }

  // 2c. Resilient fallback catalog must always resolve Trip.com store & verified direct offers (prevents 404 on DB quota/timeout)
  const fallbackTripStore = getFallbackMerchantBySlug("tripcom");
  assert.ok(fallbackTripStore, "Fallback catalog must include tripcom so /stores/tripcom never returns 404");
  assert.equal(fallbackTripStore.cashbackRate, null, "Fallback tripcom must not fabricate a cashback claim");
  const fallbackTripCoupons = getFallbackCouponsByStoreSlug("tripcom");
  assert.ok(fallbackTripCoupons.length >= 9, "Fallback tripcom must preserve all 9 direct Trip.com offers");
  for (const fc of fallbackTripCoupons) {
    assert.equal(isApprovedDirectTripUrl(fc.affiliateUrl), true, `Fallback coupon '${fc.id}' must use verified direct Trip.com URL`);
  }

  const directOut = monetizeAffiliateUrl(verifiedUrl, "subid_should_not_appear");
  assert.equal(directOut, verifiedUrl, "monetizeAffiliateUrl must return exact Trip.com direct URL verbatim");
  assert.ok(!directOut?.includes("linksredirect.com"), "Must NOT wrap approved Trip.com URL in Cuelinks");
  assert.ok(!directOut?.includes("subid="), "Must NOT add generic subid parameter");
  assert.ok(!directOut?.includes("subid1="), "Must NOT add generic subid1 parameter");
  assert.ok(directOut?.includes("trip_sub1=couponhub-hotels"), "Must preserve trip_sub1");
  assert.ok(directOut?.includes("trip_sub3=D22362699"), "Must preserve trip_sub3");

  // 3. Client path: resolveDirectAffiliateUrl in src/lib/outbound.ts (both raw and /out?url=... forms)
  const clientDirect = resolveDirectAffiliateUrl(verifiedUrl, "tripcom-direct-hotels");
  assert.equal(clientDirect.url, verifiedUrl, "Client resolver must preserve verified Trip.com URL");
  assert.equal(clientDirect.provider, "tripcom_direct", "Client resolver must classify provider as tripcom_direct");

  const clientFromOut = resolveDirectAffiliateUrl(
    `/out?url=${encodeURIComponent(verifiedUrl)}&storeId=tripcom&source=tripcom-direct-hotels`,
    "tripcom-direct-hotels"
  );
  assert.equal(clientFromOut.url, verifiedUrl, "Client resolver unwrapping /out must preserve verified Trip.com URL");
  assert.equal(clientFromOut.provider, "tripcom_direct");

  // 4. Server /out redirect path: src/app/out/route.ts (without storeId so zero DB calls needed in unit test)
  const req = new NextRequest(
    `https://www.couponhub.store/out?url=${encodeURIComponent(verifiedUrl)}`
  );
  const res = await outRedirectHandler(req);
  assert.equal(res.status, 302, "/out must respond with 302 redirect");
  assert.equal(
    res.headers.get("location"),
    verifiedUrl,
    "/out redirect Location header must preserve exact approved Trip.com URL without Cuelinks wrapping or subid"
  );

  // 5. Unrelated merchants & untagged Trip.com links keep existing Cuelinks behavior
  const untaggedTrip = monetizeAffiliateUrl("https://www.trip.com/hotels?locale=en-XX", "unit_sub_1");
  assert.ok(
    untaggedTrip?.startsWith("https://linksredirect.com/?cid=302299"),
    "Untagged Trip.com URL must still wrap in Cuelinks"
  );
  assert.ok(untaggedTrip?.includes("subid=unit_sub_1"), "Untagged Trip.com link keeps Cuelinks subid");

  const myntraSeeded = monetizeAffiliateUrl("https://www.myntra.com/?subid1=ch-myntra", "unit_sub_2");
  assert.ok(
    myntraSeeded?.startsWith("https://linksredirect.com/?cid=302299"),
    "Direct Myntra placeholder URL must still wrap in Cuelinks"
  );
  assert.ok(!myntraSeeded?.includes("ch-myntra"), "Placeholder subid1=ch-myntra must remain stripped");

  const existingCuelinks =
    "https://linksredirect.com/?cid=302299&source=api&url=https%3A%2F%2Fwww.trip.com%2Fcarhire%2F%3Fchannelid%3D14409";
  const cuelinksOut = monetizeAffiliateUrl(existingCuelinks, "unit_sub_3");
  assert.ok(cuelinksOut?.startsWith("https://linksredirect.com/?cid=302299"), "Cuelinks link must stay Cuelinks");
  assert.ok(cuelinksOut?.includes("subid=unit_sub_3"), "Cuelinks link receives subid");

  // 6. Provider classification separates Direct Trip.com from Cuelinks/CJ/Impact
  assert.equal(detectAffiliateProvider(verifiedUrl), "tripcom_direct");
  assert.equal(detectAffiliateProvider(existingCuelinks), "cuelinks");
  assert.equal(detectAffiliateProvider("https://www.dpbolvw.net/click-123-456"), "cj");
  assert.equal(detectAffiliateProvider("https://sjv.io/c/123/456/789"), "impact");

  // 7. Neutral directory badge test (no fake % off claim)
  assert.equal(formatDiscountBadge("OFFICIAL SITE", "directory", "Browse Trip.com Hotels"), "OFFICIAL SITE");

  console.log("ALL_TRIPCOM_AFFILIATE_TESTS_PASSED");
}

runTests().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
