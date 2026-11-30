"use client";

import React, { useState } from "react";
import { Send, Copy, Check, Sparkles, MessageCircle, AlertCircle } from "lucide-react";
import { FALLBACK_COUPONS } from "@/lib/fallback-catalog";

export default function AdminBroadcastPage() {
  const [storeName, setStoreName] = useState("Klook");
  const [storeSlug, setStoreSlug] = useState("klook");
  const [discountValue, setDiscountValue] = useState("₹2,000 OFF");
  const [title, setTitle] = useState("Extra ₹2,000 Off on Indian Hotels & Curated Experiences");
  const [code, setCode] = useState("UNPACKINDIA");
  const [affiliateUrl, setAffiliateUrl] = useState("https://www.klook.com/en-IN/");
  const [customNote, setCustomNote] = useState("Stack with SBI / HDFC cards for extra savings.");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err" | "info"; text: string } | null>(null);
  const [whatsappPreview, setWhatsappPreview] = useState("");
  const [copiedWa, setCopiedWa] = useState(false);

  const loadPreset = (couponId: string) => {
    const found = FALLBACK_COUPONS.find((c) => c.id === couponId);
    if (!found) return;
    setStoreName(found.merchantName);
    setStoreSlug(found.merchantSlug);
    setDiscountValue(found.discountValue || "Best Deal");
    setTitle(found.title);
    setCode(found.code || "");
    setAffiliateUrl(found.affiliateUrl);
    setCustomNote(found.description || "");
    setStatus(null);
  };

  const triggerBroadcast = async (dryRun: boolean) => {
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/broadcast/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName,
          storeSlug,
          discountValue,
          title,
          code,
          affiliateUrl,
          customNote,
          dryRun,
        }),
      });
      const data = await res.json();
      if (data.whatsappText) setWhatsappPreview(data.whatsappText);
      if (!res.ok) {
        setStatus({ type: "err", text: data.error || "Broadcast failed" });
      } else if (data.sent) {
        setStatus({ type: "ok", text: `Posted live to Telegram channel (Message #${data.messageId})!` });
      } else {
        setStatus({ type: "info", text: data.message || "Preview generated." });
      }
    } catch {
      setStatus({ type: "err", text: "Network error while calling broadcast API." });
    } finally {
      setLoading(false);
    }
  };

  const copyWhatsApp = () => {
    if (!whatsappPreview) return;
    navigator.clipboard.writeText(whatsappPreview).catch(() => {});
    setCopiedWa(true);
    setTimeout(() => setCopiedWa(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Send className="w-6 h-6 text-indigo-600" />
          Telegram &amp; WhatsApp Deal Broadcaster
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Format any verified deal with your auto-monetized <code>/out?source=telegram-channel</code> link and push to Telegram in one click or copy for WhatsApp.
        </p>
      </div>

      {/* Quick Presets */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="text-xs font-bold uppercase text-slate-500 mb-2 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Quick Load Verified Offer
        </div>
        <div className="flex flex-wrap gap-2">
          {FALLBACK_COUPONS.slice(0, 8).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => loadPreset(c.id)}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 transition-colors"
            >
              {c.merchantName} {c.code ? `(${c.code})` : ""}
            </button>
          ))}
        </div>
      </div>

      {/* Composer Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Store Name</label>
            <input
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Store Slug</label>
            <input
              value={storeSlug}
              onChange={(e) => setStoreSlug(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Discount Badge</label>
            <input
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Deal Headline</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Promo Code (optional)</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Leave blank for auto-deal"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Destination / Affiliate URL</label>
            <input
              value={affiliateUrl}
              onChange={(e) => setAffiliateUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Short Tip / Bank Stacking Note</label>
          <textarea
            rows={2}
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => triggerBroadcast(false)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {loading ? "Sending..." : "Send to Telegram Channel"}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => triggerBroadcast(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm"
          >
            <MessageCircle className="w-4 h-4" />
            Generate WhatsApp / Preview Copy
          </button>
        </div>

        {status && (
          <div
            className={`p-3.5 rounded-xl text-sm flex items-start gap-2 ${
              status.type === "ok"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : status.type === "err"
                ? "bg-red-50 text-red-800 border border-red-200"
                : "bg-indigo-50 text-indigo-800 border border-indigo-200"
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{status.text}</span>
          </div>
        )}
      </div>

      {/* WhatsApp / Copyable Preview */}
      {whatsappPreview && (
        <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              WhatsApp / Telegram Ready Copy
            </span>
            <button
              type="button"
              onClick={copyWhatsApp}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              {copiedWa ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedWa ? "Copied!" : "Copy Text"}
            </button>
          </div>
          <pre className="text-xs whitespace-pre-wrap font-sans leading-relaxed text-slate-200 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
            {whatsappPreview}
          </pre>
        </div>
      )}
    </div>
  );
}
