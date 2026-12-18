import { NextRequest, NextResponse, after } from "next/server";
import { prisma } from "@/lib/db";
import { detectAffiliateProvider, monetizeAffiliateUrl } from "@/lib/coupon-ranking";
import crypto from "crypto";

export const dynamic = "force-dynamic";

async function logOutboundClick(params: {
    subid: string;
    storeId: string | null;
    couponId: string | null;
    affiliateUrl: string;
    source?: string | null;
    sessionId?: string;
    gclid?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    landingPage?: string;
}) {
    try {
        const { subid, storeId, couponId, affiliateUrl, source, sessionId, gclid, utmSource, utmMedium, utmCampaign, landingPage } = params;
        const ops: Promise<any>[] = [];

        if (couponId && !couponId.startsWith("fb-")) {
            ops.push(
                prisma.coupon
                    .update({
                        where: { id: couponId },
                        data: { clicks: { increment: 1 }, totalClicks: { increment: 1 } },
                    })
                    .catch(() => {})
            );
        }

        if (storeId && !storeId.startsWith("fb-")) {
            ops.push(
                prisma.store
                    .update({
                        where: { id: storeId },
                        data: { clicks: { increment: 1 } },
                    })
                    .catch(() => {})
            );

            ops.push(
                (async () => {
                    let dbSessionId: string | null = null;
                    if (sessionId) {
                        const session = await prisma.clickSession.upsert({
                            where: { sessionId },
                            update: {},
                            create: {
                                sessionId,
                                gclid: gclid || null,
                                utmSource: utmSource || null,
                                utmMedium: utmMedium || null,
                                utmCampaign: utmCampaign || null,
                                landingPage: landingPage || null,
                                device: "unknown",
                            },
                        });
                        dbSessionId = session.sessionId;
                    }

                    const provider = detectAffiliateProvider(affiliateUrl);
                    const cleanSource = source ? source.replace(/[^a-z0-9_:-]/gi, "").slice(0, 64) : null;
                    const redirectMode =
                        provider === "tripcom_direct"
                            ? cleanSource
                                ? cleanSource.startsWith("tripcom_direct:")
                                    ? cleanSource
                                    : `tripcom_direct:${cleanSource}`
                                : "tripcom_direct:redirect"
                            : cleanSource || "INSTANT";
                    await prisma.outboundEvent.create({
                        data: {
                            id: subid,
                            subid,
                            clickSessionId: dbSessionId,
                            merchantId: storeId,
                            couponId: couponId && !couponId.startsWith("fb-") ? couponId : null,
                            redirectMode,
                            affiliateUrl,
                            status: "SUCCESS",
                        },
                    });
                })().catch(() => {})
            );
        }

        await Promise.all(ops);
    } catch (error) {
        console.error("[/out] Failed to log outbound event:", error);
    }
}

/**
 * Zero-DB-blocking HTTP 302 outbound redirect handler.
 * Computes the monetized affiliate URL synchronously (<1ms), returns 302 immediately,
 * and logs click attribution asynchronously after the response flushes.
 */
export async function GET(request: NextRequest) {
    const sp = request.nextUrl.searchParams;
    const rawUrl = sp.get("url");
    const storeIdRaw = sp.get("storeId");
    const storeId = storeIdRaw && storeIdRaw !== "none" ? storeIdRaw : null;
    const couponId = sp.get("couponId");
    const source = sp.get("source");

    const subid = crypto.randomUUID();
    const finalUrl = rawUrl ? monetizeAffiliateUrl(rawUrl, subid) : null;

    if (!rawUrl || !finalUrl) {
        return NextResponse.redirect(new URL("/stores", request.url), { status: 302 });
    }

    if (storeId || couponId) {
        const sessionData = {
            sessionId: request.cookies.get("ch_session_id")?.value,
            gclid: request.cookies.get("ch_gclid")?.value,
            utmSource: request.cookies.get("ch_utm_source")?.value,
            utmMedium: request.cookies.get("ch_utm_medium")?.value,
            utmCampaign: request.cookies.get("ch_utm_campaign")?.value,
            landingPage: request.cookies.get("ch_landing_page")?.value,
        };
        after(() =>
            logOutboundClick({
                subid,
                storeId,
                couponId,
                affiliateUrl: finalUrl,
                source,
                ...sessionData,
            })
        );
    }

    return NextResponse.redirect(finalUrl, {
        status: 302,
        headers: {
            "Cache-Control": "no-store, no-cache, must-revalidate",
            "X-Robots-Tag": "noindex, nofollow",
        },
    });
}
