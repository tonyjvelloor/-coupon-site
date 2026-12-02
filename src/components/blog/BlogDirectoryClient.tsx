"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, Sparkles, BookOpen } from "lucide-react";

export interface SerializedBlogPost {
    id: string;
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    seoDescription?: string | null;
    publishedAtIso: string;
    readMinutes: number;
    authorName: string;
}

const CATEGORIES = [
    "All Guides",
    "Credit Cards & Banks",
    "Sale Playbooks",
    "Shopping Comparisons",
    "Food & Travel",
    "Consumer Protection",
];

function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export function BlogDirectoryClient({ posts }: { posts: SerializedBlogPost[] }) {
    const [selectedCategory, setSelectedCategory] = useState("All Guides");

    const filteredPosts = useMemo(() => {
        if (selectedCategory === "All Guides") return posts;
        return posts.filter((p) => p.category === selectedCategory);
    }, [posts, selectedCategory]);

    const showFeaturedBanner = selectedCategory === "All Guides" && filteredPosts.length > 0;
    const featuredPost = showFeaturedBanner ? filteredPosts[0] : null;
    const gridPosts = showFeaturedBanner ? filteredPosts.slice(1) : filteredPosts;

    return (
        <div className="space-y-10">
            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
                {CATEGORIES.map((cat) => {
                    const count =
                        cat === "All Guides"
                            ? posts.length
                            : posts.filter((p) => p.category === cat).length;
                    if (cat !== "All Guides" && count === 0) return null;
                    const active = selectedCategory === cat;
                    return (
                        <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                                active
                                    ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white shadow-sm"
                                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-brand-indigo/40 hover:text-brand-indigo dark:hover:text-indigo-400"
                            }`}
                        >
                            {cat} <span className="opacity-65 ml-1">({count})</span>
                        </button>
                    );
                })}
            </div>

            {/* Lead Editor's Pick */}
            {featuredPost && (
                <article className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 lg:p-10 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-semibold mb-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-brand-indigo dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/60">
                            <Sparkles className="w-3.5 h-3.5" />
                            Featured Consumer Guide
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {featuredPost.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDate(featuredPost.publishedAtIso)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                            <Clock className="w-3.5 h-3.5" />
                            {featuredPost.readMinutes} min read
                        </span>
                    </div>

                    <Link href={`/blog/${featuredPost.slug}`} className="group block max-w-4xl">
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white group-hover:text-brand-indigo dark:group-hover:text-indigo-400 transition-colors mb-3 leading-tight">
                            {featuredPost.title}
                        </h2>
                    </Link>

                    <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed max-w-3xl mb-6">
                        {featuredPost.seoDescription || featuredPost.excerpt}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-400">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src="/brand-logo.png"
                                alt={featuredPost.authorName}
                                width={28}
                                height={28}
                                className="w-7 h-7 rounded-lg bg-white border border-slate-200 object-contain p-0.5"
                            />
                            <span className="font-medium">{featuredPost.authorName}</span>
                        </div>
                        <Link
                            href={`/blog/${featuredPost.slug}`}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-indigo hover:bg-indigo-700 text-white text-sm font-bold transition-colors"
                        >
                            <span>Read Complete Guide</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </article>
            )}

            {/* Article Grid */}
            {gridPosts.length === 0 ? (
                <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">No guides in this category yet</h3>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {gridPosts.map((post) => (
                        <article
                            key={post.id}
                            className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 overflow-hidden hover:shadow-md hover:border-brand-indigo/30 transition-all flex flex-col h-full"
                        >
                            <div className="p-6 flex-1 flex flex-col">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
                                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-brand-indigo dark:text-indigo-300 font-semibold">
                                        {post.category}
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-medium">
                                        <Clock className="w-3.5 h-3.5" />
                                        {post.readMinutes} min read
                                    </span>
                                </div>

                                <Link href={`/blog/${post.slug}`} className="group block mb-3">
                                    <h2 className="text-xl font-bold text-slate-950 dark:text-white group-hover:text-brand-indigo dark:group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug">
                                        {post.title}
                                    </h2>
                                </Link>

                                <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-3 mb-6 flex-1 leading-relaxed">
                                    {post.seoDescription || post.excerpt}
                                </p>

                                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                        <Calendar className="w-3.5 h-3.5" />
                                        {formatDate(post.publishedAtIso)}
                                    </span>
                                    <Link
                                        href={`/blog/${post.slug}`}
                                        className="inline-flex items-center gap-1.5 text-brand-indigo dark:text-indigo-400 font-bold hover:underline"
                                    >
                                        Read Guide
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
