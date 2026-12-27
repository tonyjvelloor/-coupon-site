import {
    getBlogPostBySlug,
    getAllBlogSlugs,
    getAllBlogPosts,
    countWords,
    estimateReadMinutes,
    inferBlogCategory,
} from "@/lib/blog-data";
import { BlogContentRenderer } from "@/components/blog/BlogContentRenderer";
import { BangkokHotelShortlist, DubaiHotelShortlist, SingaporeHotelShortlist } from "@/components/blog/BangkokHotelShortlist";
import { ShareArticleButton } from "@/components/blog/ShareArticleButton";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { Calendar, User, ArrowLeft, ArrowRight, Clock, ShieldCheck, List } from "lucide-react";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import NewsletterSignup from "@/components/ui/NewsletterSignup";
import { AdBannerInArticle, AdBannerSidebar } from "@/components/ui/AdBanner";
import { ContextualDealsStrip } from "@/components/modules/shared/ContextualDealsStrip";
import { cleanSeoTitle, getSiteUrl, isGlobalBlogSlug, slugifyHeading, truncateMetaDescription } from "@/lib/seo-utils";

interface BlogPostPageProps {
    params: Promise<{
        slug: string;
    }>;
}

export const revalidate = 21600; // 6h ISR to minimize Neon Free compute wakeups

function extractHeadings(html: string): Array<{ id: string; text: string }> {
    const headings: Array<{ id: string; text: string }> = [];
    const re = /<h2[^>]*>([\s\S]*?)<\/h2>/gi;
    let m: RegExpExecArray | null;
    while ((m = re.exec(html)) !== null) {
        const text = m[1]
            .replace(/<[^>]+>/g, "")
            .replace(/&amp;/g, "&")
            .trim();
        if (text) {
            headings.push({ id: slugifyHeading(text), text });
        }
    }
    return headings;
}

function extractFaqs(html: string): Array<{ question: string; answer: string }> {
    const faqSplit = html.split(/<h2[^>]*>\s*Frequently Asked Questions[\s\S]*?<\/h2>/i);
    if (faqSplit.length < 2) return [];
    const faqSection = faqSplit[1];
    const pairs: Array<{ question: string; answer: string }> = [];
    const re = /<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;
    let m: RegExpExecArray | null;
    while ((m = re.exec(faqSection)) !== null) {
        const question = m[1].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
        const answer = m[2].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
        if (question && answer) {
            pairs.push({ question, answer });
        }
    }
    return pairs;
}

