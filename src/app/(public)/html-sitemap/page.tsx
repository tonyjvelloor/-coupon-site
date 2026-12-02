import { prisma } from "@/lib/db";
import Link from "next/link";
import { Metadata } from "next";
import { getAllBlogPosts } from "@/lib/blog-data";
import { FALLBACK_CATEGORIES, FALLBACK_COLLECTIONS, FALLBACK_STORES } from "@/lib/fallback-catalog";
import { MIN_STORE_OFFERS_FOR_INDEXING } from "@/lib/seo-utils";

export const revalidate = 86400; // 24 hours ISR

export const metadata: Metadata = {
    title: "HTML Sitemap - Explore All Stores, Categories, & Offers",
    description: "Navigate CouponHub easily. Find all active partner stores, categories, curated collections, and editorial guides in one place.",
};

export default async function SitemapPage() {
    const [dbStores, dbCategories, dbCollections, posts] = await Promise.all([
        prisma.store.findMany({
            where: {
                isActive: true,
                OR: [
                    { activeOfferCount: { gte: MIN_STORE_OFFERS_FOR_INDEXING } },
                    { isFeatured: true, activeOfferCount: { gt: 0 } },
                ],
            },
            select: { name: true, slug: true },
            orderBy: { name: 'asc' }
        }).catch(() => []),
        prisma.category.findMany({ where: { isActive: true }, select: { name: true, slug: true }, orderBy: { name: 'asc' } }).catch(() => []),
        prisma.collection.findMany({ where: { isIndexable: true }, select: { name: true, slug: true }, orderBy: { priority: 'desc' } }).catch(() => []),
        getAllBlogPosts().catch(() => [])
    ]);

    const stores = dbStores.length > 0
        ? dbStores
        : FALLBACK_STORES.map((s) => ({ name: s.name, slug: s.slug })).sort((a, b) => a.name.localeCompare(b.name));
    const categories = dbCategories.length > 0
        ? dbCategories
        : FALLBACK_CATEGORIES.map((c) => ({ name: c.name, slug: c.slug })).sort((a, b) => a.name.localeCompare(b.name));
    const collections = dbCollections.length > 0
        ? dbCollections
        : FALLBACK_COLLECTIONS.map((c) => ({ name: c.name, slug: c.slug }));

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Site Map</h1>
            <p className="text-lg text-gray-600 mb-12">
                Explore all active stores, categories, deals, and articles on CouponHub.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {/* Stores */}
                <section>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">Stores A-Z</h2>
                    <ul className="space-y-2">
                        {stores.map(store => (
                            <li key={store.slug}>
                                <Link href={`/stores/${store.slug}`} className="text-violet-600 hover:underline">
                                    {store.name} Coupons
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Categories */}
                <section>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">Shopping Categories</h2>
                    <ul className="space-y-2">
                        {categories.map(cat => (
                            <li key={cat.slug}>
                                <Link href={`/best/${cat.slug}-coupons`} className="text-violet-600 hover:underline">
                                    {cat.name} Coupons
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Collections */}
                <section>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">Curated Offers</h2>
                    <ul className="space-y-2">
                        {collections.map(col => (
                            <li key={col.slug}>
                                <Link href={`/offers/${col.slug}`} className="text-violet-600 hover:underline">
                                    {col.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Blog Posts */}
                <section>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">Recent Articles</h2>
                    <ul className="space-y-2">
                        {posts.map(post => (
                            <li key={post.slug}>
                                <Link href={`/blog/${post.slug}`} className="text-violet-600 hover:underline">
                                    {post.title}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </div>
    );
}
