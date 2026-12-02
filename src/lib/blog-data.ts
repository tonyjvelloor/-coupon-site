import { prisma } from "@/lib/db";
import { EVERGREEN_FINANCE_POSTS } from "./blog-posts/evergreen-finance";
import { SEASONAL_TRAVEL_SAAS_POSTS } from "./blog-posts/seasonal-travel-saas";
import { BRAND_COMPARISON_AND_ARCHIVE_POSTS } from "./blog-posts/brand-comparisons-guides";

export type BlogCategory =
    | "Credit Cards & Banks"
    | "Sale Playbooks"
    | "Shopping Comparisons"
    | "Food & Travel"
    | "Consumer Protection";

export interface BlogPostData {
    id: string;
    title: string;
    slug: string;
    category?: BlogCategory;
    excerpt: string;
    content: string;
    coverImage?: string | null;
    seoTitle?: string | null;
    seoDescription?: string | null;
    keywords?: string | null;
    isPublished: boolean;
    publishedAt: Date;
    wordCount?: number;
    readMinutes?: number;
    author: {
        name: string;
        profileImage?: string | null;
        bio?: string | null;
    };
}

export function stripHtml(html: string): string {
    return (html || "")
        .replace(/<[^>]+>/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&nbsp;/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

export function countWords(html: string): number {
    const text = stripHtml(html);
    if (!text) return 0;
    return text.split(/\s+/).filter(Boolean).length;
}

export function estimateReadMinutes(html: string): number {
    return Math.max(2, Math.ceil(countWords(html) / 210));
}

export function inferBlogCategory(slug: string, title = ""): BlogCategory {
    const text = `${slug} ${title}`.toLowerCase();
    if (/credit-card|emi|bank-offers|bank-card/.test(text)) return "Credit Cards & Banks";
    if (/flight|hotel|travel|zomato|swiggy|food/.test(text)) return "Food & Travel";
    if (/fake-discount|mrp|prime-vs|protection/.test(text)) return "Consumer Protection";
    if (/vs-|comparison|off-duty|wellbeing|electronics|gifting/.test(text)) return "Shopping Comparisons";
    return "Sale Playbooks";
}

function normalizeAuthorImage(profileImage?: string | null): string {
    if (!profileImage || profileImage.includes("deal-expert.png")) {
        return "/brand-logo.png";
    }
    return profileImage;
}

function enrichPost(post: BlogPostData): BlogPostData {
    const words = post.wordCount || countWords(post.content);
    const readMinutes = post.readMinutes || Math.max(2, Math.ceil(words / 210));
    const category = post.category || inferBlogCategory(post.slug, post.title);

    return {
        ...post,
        category,
        wordCount: words,
        readMinutes,
        author: {
            ...post.author,
            profileImage: normalizeAuthorImage(post.author?.profileImage),
        },
    };
}

export const FALLBACK_BLOG_POSTS: BlogPostData[] = [
    ...EVERGREEN_FINANCE_POSTS,
    ...SEASONAL_TRAVEL_SAAS_POSTS,
    ...BRAND_COMPARISON_AND_ARCHIVE_POSTS,
].map(enrichPost);

const FALLBACK_BY_SLUG = new Map(FALLBACK_BLOG_POSTS.map((p) => [p.slug, p]));

/**
 * Fetch all published blog posts. Tries Prisma first, falls back to static registry.
 */
export async function getAllBlogPosts(): Promise<BlogPostData[]> {
    let dbPosts: BlogPostData[] = [];
    try {
        const posts = await prisma.blogPost.findMany({
            where: { isPublished: true },
            orderBy: { publishedAt: "desc" },
            include: {
                author: { select: { name: true, profileImage: true, bio: true } },
            },
        });

        if (posts && posts.length > 0) {
            dbPosts = posts.map((p) => {
                const curated = FALLBACK_BY_SLUG.get(p.slug);
                return enrichPost({
                    id: p.id,
                    title: p.title,
                    slug: p.slug,
                    category: curated?.category || inferBlogCategory(p.slug, p.title),
                    excerpt: p.excerpt || stripHtml(p.content).slice(0, 175),
                    content: p.content,
                    coverImage: p.coverImage,
                    seoTitle: p.seoTitle,
                    seoDescription: p.seoDescription,
                    keywords: p.keywords,
                    isPublished: p.isPublished,
                    publishedAt: p.publishedAt || p.createdAt,
                    author: {
                        name: p.author?.name || "CouponHub Editorial & Savings Lab",
                        profileImage: normalizeAuthorImage(p.author?.profileImage),
                        bio:
                            p.author?.bio ||
                            "Consumer finance analysts and checkout testers verifying promo codes, Indian bank instant discount caps, EMI GST costs, and real net checkout prices.",
                    },
                });
            });
        }
    } catch (e) {
        console.warn("[blog-data] Database unavailable, falling back to static registry:", (e as any)?.message || e);
    }

    const seenSlugs = new Set(dbPosts.map((p) => p.slug));
    const merged = [
        ...dbPosts,
        ...FALLBACK_BLOG_POSTS.filter((p) => !seenSlugs.has(p.slug)),
    ];
    merged.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    return merged;
}

/**
 * Fetch a single blog post by slug. Tries Prisma first, falls back to static registry.
 */
export async function getBlogPostBySlug(slug: string): Promise<BlogPostData | null> {
    try {
        const post = await prisma.blogPost.findUnique({
            where: { slug },
            include: {
                author: { select: { name: true, profileImage: true, bio: true } },
            },
        });

        if (post && post.isPublished) {
            const curated = FALLBACK_BY_SLUG.get(post.slug);
            return enrichPost({
                id: post.id,
                title: post.title,
                slug: post.slug,
                category: curated?.category || inferBlogCategory(post.slug, post.title),
                excerpt: post.excerpt || stripHtml(post.content).slice(0, 175),
                content: post.content,
                coverImage: post.coverImage,
                seoTitle: post.seoTitle,
                seoDescription: post.seoDescription,
                keywords: post.keywords,
                isPublished: post.isPublished,
                publishedAt: post.publishedAt || post.createdAt,
                author: {
                    name: post.author?.name || "CouponHub Editorial & Savings Lab",
                    profileImage: normalizeAuthorImage(post.author?.profileImage),
                    bio:
                        post.author?.bio ||
                        "Consumer finance analysts and checkout testers verifying promo codes, Indian bank instant discount caps, EMI GST costs, and real net checkout prices.",
                },
            });
        }
    } catch (e) {
        console.warn(`[blog-data] Database lookup failed for slug "${slug}", checking static fallback`);
    }

    const fallback = FALLBACK_BY_SLUG.get(slug);
    return fallback ? enrichPost(fallback) : null;
}

/**
 * Return all slugs for static site generation.
 */
export async function getAllBlogSlugs(): Promise<string[]> {
    let dbSlugs: string[] = [];
    try {
        const posts = await prisma.blogPost.findMany({
            where: { isPublished: true },
            select: { slug: true },
        });
        if (posts && posts.length > 0) {
            dbSlugs = posts.map((p) => p.slug);
        }
    } catch (e) {
        // Silently fall back to static list
    }
    return Array.from(new Set([...dbSlugs, ...FALLBACK_BLOG_POSTS.map((p) => p.slug)]));
}
