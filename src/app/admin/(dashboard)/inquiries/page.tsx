import { prisma } from "@/lib/db";
import { format } from "date-fns";
import { Inbox, Mail, MessageSquare } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminInquiriesPage() {
    const inquiries = await prisma.contactInquiry.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
    });

    const advertiseCount = inquiries.filter((i) => i.source === "advertise").length;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Leads &amp; Contact Inquiries</h1>
                    <p className="text-gray-500 mt-1">
                        Partnership leads from /advertise and support messages from /contact stored in PostgreSQL
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg border border-indigo-100 font-medium text-sm">
                        <Inbox className="w-4 h-4" />
                        <span>{advertiseCount} Partnership Leads</span>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg border border-slate-200 font-medium text-sm">
                        <MessageSquare className="w-4 h-4" />
                        <span>{inquiries.length} Total</span>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {inquiries.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">
                        <Mail className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                        <p className="font-semibold text-gray-800">No inquiries submitted yet</p>
                        <p className="text-sm mt-1">New submissions from /advertise and /contact will appear here automatically.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Sender</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Source / Topic</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Message</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Received</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {inquiries.map((inq) => (
                                    <tr key={inq.id} className="hover:bg-gray-50/70">
                                        <td className="px-5 py-4 align-top">
                                            <div className="font-semibold text-gray-900">
                                                {inq.firstName} {inq.lastName}
                                            </div>
                                            <a
                                                href={`mailto:${inq.email}`}
                                                className="text-xs text-indigo-600 hover:underline"
                                            >
                                                {inq.email}
                                            </a>
                                        </td>
                                        <td className="px-5 py-4 align-top">
                                            <span
                                                className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold uppercase mb-1 ${
                                                    inq.source === "advertise"
                                                        ? "bg-emerald-100 text-emerald-800"
                                                        : "bg-slate-100 text-slate-700"
                                                }`}
                                            >
                                                {inq.source}
                                            </span>
                                            <div className="font-medium text-gray-800">{inq.topic}</div>
                                        </td>
                                        <td className="px-5 py-4 align-top max-w-md text-gray-600 whitespace-pre-wrap">
                                            {inq.message}
                                        </td>
                                        <td className="px-5 py-4 align-top text-xs text-gray-500 whitespace-nowrap">
                                            {format(new Date(inq.createdAt), "dd MMM yyyy, HH:mm")}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