export async function generateStaticParams() {
    try {
        const slugs = await getAllBlogSlugs();
        return slugs.map((slug) => ({ slug }));
    } catch (error) {
        console.warn("Failed to generate static params for blog:", error);
        return [];
    }
}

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
    const ogDescription = truncateMetaDescription(post.seoDescription || post.excerpt || post.content, 155);
    const canonicalUrl = `${siteUrl}/blog/${post.slug}`;
    const globalPost = isGlobalBlogSlug(post.slug);

    return {
        title: ogTitle,
        description: ogDescription,
        keywords: post.keywords?.split(","),
        alternates: {
            canonical: canonicalUrl,
            ...(globalPost
                ? {
                      languages: {
                          "x-default": canonicalUrl,
                          en: canonicalUrl,
                          "en-US": canonicalUrl,
                          "en-GB": canonicalUrl,
                          "en-SG": canonicalUrl,
                          "en-AE": canonicalUrl,
                          "en-IN": canonicalUrl,
                      },
                  }
                : {}),
        },
        openGraph: {
            title: ogTitle,
            description: ogDescription,
            locale: globalPost ? "en_US" : "en_IN",
            ...(globalPost ? { alternateLocale: ["en_IN", "en_GB", "en_SG", "en_AE"] } : {}),
            type: "article",
            publishedTime:
                post.publishedAt instanceof Date
                    ? post.publishedAt.toISOString()
                    : new Date(post.publishedAt).toISOString(),
            authors: post.author?.name ? [post.author.name] : undefined,
            images: [
                {
                    url:
                        post.coverImage ||
                        `${siteUrl}/api/og?title=${encodeURIComponent(post.title)}&description=${encodeURIComponent(
                            ogDescription.substring(0, 100)
                        )}&type=blog`,
                    width: 1200,
                    height: 630,
                    alt: ogTitle,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: ogTitle,
            description: ogDescription,
            images: [
                post.coverImage ||
                    `${siteUrl}/api/og?title=${encodeURIComponent(post.title)}&description=${encodeURIComponent(
                        ogDescription.substring(0, 100)
                    )}&type=blog`,
            ],
        },
    };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
    const { slug } = await params;
    const [post, allPosts] = await Promise.all([
        getBlogPostBySlug(slug),
        getAllBlogPosts().catch(() => []),
    ]);

    if (!post || !post.isPublished) {
        notFound();
    }

    const siteUrl = getSiteUrl();
    const pageUrl = `${siteUrl}/blog/${post.slug}`;
    const postPublishedDate =
        post.publishedAt instanceof Date ? post.publishedAt : new Date(post.publishedAt);
    const category = post.category || inferBlogCategory(post.slug, post.title);
    const wordCount = post.wordCount || countWords(post.content);
    const readMinutes = post.readMinutes || estimateReadMinutes(post.content);
    const headings = extractHeadings(post.content);
    const faqs = extractFaqs(post.content);

    const relatedPosts = allPosts
        .filter((p) => p.slug !== post.slug)
        .sort((a, b) => {
            const aMatch = (a.category || inferBlogCategory(a.slug, a.title)) === category ? 1 : 0;
            const bMatch = (b.category || inferBlogCategory(b.slug, b.title)) === category ? 1 : 0;
            return bMatch - aMatch;
        })
        .slice(0, 3);

    const globalPost = isGlobalBlogSlug(post.slug);
    const haystack = `${post.slug} ${post.title}`.toLowerCase();
    const entityMentions: Array<{ "@type": string; name: string; sameAs?: string; url?: string }> = [];
    if (haystack.includes("trip-com") || haystack.includes("trip.com") || haystack.includes("bangkok") || haystack.includes("dubai") || haystack.includes("singapore")) {
        entityMentions.push({ "@type": "Organization", name: "Trip.com", url: `${siteUrl}/stores/tripcom`, sameAs: "https://en.wikipedia.org/wiki/Trip.com" });
    }
    if (haystack.includes("bangkok")) {
        entityMentions.push({ "@type": "Place", name: "Bangkok", sameAs: "https://en.wikipedia.org/wiki/Bangkok" });
    }
    if (haystack.includes("dubai")) {
        entityMentions.push({ "@type": "Place", name: "Dubai", sameAs: "https://en.wikipedia.org/wiki/Dubai" });
    }
    if (haystack.includes("singapore")) {
        entityMentions.push({ "@type": "Place", name: "Singapore", sameAs: "https://en.wikipedia.org/wiki/Singapore" });
    }
    if (haystack.includes("klook")) {
        entityMentions.push({ "@type": "Organization", name: "Klook", url: `${siteUrl}/stores/klook`, sameAs: "https://en.wikipedia.org/wiki/Klook" });
    }
    if (haystack.includes("myntra")) {
        entityMentions.push({ "@type": "Organization", name: "Myntra", url: `${siteUrl}/stores/myntra`, sameAs: "https://en.wikipedia.org/wiki/Myntra" });
    }
    if (haystack.includes("hostinger")) {
        entityMentions.push({ "@type": "Organization", name: "Hostinger", url: `${siteUrl}/stores/hostinger`, sameAs: "https://en.wikipedia.org/wiki/Hostinger" });
    }
    if (haystack.includes("new-year-2027") || haystack.includes("new year 2027")) {
        entityMentions.push(
            { "@type": "Organization", name: "Trip.com", url: `${siteUrl}/stores/tripcom`, sameAs: "https://en.wikipedia.org/wiki/Trip.com" },
            { "@type": "Organization", name: "Klook", url: `${siteUrl}/stores/klook`, sameAs: "https://en.wikipedia.org/wiki/Klook" },
            { "@type": "Organization", name: "MakeMyTrip", url: `${siteUrl}/stores/makemytrip-hotels`, sameAs: "https://en.wikipedia.org/wiki/MakeMyTrip" },
            { "@type": "Organization", name: "Coursera", url: `${siteUrl}/stores/coursera`, sameAs: "https://en.wikipedia.org/wiki/Coursera" },
            { "@type": "Organization", name: "Nykaa", url: `${siteUrl}/stores/nykaa-beauty`, sameAs: "https://en.wikipedia.org/wiki/Nykaa" }
        );
    }

    const graphEntities: any[] = [
        {
            "@type": "BlogPosting",
            "@id": `${pageUrl}#article`,
            inLanguage: globalPost ? "en" : "en-IN",
            mainEntityOfPage: {
                "@type": "WebPage",
                "@id": pageUrl,
            },
            headline: post.seoTitle || post.title,
            description: post.seoDescription || post.excerpt,
            articleSection: category,
            wordCount,
            ...(entityMentions.length > 0 ? { about: entityMentions.slice(0, 3), mentions: entityMentions } : {}),
            image: post.coverImage
                ? [post.coverImage]
                : [
                      `${siteUrl}/api/og?title=${encodeURIComponent(post.title)}&type=blog`,
                      `${siteUrl}/brand-logo.png`,
                  ],
            author: {
                "@type": "Organization",
                name: post.author?.name || "CouponHub Editorial & Savings Lab",
                url: `${siteUrl}/about`,
            },
            publisher: {
                "@type": "Organization",
                name: "CouponHub",
                url: siteUrl,
                logo: {
                    "@type": "ImageObject",
                    url: `${siteUrl}/brand-logo.png`,
                },
            },
            datePublished: postPublishedDate.toISOString(),
            dateModified: postPublishedDate.toISOString(),
            speakable: {
                "@type": "SpeakableSpecification",
                cssSelector: ["h1", ".ai-answer-capsule"],
            },
        },
        {
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
                { "@type": "ListItem", position: 2, name: "Blog", item: `${siteUrl}/blog` },
                { "@type": "ListItem", position: 3, name: post.title, item: pageUrl },
            ],
        },
    ];

    if (faqs.length > 0) {
        graphEntities.push({
            "@type": "FAQPage",
            "@id": `${pageUrl}#faq`,
            mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: f.answer,
                },
            })),
        });
    }

    return (
        <div className="bg-white dark:bg-slate-950 min-h-screen transition-colors duration-200">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@graph": graphEntities,
                    }),
                }}
            />

            <Breadcrumbs items={[{ name: "Blog", href: "/blog" }, { name: post.title }]} />

            {/* Article Header */}
            <div className="bg-slate-50/80 dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-14">
                    <Link
                        href="/blog"
                        className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-brand-indigo dark:hover:text-indigo-400 mb-6 transition-colors font-semibold text-sm"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to All Guides
                    </Link>

                    <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-5 font-medium">
                        <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-brand-indigo dark:text-indigo-300 font-bold border border-indigo-200/70 dark:border-indigo-800/60">
                            {category}
                        </span>
                        <span className="flex items-center gap-1.5 bg-white dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm">
                            <Calendar className="w-3.5 h-3.5 text-brand-indigo dark:text-indigo-400" />
                            {postPublishedDate.toLocaleDateString(globalPost ? "en-US" : "en-IN", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                            })}
                        </span>
                        <span className="flex items-center gap-1.5 bg-white dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm">
                            <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            {readMinutes} min read
                        </span>
                        <span className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 px-3 py-1 rounded-full border border-emerald-200/80 dark:border-emerald-800/60">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Fact-Checked
                        </span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-950 dark:text-white tracking-tight leading-tight mb-5">
                        {post.title}
                    </h1>

                    {post.seoDescription && (
                        <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                            {post.seoDescription}
                        </p>
                    )}
                </div>
            </div>

            {/* Article Body */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-12">
                <div className="flex flex-col lg:flex-row gap-10 lg:gap-12">
                    {/* Main Content */}
                    <div className="lg:w-3/4 min-w-0">
                        {post.seoDescription && (
                            <aside className="ai-answer-capsule mb-7 rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/30 p-5 sm:p-6">
                                <div className="text-xs font-bold uppercase tracking-wider text-brand-indigo dark:text-indigo-300 mb-1.5">
                                    Quick Answer &amp; Key Summary
                                </div>
                                <p className="text-sm md:text-base text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                                    {post.seoDescription}
                                </p>
                            </aside>
                        )}

                        {/* Table of Contents */}
                        {headings.length >= 2 && (
                            <nav
                                aria-label="Table of Contents"
                                className="mb-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-5"
                            >
                                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3">
                                    <List className="w-4 h-4 text-brand-indigo dark:text-indigo-400" />
                                    <span>Inside This Guide</span>
                                </div>
                                <ol className="space-y-2 text-sm">
                                    {headings.map((h, i) => (
                                        <li key={h.id}>
                                            <a
                                                href={`#${h.id}`}
                                                className="text-slate-700 dark:text-slate-300 hover:text-brand-indigo dark:hover:text-indigo-400 font-medium transition-colors"
                                            >
                                                {i + 1}. {h.text}
                                            </a>
                                        </li>
                                    ))}
                                </ol>
                            </nav>
                        )}

                        {post.slug === "5-bangkok-hotels-near-bts-first-trip-from-india" && (
                            <BangkokHotelShortlist />
                        )}
                        {post.slug === "5-dubai-hotels-near-metro-for-indian-travellers" && (
                            <DubaiHotelShortlist />
                        )}
                        {post.slug === "5-singapore-hotels-near-mrt-for-indian-travellers" && (
                            <SingaporeHotelShortlist />
                        )}

                        <BlogContentRenderer content={post.content} />

                        {/* Contextual Verified Offers */}
                        <ContextualDealsStrip
                            heading="Top Verified Promo Codes You Can Stack Today"
                            subtitle="Live tested codes across major Indian and global merchants."
                            limit={3}
                        />

                        {/* In-article ad (renders only when AdSense slot is configured) */}
                        <AdBannerInArticle />

                        {/* Share Footer */}
                        <div className="mt-10 pt-7 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <div className="font-bold text-slate-900 dark:text-white">Found this breakdown helpful?</div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                    Review our <Link href="/how-we-verify" className="text-brand-indigo dark:text-indigo-400 underline">verification methodology</Link> or <Link href="/editorial-policy" className="text-brand-indigo dark:text-indigo-400 underline">editorial policy</Link>.
                                </div>
                            </div>
                            <ShareArticleButton title={post.title} url={pageUrl} />
                        </div>

                        {/* Author Profile Box (E-E-A-T) */}
                        <div className="mt-8 bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row gap-5 items-center sm:items-start">
                            <div className="w-16 h-16 bg-white rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
                                {post.author.profileImage ? (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                        src={post.author.profileImage}
                                        alt={post.author.name || "CouponHub Editorial"}
                                        width={64}
                                        height={64}
                                        className="w-full h-full object-contain p-1.5"
                                    />
                                ) : (
                                    <User className="w-8 h-8 text-brand-indigo" />
                                )}
                            </div>
                            <div className="text-center sm:text-left">
                                <h3 className="text-base font-bold text-slate-950 dark:text-white mb-1">
                                    {post.author.name || "CouponHub Editorial & Savings Lab"}
                                </h3>
                                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                                    {post.author.bio ||
                                        "Consumer finance analysts and checkout testers verifying promo codes, bank instant discount rules, EMI fees, and real net checkout prices."}
                                </p>
                            </div>
                        </div>

                        {/* Related Guides */}
                        {relatedPosts.length > 0 && (
                            <section className="mt-12 pt-10 border-t border-slate-200 dark:border-slate-800">
                                <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-5">
                                    Related Shopping &amp; Credit Card Guides
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {relatedPosts.map((rel) => (
                                        <Link
                                            key={rel.slug}
                                            href={`/blog/${rel.slug}`}
                                            className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900 p-4 hover:border-brand-indigo/40 transition-colors flex flex-col justify-between"
                                        >
                                            <div>
                                                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-indigo dark:text-indigo-400 block mb-1.5">
                                                    {rel.category || inferBlogCategory(rel.slug, rel.title)}
                                                </span>
                                                <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-brand-indigo dark:group-hover:text-indigo-400 line-clamp-2 mb-2">
                                                    {rel.title}
                                                </h3>
                                            </div>
                                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-400 group-hover:text-brand-indigo">
                                                Read guide <ArrowRight className="w-3.5 h-3.5" />
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>

                    {/* Sidebar */}
                    <aside className="hidden lg:block lg:w-1/4 shrink-0">
                        <div className="sticky top-24 space-y-6">
                            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-5">
                                <h3 className="text-sm font-bold text-slate-950 dark:text-white mb-3">
                                    Popular Savings Tools
                                </h3>
                                <ul className="space-y-2.5 text-sm">
                                    <li>
                                        <Link href="/tools/card-vs-cashback-calculator" className="text-brand-indigo dark:text-indigo-400 font-semibold hover:underline block">
                                            Card vs. Cashback Calculator →
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/tools/card-finder" className="text-brand-indigo dark:text-indigo-400 font-semibold hover:underline block">
                                            Match My Bank Cards →
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/tools/discount-calculator" className="text-brand-indigo dark:text-indigo-400 font-semibold hover:underline block">
                                            Coupon Stacking Calculator →
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/cards" className="text-brand-indigo dark:text-indigo-400 font-semibold hover:underline block">
                                            Best 5% Credit Cards Hub →
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            <NewsletterSignup />
                            <AdBannerSidebar />
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}
