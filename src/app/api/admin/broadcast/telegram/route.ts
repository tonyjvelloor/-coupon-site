import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getSiteUrl } from "@/lib/seo-utils";

const broadcastSchema = z.object({
  title: z.string().trim().min(4, "Deal title is required").max(200),
  storeName: z.string().trim().min(1, "Store name is required").max(100),
  storeSlug: z.string().trim().max(100).optional().default(""),
  discountValue: z.string().trim().max(60).optional().default(""),
  code: z.string().trim().max(40).optional().default(""),
  affiliateUrl: z.string().trim().url("Valid destination URL required"),
  customNote: z.string().trim().max(400).optional().default(""),
  dryRun: z.boolean().optional().default(false),
});

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const data = broadcastSchema.parse(body);

    const siteUrl = getSiteUrl();
    const outLink = `${siteUrl}/out?url=${encodeURIComponent(data.affiliateUrl)}&source=telegram-channel&storeId=${encodeURIComponent(
      data.storeSlug || data.storeName.toLowerCase().replace(/\s+/g, "-")
    )}&type=${data.code ? "code" : "deal"}`;

    const storePageUrl = data.storeSlug ? `${siteUrl}/stores/${data.storeSlug}` : `${siteUrl}/best-offers`;

    // Telegram HTML format (supports tap-to-copy <code>CODE</code>)
    const telegramLines = [
      `🔥 <b>${escapeHtml(data.storeName)}${data.discountValue ? ` — ${escapeHtml(data.discountValue)}` : ""}</b>`,
      ``,
      `${escapeHtml(data.title)}`,
      data.code ? `\n🎟 Promo Code: <code>${escapeHtml(data.code)}</code> <i>(tap to copy)</i>` : "",
      data.customNote ? `\n💡 ${escapeHtml(data.customNote)}` : "",
      `\n👉 <a href="${outLink}">Grab Deal Now</a>`,
      `🔎 <a href="${storePageUrl}">More ${escapeHtml(data.storeName)} Coupons</a>`,
    ].filter(Boolean);

    const telegramHtml = telegramLines.join("\n");

    // Plain WhatsApp-ready version
    const whatsappText = [
      `🔥 *${data.storeName}${data.discountValue ? ` — ${data.discountValue}` : ""}*`,
      data.title,
      data.code ? `🎟 Code: *${data.code}*` : "",
      data.customNote ? `💡 ${data.customNote}` : "",
      `👉 Claim Offer: ${outLink}`,
      `🔎 More verified codes: ${storePageUrl}`,
    ]
      .filter(Boolean)
      .join("\n");

    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

    if (data.dryRun || !botToken || !chatId) {
      return NextResponse.json(
        {
          success: true,
          sent: false,
          configured: Boolean(botToken && chatId),
          message: !botToken || !chatId
            ? "Preview generated! Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in Vercel env vars to enable 1-click Telegram posting."
            : "Dry-run preview generated.",
          monetizedLink: outLink,
          telegramHtml,
          whatsappText,
        },
        { status: 200 }
      );
    }

    const tgResp = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: telegramHtml,
        parse_mode: "HTML",
        disable_web_page_preview: false,
      }),
    });

    const tgJson = await tgResp.json();
    if (!tgResp.ok || !tgJson.ok) {
      return NextResponse.json(
        {
          error: tgJson?.description || "Telegram API rejected the message.",
          whatsappText,
          monetizedLink: outLink,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      sent: true,
      messageId: tgJson.result?.message_id,
      monetizedLink: outLink,
      whatsappText,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to process broadcast request." },
      { status: 500 }
    );
  }
}
