import { getBlogPostBySlug, getAllBlogSlugs } from "@/lib/blog-data";
import { BlogContentRenderer } from "@/components/blog/BlogContentRenderer";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { Calendar, User, ArrowLeft, Share2, Sparkles } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { format } from "date-fns";
import NewsletterSignup from "@/components/ui/NewsletterSignup";
import { AdBannerInArticle, AdBannerSidebar } from "@/components/ui/AdBanner";
import { ContextualDealsStrip } from "@/components/modules/shared/ContextualDealsStrip";
import { cleanSeoTitle, getSiteUrl } from "@/lib/seo-utils";

interface BlogPostPageProps {
    params: Promise<{
        slug: string;
    }>;
}

export const revalidate = 21600; // 6h ISR to minimize Neon Free compute wakeups

export async function generateStaticParams() {
    try {
        const slugs = await getAllBlogSlugs();
        return slugs.map((slug) => ({ slug }));
    } catch (error) {
        console.warn("Failed to generate static params for blog:", error);
        return [];
    }
}

// SEO Metadata
export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
    const { slug } = await params;
    const post = await getBlogPostBySlug(slug);

    if (!post || !post.isPublished) {
        return {
            title: "Post Not Found",
        };
    }

    const siteUrl = getSiteUrl();
    const ogTitle = cleanSeoTitle(post.seoTitle || post.title);
    const ogDescription = post.seoDescription || post.excerpt || post.content.substring(0, 160);

    return {
        title: ogTitle,
        description: ogDescription,
        keywords: post.keywords?.split(","),
        alternates: {
            canonical: `${siteUrl}/blog/${post.slug}`,
        },
        openGraph: {
            title: ogTitle,
            description: ogDescription,
            type: "article",
            publishedTime: post.publishedAt instanceof Date ? post.publishedAt.toISOString() : new Date(post.publishedAt).toISOString(),
            authors: post.author?.name ? [post.author.name] : undefined,
            images: [
                {
                    url: post.coverImage || `${siteUrl}/api/og?title=${encodeURIComponent(post.title)}&description=${encodeURIComponent(ogDescription.substring(0, 100))}&type=blog`,
                    width: 1200,
                    height: 630,
                    alt: ogTitle,
                },
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title: ogTitle,
            description: ogDescription,
            images: [post.coverImage || `${siteUrl}/api/og?title=${encodeURIComponent(post.title)}&description=${encodeURIComponent(ogDescription.substring(0, 100))}&type=blog`],
        }
    };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
    const { slug } = await params;
    const post = await getBlogPostBySlug(slug);

    if (!post || !post.isPublished) {
        notFound();
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.couponhub.store";
    const postPublishedDate = post.publishedAt instanceof Date ? post.publishedAt : new Date(post.publishedAt);
    
    // JSON-LD Structured Data Schema for SEO & AI Answer Engines
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        inLanguage: "en-IN",
        mainEntityOfPage: {
            "@type": "WebPage",
            "@id": `${siteUrl}/blog/${post.slug}`
        },
        headline: post.seoTitle || post.title,
        description: post.seoDescription || post.excerpt || post.content.substring(0, 160),
        image: post.coverImage ? [post.coverImage] : [`${siteUrl}/brand-logo.png`],
        author: {
            "@type": "Organization",
            name: post.author?.name || "CouponHub Editorial Team",
            url: `${siteUrl}/about`,
        },
        publisher: {
            "@type": "Organization",
            name: "CouponHub",
            url: siteUrl,
            logo: {
                "@type": "ImageObject",
                url: `${siteUrl}/brand-logo.png`
            }
        },
        datePublished: postPublishedDate.toISOString(),
        dateModified: postPublishedDate.toISOString(),
        speakable: {
            "@type": "SpeakableSpecification",
            cssSelector: ["h1", ".ai-answer-capsule"],
        },
    };

    return (
        <div className="bg-white min-h-screen">
            {/* Inject JSON-LD Schema */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            <Breadcrumbs items={[
                { name: "Blog", href: "/blog" },
                { name: post.title }
            ]} />

            {/* Article Header */}
            <div className="bg-gray-50 border-b border-gray-100">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
                    <Link
                        href="/blog"
                        className="inline-flex items-center gap-2 text-gray-500 hover:text-violet-600 mb-8 transition-colors font-medium"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Blog
                    </Link>

                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-6 font-medium">
                        <span className="flex items-center gap-1.5 bg-white px-3 py-1 rounded-full border border-gray-200 shadow-sm">
                            <Calendar className="w-4 h-4 text-violet-500" />
                            {post.publishedAt
                                ? new Date(post.publishedAt).toLocaleDateString(undefined, {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                })
                                : "Draft"}
                        </span>
                        {post.author?.name && (
                            <span className="flex items-center gap-1.5 bg-white px-3 py-1 rounded-full border border-gray-200 shadow-sm">
                                <User className="w-4 h-4 text-violet-500" />
                                {post.author.name}
                            </span>
                        )}
                        <span className="text-gray-300">|</span>
                        <span>5 min read</span>
                    </div>

                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight mb-6">
                        {post.title}
                    </h1>

                    {post.seoDescription && (
                        <p className="text-xl text-gray-600 leading-relaxed">
                            {post.seoDescription}
                        </p>
                    )}
                </div>
            </div>

            {/* Article Content */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
                <div className="flex flex-col lg:flex-row gap-12">
                    {/* Main Content */}
                    <div className="lg:w-3/4">
                        {post.seoDescription && (
                            <aside className="ai-answer-capsule mb-8 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-6">
                                <div className="text-xs font-bold uppercase tracking-wider text-indigo-700 mb-2">
                                    Quick Answer &amp; Key Summary
                                </div>
                                <p className="text-sm md:text-base text-slate-800 leading-relaxed font-medium">
                                    {post.seoDescription}
                                </p>
                            </aside>
                        )}
                        <BlogContentRenderer content={post.content} />

                        {/* Contextual Affiliate Offers Strip */}
                        <ContextualDealsStrip
                            heading="Top Verified Promo Codes You Can Use Today"
                            subtitle="Highest-value active codes hand-ranked across top Indian merchants."
                            limit={3}
                        />

                        {/* In-article ad */}
                        <AdBannerInArticle />

                        {/* Share Footer */}
                        <div className="mt-12 pt-8 border-t border-gray-100 flex items-center justify-between">
                            <div className="font-semibold text-gray-900">Share this article</div>
                            <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 transition-colors font-medium">
                                <Share2 className="w-4 h-4" />
                                Share Link
                            </button>
                        </div>

                        {/* Author Profile Box (E-E-A-T) */}
                        <div className="mt-8 bg-gray-50 rounded-2xl p-6 border border-gray-100 flex flex-col sm:flex-row gap-6 items-center sm:items-start">
                            <div className="w-20 h-20 bg-violet-100 rounded-full flex items-center justify-center shrink-0">
                                {post.author.profileImage ? (
                                    <Image unoptimized src={post.author.profileImage} alt={post.author.name || "Author"} width={80} height={80} className="rounded-full object-cover" />
                                ) : (
                                    <User className="w-10 h-10 text-violet-500" />
                                )}
                            </div>
                            <div className="text-center sm:text-left">
                                <h3 className="text-lg font-bold text-gray-900 mb-1">Written by {post.author.name || "CouponHub Editorial Team"}</h3>
                                <p className="text-gray-600 text-sm leading-relaxed mb-3">
                                    {post.author.bio || "Our editorial team consists of deal experts and savings enthusiasts dedicated to finding you the best discounts online. Every post is fact-checked and verified for accuracy."}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar / Table of Contents */}
                    <div className="hidden lg:block lg:w-1/4">
                        <div className="sticky top-24">
                            {/* Premium Newsletter Signup in Sidebar */}
                            <div className="transform scale-90 origin-top">
                                <NewsletterSignup />
                            </div>

                            {/* Sidebar Ad */}
                            <div className="mt-6">
                                <AdBannerSidebar />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
