import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

const contactSchema = z.object({
    firstName: z.string().trim().min(1, "First name is required").max(80),
    lastName: z.string().trim().max(80).optional().default(""),
    email: z.string().trim().email("Please enter a valid email address").max(160),
    topic: z.string().trim().min(1).max(120).optional().default("General Inquiry"),
    message: z.string().trim().min(10, "Please provide at least 10 characters in your message").max(3000),
    source: z.enum(["contact", "advertise", "website"]).optional().default("contact"),
});

async function sendOptionalEmailAlert(inquiry: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    topic: string;
    message: string;
    source: string;
}) {
    const resendKey = process.env.RESEND_API_KEY?.trim();
    if (!resendKey) return;

    const toAddress =
        inquiry.source === "advertise"
            ? process.env.PARTNERSHIPS_EMAIL || "partnerships@couponhub.store"
            : process.env.SUPPORT_EMAIL || "support@couponhub.store";

    try {
        await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${resendKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                from: process.env.RESEND_FROM_EMAIL || "CouponHub Leads <noreply@couponhub.store>",
                to: [toAddress],
                reply_to: inquiry.email,
                subject: `[CouponHub ${inquiry.source.toUpperCase()}] ${inquiry.topic}`,
                text: `Inquiry ID: ${inquiry.id}\nFrom: ${inquiry.firstName} ${inquiry.lastName} <${inquiry.email}>\nTopic: ${inquiry.topic}\nSource: ${inquiry.source}\n\n${inquiry.message}`,
            }),
        });
    } catch (err) {
        console.warn("[ContactForm] Optional Resend delivery failed:", err);
    }
}

export async function POST(req: Request) {
    try {
        const ip = getClientIp(req);
        const { success } = rateLimit(`contact:${ip}`, 5, 60 * 1000);

        if (!success) {
            return NextResponse.json(
                { error: "Too many messages sent. Please wait a minute before trying again." },
                { status: 429 }
            );
        }

        const body = await req.json();
        const data = contactSchema.parse(body);

        const created = await prisma.contactInquiry.create({
            data: {
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email,
                topic: data.topic,
                message: data.message,
                source: data.source,
                status: "NEW",
                ipAddress: ip !== "unknown" ? ip : null,
            },
        });

        await prisma.adminNotification
            .create({
                data: {
                    title: `New ${data.source === "advertise" ? "Partnership Lead" : "Contact Inquiry"}: ${data.topic}`,
                    message: `${data.firstName} ${data.lastName} (${data.email}) — ${data.message.slice(0, 140)}`,
                    level: "INFO",
                    source: "contact-form",
                    link: "/admin/inquiries",
                },
            })
            .catch((err) => console.warn("[ContactForm] Notification insert skipped:", err));

        await sendOptionalEmailAlert({ ...data, id: created.id });

        return NextResponse.json(
            {
                id: created.id,
                message: "Thank you for contacting CouponHub. Your inquiry has been saved and our team will reply within 1–2 business days.",
            },
            { status: 200 }
        );
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: error.issues[0]?.message || "Please check all required fields." },
                { status: 400 }
            );
        }
        console.error("[ContactForm] Persistence error:", error);
        return NextResponse.json(
            { error: "Unable to send your message right now. Please email partnerships@couponhub.store directly." },
            { status: 500 }
        );
    }
}
