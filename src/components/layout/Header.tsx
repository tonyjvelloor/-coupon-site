"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { SearchBox } from "@/components/ui/SearchBox";
import { X, Search } from "lucide-react";

const NAV_LINKS = [
    { name: "Stores", href: "/stores" },
    { name: "Best Offers", href: "/best-offers" },
    { name: "Credit Cards", href: "/cards" },
    { name: "Card Finder", href: "/tools/card-finder" },
    { name: "Bank Deals", href: "/banks" },
    { name: "Compare", href: "/compare" },
    { name: "Blog", href: "/blog" },
];

export default function Header() {
    const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
    const pathname = usePathname();

    return (
        <header className="bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 w-full sticky top-0 z-50 transition-colors duration-200">
            <div className="max-w-container-max mx-auto w-full flex justify-between items-center px-margin-mobile md:px-margin-desktop h-16 sm:h-[72px]">
            {isMobileSearchOpen ? (
                <div className="flex items-center gap-2.5 w-full">
                    <SearchBox
                        placeholder="Search stores, promo codes, or banks..."
                        className="flex-1"
                        onSelectSuggestion={() => setIsMobileSearchOpen(false)}
                    />
                    <button
                        type="button"
                        aria-label="Close search"
                        onClick={() => setIsMobileSearchOpen(false)}
                        className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0 transition-colors duration-200"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>
            ) : (
                <>
                    <div className="flex items-center gap-4 md:gap-7 min-w-0">
                        <Link href="/" className="flex items-center gap-2 group shrink-0">
                            <div className="w-9 h-9 bg-brand-indigo rounded-xl flex items-center justify-center shadow-sm group-hover:bg-indigo-700 transition-colors duration-200">
                                <span
                                    className="material-symbols-outlined text-white text-[20px]"
                                    style={{ fontVariationSettings: "'FILL' 1" }}
                                >
                                    sell
                                </span>
                            </div>
                            <span className="font-bold tracking-tight text-lg sm:text-xl">
                                <span className="text-slate-950 dark:text-white">Coupon</span>
                                <span className="text-brand-indigo dark:text-indigo-400">Hub</span>
                            </span>
                        </Link>

                        <nav aria-label="Primary" className="hidden lg:flex items-center gap-1 xl:gap-1.5">
                            {NAV_LINKS.map((item) => {
                                const isActive =
                                    pathname === item.href ||
                                    (item.href !== "/" && pathname?.startsWith(`${item.href}/`));
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        aria-current={isActive ? "page" : undefined}
                                        className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors duration-200 whitespace-nowrap ${
                                            isActive
                                                ? "bg-indigo-50 dark:bg-indigo-950/70 text-brand-indigo dark:text-indigo-300"
                                                : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/80"
                                        }`}
                                    >
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="flex items-center gap-2.5 md:gap-4 shrink-0">
                        <div className="hidden md:block w-64 xl:w-80">
                            <SearchBox placeholder="Search stores or deals..." />
                        </div>

                        <button
                            type="button"
                            aria-label="Open search"
                            onClick={() => setIsMobileSearchOpen(true)}
                            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 md:hidden shrink-0 transition-colors duration-200"
                        >
                            <Search className="w-5 h-5" />
                        </button>

                        <ThemeToggle />
                    </div>
                </>
            )}
            </div>
        </header>
    );
}
