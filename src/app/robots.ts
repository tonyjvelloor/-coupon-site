import { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo-utils";

const AI_CRAWLERS = [
    "OAI-SearchBot",
    "ChatGPT-User",
    "GPTBot",
    "PerplexityBot",
    "Perplexity-User",
    "ClaudeBot",
    "Claude-Web",
    "anthropic-ai",
    "Google-Extended",
    "Applebot-Extended",
    "DuckAssistBot",
    "Amazonbot",
    "Meta-ExternalAgent",
    "MistralAI-User",
];

const CRAWL_BUDGET_DISALLOW = ["/admin/", "/api/", "/out/", "/go/", "/search", "/saved"];

export default function robots(): MetadataRoute.Robots {
    const baseUrl = getSiteUrl();

    return {
        rules: [
            {
                userAgent: "*",
                allow: [
                    "/",
                    "/images/",
                    "/api/og/",
                    "/llms.txt",
                    "/llms-full.txt",
                    "/ai.txt",
                    "/ai-index.json",
                ],
                disallow: CRAWL_BUDGET_DISALLOW,
            },
            {
                // Explicitly allow Google AdSense crawler full access for contextual ad targeting
                userAgent: "Mediapartners-Google",
                allow: "/",
            },
            ...AI_CRAWLERS.map((userAgent) => ({
                userAgent,
                allow: [
                    "/",
                    "/llms.txt",
                    "/llms-full.txt",
                    "/ai.txt",
                    "/ai-index.json",
                    "/stores/",
                    "/best-offers",
                    "/best/",
                    "/banks/",
                    "/cards",
                    "/offers/",
                    "/blog/",
                    "/compare/",
                    "/events/",
                    "/tools/",
                    "/how-we-verify",
                    "/editorial-policy",
                ],
                disallow: CRAWL_BUDGET_DISALLOW,
            })),
        ],
        sitemap: `${baseUrl}/sitemap.xml`,
        host: baseUrl,
    };
}
