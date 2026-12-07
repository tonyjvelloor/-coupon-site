"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";

const PARTNERSHIP_TYPES = [
  "Exclusive Promo Code Partnership",
  "Featured Store / Homepage Spotlight",
  "Seasonal Sale Guide Inclusion (EORS / Festive)",
  "BFSI / Credit Card CPA Campaign",
  "Direct Affiliate Program Integration",
];

export function AdvertiseFormClient() {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [partnershipType, setPartnershipType] = useState(PARTNERSHIP_TYPES[0]);
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: name.trim(),
          lastName: company.trim() ? `(${company.trim()})` : "",
          email: email.trim(),
          topic: `Brand Partnership: ${partnershipType}`,
          message: details.trim(),
          source: "advertise",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult({ ok: false, msg: data.error || "Please check all fields and try again." });
      } else {
        setResult({
          ok: true,
          msg: "Partnership inquiry received! Our brand partnerships team will respond within 1–2 business days.",
        });
        setName("");
        setCompany("");
        setEmail("");
        setDetails("");
      }
    } catch {
      setResult({
        ok: false,
        msg: "Unable to submit right now. Please email partnerships@couponhub.store directly.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
            Your Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Priya Sharma"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
            Brand / Agency Name *
          </label>
          <input
            type="text"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Minimalist / D2C Growth Team"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
            Work Email *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="growth@yourbrand.in"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
            Partnership Format
          </label>
          <select
            value={partnershipType}
            onChange={(e) => setPartnershipType(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {PARTNERSHIP_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
          Campaign Goals, Exclusive Code or Store URL *
        </label>
        <textarea
          required
          minLength={10}
          rows={4}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Share your store URL, affiliate network (Cuelinks / vCommission / Admitad / Direct), exclusive promo code idea, or target launch dates..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-colors shadow-sm disabled:opacity-50"
      >
        <Send className="w-4 h-4" />
        {submitting ? "Sending Inquiry..." : "Submit Partnership Inquiry"}
      </button>

      {result && (
        <div
          className={`p-4 rounded-xl text-sm flex items-start gap-2.5 ${
            result.ok
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {result.ok ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
          )}
          <span>{result.msg}</span>
        </div>
      )}
    </form>
  );
}
