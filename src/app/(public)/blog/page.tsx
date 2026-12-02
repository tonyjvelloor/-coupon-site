import { getAllBlogPosts, estimateReadMinutes, inferBlogCategory } from "@/lib/blog-data";
import { BlogDirectoryClient, SerializedBlogPost } from "@/components/blog/BlogDirectoryClient";
import Link from "next/link";
import { BookOpen, Calculator, CreditCard, ShieldCheck } from "lucide-react";
import { Metadata } from "next";
import { getSiteUrl } from "@/lib/seo-utils";

export const metadata: Metadata = {
    title: "Consumer Savings Guides, Credit Card Math & Sale Playbooks",
    description:
        "Original Indian shopping research from CouponHub: credit card cashback vs. instant discount calculators, No-Cost EMI GST audits, seasonal sale calendars, and store comparisons.",
    alternates: { canonical: `${getSiteUrl()}/blog` },
};

export const revalidate = 21600; // 6h ISR to minimize Neon Free compute wakeups

export default async function BlogListingPage() {
    const posts = await getAllBlogPosts();
    const siteUrl = getSiteUrl();

    const serialized: SerializedBlogPost[] = posts.map((post) => ({
        id: post.id,
        title: post.title,
        slug: post.slug,
        category: post.category || inferBlogCategory(post.slug, post.title),
        excerpt: post.excerpt,
        seoDescription: post.seoDescription,
        publishedAtIso:
            post.publishedAt instanceof Date
                ? post.publishedAt.toISOString()
                : new Date(post.publishedAt).toISOString(),
        readMinutes: post.readMinutes || estimateReadMinutes(post.content),
        authorName: post.author?.name || "CouponHub Editorial & Savings Lab",
    }));

    return (
        <div className="bg-slate-50/70 dark:bg-slate-950 min-h-screen transition-colors duration-200">
            {/* Editorial Header */}
            <div className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
                    <div className="max-w-3xl mx-auto text-center">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800/60 text-brand-indigo dark:text-indigo-300 text-xs font-bold uppercase tracking-wider mb-5">
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>CouponHub Savings &amp; Consumer Lab</span>
                        </div>
                        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-950 dark:text-white tracking-tight mb-4 leading-tight">
                            Indian Shopping Guides, Credit Card Math &amp; Sale Playbooks
                        </h1>
                        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-7">
                            Original checkout audits, bank instant discount schedules, No-Cost EMI fee traps, and side-by-side store comparisons tested for shoppers in India.
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-semibold">
                            <Link
                                href="/tools/card-vs-cashback-calculator"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 transition-opacity"
                            >
                                <Calculator className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
                                <span>EMI &amp; Card Calculator</span>
                            </Link>
                            <Link
                                href="/tools/card-finder"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:border-brand-indigo/40"
                            >
                                <CreditCard className="w-4 h-4 text-brand-indigo dark:text-indigo-400" />
                                <span>Card Offer Finder</span>
                            </Link>
                            <Link
                                href="/how-we-verify"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:border-emerald-500/40"
                            >
                                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                <span>Verification Methodology</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Directory */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12">
                <BlogDirectoryClient posts={serialized} />
            </div>

            {/* Blog Index Schema */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "Blog",
                        name: "CouponHub Consumer Savings & Shopping Blog",
                        url: `${siteUrl}/blog`,
                        inLanguage: "en-IN",
                        description:
                            "Editorial consumer research, credit card reward comparisons, EMI fee math, and verified shopping guides for India.",
                        publisher: {
                            "@type": "Organization",
                            name: "CouponHub",
                            url: siteUrl,
                            logo: {
                                "@type": "ImageObject",
                                url: `${siteUrl}/brand-logo.png`,
                            },
                        },
                        blogPost: serialized.slice(0, 15).map((post) => ({
                            "@type": "BlogPosting",
                            headline: post.title,
                            articleSection: post.category,
                            datePublished: post.publishedAtIso,
                            url: `${siteUrl}/blog/${post.slug}`,
                            image: `${siteUrl}/api/og?title=${encodeURIComponent(post.title)}&type=blog`,
                        })),
                    }),
                }}
            />
        </div>
    );
}
