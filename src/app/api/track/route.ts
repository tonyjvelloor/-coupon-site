import { NextResponse, after } from "next/server";
import { prisma } from "@/lib/db";
import { logger } from "@/lib/logger";
import { detectAffiliateProvider } from "@/lib/coupon-ranking";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { type, id, experiment_id, variant, couponId, storeId, subid, affiliateUrl, source, provider } = body || {};

        if (!id && type !== "outbound") {
            return NextResponse.json({ error: "ID is required" }, { status: 400 });
        }

        if (experiment_id && variant) {
            logger.info({
                type: "experiment_conversion",
                experiment_id,
                variant,
                target_type: type,
                target_id: id,
            });
        }

        if (type === "outbound") {
            const targetCouponId = typeof couponId === "string" && !couponId.startsWith("fb-") ? couponId : null;
            const targetStoreId =
                typeof storeId === "string" && storeId !== "none" && !storeId.startsWith("fb-") ? storeId : null;

            after(async () => {
                try {
                    const ops: Promise<any>[] = [];
                    if (targetCouponId) {
                        ops.push(
                            prisma.coupon
                                .update({
                                    where: { id: targetCouponId },
                                    data: { clicks: { increment: 1 }, totalClicks: { increment: 1 } },
                                })
                                .catch(() => {})
                        );
                    }
                    if (targetStoreId) {
                        ops.push(
                            prisma.store
                                .update({
                                    where: { id: targetStoreId },
                                    data: { clicks: { increment: 1 } },
                                })
                                .catch(() => {})
                        );
                    }
                    if (targetStoreId && subid && affiliateUrl) {
                        const detectedProvider = provider || detectAffiliateProvider(String(affiliateUrl));
                        const rawSource = String(source || "DIRECT");
                        const redirectMode =
                            detectedProvider === "tripcom_direct"
                                ? rawSource.startsWith("tripcom_direct")
                                    ? rawSource
                                    : `tripcom_direct:${rawSource}`
                                : rawSource;
                        ops.push(
                            prisma.outboundEvent
                                .create({
                                    data: {
                                        subid: String(subid),
                                        merchantId: targetStoreId,
                                        couponId: targetCouponId,
                                        redirectMode,
                                        affiliateUrl: String(affiliateUrl),
                                        status: "SUCCESS",
                                    },
                                })
                                .catch(() => {})
                        );
                    }
                    await Promise.all(ops);
                } catch {}
            });

            return NextResponse.json({ success: true });
        }

        if (type === "coupon") {
            if (!String(id).startsWith("fb-")) {
                after(async () => {
                    await prisma.coupon
                        .update({
                            where: { id },
                            data: { clicks: { increment: 1 } },
                        })
                        .catch((err) => console.warn("[api/track] coupon click update skipped:", err));
                });
            }
            return NextResponse.json({ success: true });
        } else if (type === "store") {
            if (!String(id).startsWith("fb-")) {
                after(async () => {
                    await prisma.store
                        .update({
                            where: { id },
                            data: { clicks: { increment: 1 } },
                        })
                        .catch((err) => console.warn("[api/track] store click update skipped:", err));
                });
            }
            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    } catch (error) {
        console.warn("Tracking request error:", error);
        return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }
}
