import ReactMarkdown from "react-markdown";
import { slugifyHeading } from "@/lib/seo-utils";

interface BlogContentRendererProps {
    content: string;
}

function addHeadingIds(html: string): string {
    return html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_match, attrs, inner) => {
        if (/id\s*=/i.test(attrs)) {
            return `<h2${attrs}>${inner}</h2>`;
        }
        const id = slugifyHeading(inner);
        return `<h2 id="${id}"${attrs}>${inner}</h2>`;
    });
}

export function BlogContentRenderer({ content }: BlogContentRendererProps) {
    const isHtml =
        content.trim().startsWith("<") ||
        /<\/?(h[1-6]|p|div|ul|ol|li|table|blockquote)[^>]*>/i.test(content);

    const proseClasses = `prose prose-lg prose-indigo dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 leading-relaxed
        prose-headings:text-slate-900 dark:prose-headings:text-white prose-headings:font-bold prose-headings:tracking-tight prose-headings:scroll-mt-24
        prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:border-b prose-h2:border-slate-200 dark:prose-h2:border-slate-800 prose-h2:pb-2.5
        prose-h3:text-xl prose-h3:mt-7 prose-h3:mb-2.5
        prose-a:text-brand-indigo dark:prose-a:text-indigo-400 prose-a:font-semibold prose-a:no-underline hover:prose-a:underline
        prose-strong:text-slate-900 dark:prose-strong:text-white prose-strong:font-bold
        prose-code:bg-slate-100 dark:prose-code:bg-slate-800 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:font-mono prose-code:before:content-none prose-code:after:content-none
        prose-table:block prose-table:overflow-x-auto prose-table:border prose-table:border-slate-200 dark:prose-table:border-slate-800 prose-table:rounded-xl
        prose-th:bg-slate-50 dark:prose-th:bg-slate-900 prose-th:text-slate-900 dark:prose-th:text-slate-100 prose-th:p-3 prose-th:text-left prose-th:text-sm
        prose-td:p-3 prose-td:text-sm prose-td:border-b prose-td:border-slate-100 dark:prose-td:border-slate-800
        prose-ul:my-4 prose-ol:my-4 prose-li:my-1.5`;

    if (isHtml) {
        return (
            <div
                className={proseClasses}
                dangerouslySetInnerHTML={{ __html: addHeadingIds(content) }}
            />
        );
    }

    return (
        <div className={proseClasses}>
            <ReactMarkdown>{content}</ReactMarkdown>
        </div>
    );
}
