import { prisma } from "@/lib/db";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const getIconForCategory = (slug: string) => {
    switch (slug) {
        case "electronics":
            return "devices";
        case "fashion":
            return "checkroom";
        case "travel":
            return "flight";
        case "food-dining":
            return "restaurant";
        case "health-beauty":
            return "health_and_beauty";
        case "home-kitchen":
            return "chair";
        case "sports":
            return "sports_basketball";
        case "entertainment":
            return "movie";
        default:
            return "category";
    }
};

const FALLBACK_CATEGORIES = [
    { id: "cat-fashion", name: "Fashion", slug: "fashion" },
    { id: "cat-electronics", name: "Electronics", slug: "electronics" },
    { id: "cat-travel", name: "Travel", slug: "travel" },
    { id: "cat-food", name: "Food & Dining", slug: "food-dining" },
    { id: "cat-beauty", name: "Health & Beauty", slug: "health-beauty" },
    { id: "cat-home", name: "Home & Kitchen", slug: "home-kitchen" },
    { id: "cat-sports", name: "Sports", slug: "sports" },
    { id: "cat-entertainment", name: "Entertainment", slug: "entertainment" },
];

export async function CategoriesModule() {
    let categories: any[] = [];
    try {
        categories = await prisma.category.findMany({
            where: { isActive: true },
            take: 8,
            orderBy: { displayOrder: "asc" },
        });
    } catch (err) {
        console.error("[CategoriesModule] DB query failed, using fallback:", err);
        categories = FALLBACK_CATEGORIES;
    }

    if (!categories.length) categories = FALLBACK_CATEGORIES;

    return (
        <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                    <h2 className="text-balance text-2xl md:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                        Browse by Category
                    </h2>
                    <p className="text-pretty text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5">
                        Explore verified coupon codes across fashion, travel, electronics, beauty, and software.
                    </p>
                </div>
                <Link
                    href="/categories"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-indigo dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors duration-200 shrink-0"
                >
                    <span>View All Categories</span>
                    <ArrowRight className="w-4 h-4" />
                </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {categories.map((cat) => (
                    <Link
                        key={cat.id}
                        href={`/best/${cat.slug}-coupons`}
                        className="group bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-brand-indigo/40 dark:hover:border-indigo-500/40 shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-4"
                    >
                        <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center justify-center shrink-0 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/60 transition-colors duration-200">
                            <span
                                className="material-symbols-outlined text-slate-700 dark:text-slate-300 group-hover:text-brand-indigo dark:group-hover:text-indigo-400 transition-colors duration-200"
                                style={{ fontVariationSettings: "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24" }}
                            >
                                {getIconForCategory(cat.slug)}
                            </span>
                        </div>

                        <div className="min-w-0">
                            <span className="block text-sm sm:text-base font-bold text-slate-950 dark:text-white group-hover:text-brand-indigo dark:group-hover:text-indigo-400 transition-colors duration-200 truncate">
                                {cat.name}
                            </span>
                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                Explore deals
                                <ArrowRight className="w-3 h-3" />
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}
