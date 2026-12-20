import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getSiteUrl, isStoreSubpageIndexable } from "@/lib/seo-utils";
import { getFallbackMerchantBySlug } from "@/lib/fallback-catalog";

export const revalidate = 43200;

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    let store: any = null;
    try {
        store = await prisma.store.findUnique({
            where: { slug, isActive: true },
            include: { storeContents: { where: { type: "RETURNS" } } },
        });
    } catch {
        const fb = getFallbackMerchantBySlug(slug);
        if (fb) store = { ...fb, storeContents: fb.contents };
    }

    if (!store) return { title: "Store Not Found" };

    const siteUrl = getSiteUrl();
    const ogTitle = `${store.name} Return Policy & Refunds`;
    const returnsContent = store.storeContents.find((c: any) => c.type === "RETURNS")?.content;
    const isIndexable = isStoreSubpageIndexable(store.activeOfferCount, returnsContent);
    
    return {
        title: ogTitle,
        description: `Everything you need to know about ${store.name} return policies, refund timelines, and exchange rules.`,
        robots: { index: isIndexable, follow: true },
        alternates: {
            canonical: `${siteUrl}/stores/${store.slug}/returns`,
        }
    };
}

export default async function StoreReturnsPage({ params }: PageProps) {
    const { slug } = await params;

    let store: any = null;
    try {
        store = await prisma.store.findUnique({
            where: { slug, isActive: true },
            include: { storeContents: true },
        });
    } catch {
        const fb = getFallbackMerchantBySlug(slug);
        if (fb) store = { ...fb, storeContents: fb.contents };
    }

    if (!store) notFound();

    const rawReturns = store.storeContents.find((c: any) => c.type === 'RETURNS')?.content;
    const returnsContent = rawReturns ? rawReturns.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : null;
    
    if (!returnsContent) {
        return (
            <div className="py-12 text-center bg-gray-50 rounded-xl">
                <p className="text-gray-500">Return policy details are not available for {store.name} at this time.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="bg-white rounded-xl border border-gray-200 p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">{store.name} Return Policy</h2>
                <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
                    {returnsContent}
                </div>
            </div>
        </div>
    );
}
