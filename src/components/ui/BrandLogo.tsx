import Link from "next/link";

interface BrandLogoProps {
    href?: string;
    size?: "sm" | "md" | "lg";
    theme?: "light" | "dark" | "auto";
    subtitle?: string;
    className?: string;
    hideTextOnMobile?: boolean;
}

const SIZE_MAP = {
    sm: { box: "w-8 h-8 rounded-lg", img: 26, text: "text-base sm:text-lg" },
    md: { box: "w-9 h-9 rounded-xl", img: 30, text: "text-lg sm:text-xl" },
    lg: { box: "w-14 h-14 rounded-2xl", img: 46, text: "text-2xl sm:text-3xl" },
};

/**
 * Canonical CouponHub brand mark and wordmark shared across the public site,
 * footer, and admin surfaces so every touchpoint uses the exact same logo.
 */
export function BrandLogo({
    href = "/",
    size = "md",
    theme = "auto",
    subtitle,
    className = "",
    hideTextOnMobile = false,
}: BrandLogoProps) {
    const dim = SIZE_MAP[size];

    const primaryTextClass =
        theme === "dark"
            ? "text-white"
            : theme === "light"
                ? "text-slate-950"
                : "text-slate-950 dark:text-white";

    const accentTextClass =
        theme === "dark"
            ? "text-emerald-400"
            : theme === "light"
                ? "text-brand-indigo"
                : "text-brand-indigo dark:text-indigo-400";

    const inner = (
        <>
            <div
                className={`${dim.box} bg-white border border-slate-200/80 dark:border-white/15 flex items-center justify-center shadow-sm overflow-hidden shrink-0 transition-transform duration-200 group-hover:scale-[1.04]`}
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src="/brand-logo.png"
                    alt="CouponHub Logo"
                    width={dim.img}
                    height={dim.img}
                    className="w-full h-full object-contain p-0.5"
                />
            </div>
            <div className={hideTextOnMobile ? "hidden sm:block min-w-0" : "min-w-0"}>
                <span className={`font-bold tracking-tight ${dim.text} leading-none block truncate`}>
                    <span className={primaryTextClass}>Coupon</span>
                    <span className={accentTextClass}>Hub</span>
                </span>
                {subtitle && (
                    <span className="text-xs text-slate-400 font-medium block mt-0.5 truncate">
                        {subtitle}
                    </span>
                )}
            </div>
        </>
    );

    if (!href) {
        return <div className={`inline-flex items-center gap-2.5 group shrink-0 ${className}`}>{inner}</div>;
    }

    return (
        <Link href={href} className={`inline-flex items-center gap-2.5 group shrink-0 ${className}`}>
            {inner}
        </Link>
    );
}
