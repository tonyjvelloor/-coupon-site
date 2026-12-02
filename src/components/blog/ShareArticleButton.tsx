"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

interface ShareArticleButtonProps {
    title: string;
    url: string;
}

export function ShareArticleButton({ title, url }: ShareArticleButtonProps) {
    const [copied, setCopied] = useState(false);

    const handleShare = async () => {
        if (typeof navigator !== "undefined" && navigator.share) {
            try {
                await navigator.share({ title, url });
                return;
            } catch {
                // Fall back to clipboard copy if user cancels share sheet
            }
        }
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2200);
        } catch {
            // Clipboard unavailable
        }
    };

    return (
        <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl text-slate-800 dark:text-slate-100 transition-colors font-semibold text-sm"
        >
            {copied ? (
                <>
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Link Copied</span>
                </>
            ) : (
                <>
                    <Share2 className="w-4 h-4" />
                    <span>Share Guide</span>
                </>
            )}
        </button>
    );
}
