"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Tag, CreditCard, Store, Bookmark } from "lucide-react";

const NAV_ITEMS = [
    { name: "Home", href: "/", icon: Home },
    { name: "Deals", href: "/best-offers", icon: Tag },
    { name: "Cards", href: "/cards", icon: CreditCard },
    { name: "Stores", href: "/stores", icon: Store },
    { name: "Saved", href: "/saved", icon: Bookmark },
];

export function MobileNav() {
    const pathname = usePathname();

    return (
        <nav
            aria-label="Mobile navigation"
            className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
        >
            <div className="flex justify-around items-center h-16 px-1">
                {NAV_ITEMS.map((item) => {
                    const isActive =
                        item.href === "/"
                            ? pathname === "/"
                            : pathname === item.href || pathname?.startsWith(`${item.href}/`);
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            aria-current={isActive ? "page" : undefined}
                            className={`relative flex flex-col items-center justify-center w-full h-full gap-1 transition-colors duration-200 ${
                                isActive
                                    ? "text-brand-indigo dark:text-indigo-400"
                                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                            }`}
                            style={{ minWidth: "48px", minHeight: "48px" }}
                        >
                            {isActive && (
                                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-brand-indigo dark:bg-indigo-400" />
                            )}
                            <Icon className="w-5 h-5" />
                            <span className={`text-[10px] ${isActive ? "font-bold" : "font-medium"}`}>
                                {item.name}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
