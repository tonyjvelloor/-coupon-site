import { SectionHeader } from "@/components/ui/SectionHeader";
import { TimelineWidget, TimelineEvent } from "@/components/ui/TimelineWidget";
import { getAllSaleEvents } from "@/lib/events-data";
import { format } from "date-fns";

export async function UpcomingSalesModule() {
    let sales: any[] = [];
    try {
        sales = await getAllSaleEvents();
    } catch {
        // Fallback below
    }

    const now = new Date();
    const upcomingSales: TimelineEvent[] =
        sales.length > 0
            ? sales
                  .slice()
                  .sort((a, b) => {
                      const aDate = a.date instanceof Date ? a.date : new Date(a.date);
                      const bDate = b.date instanceof Date ? b.date : new Date(b.date);
                      // Prioritize upcoming or current-month events first
                      const aFuture = aDate.getTime() >= now.getTime() - 10 * 86400_000 ? 0 : 1;
                      const bFuture = bDate.getTime() >= now.getTime() - 10 * 86400_000 ? 0 : 1;
                      if (aFuture !== bFuture) return aFuture - bFuture;
                      return bDate.getTime() - aDate.getTime();
                  })
                  .slice(0, 4)
                  .map((s) => {
                      const sDate = s.date instanceof Date ? s.date : new Date(s.date);
                      const isCurrentOrNext =
                          s.slug.includes("end-of-reason") ||
                          sDate.getTime() >= now.getTime() - 7 * 86400_000;

                      return {
                          id: s.id,
                          title: s.title,
                          subtitle: s.subtitle || format(sDate, "MMMM do, yyyy"),
                          icon: s.icon || "event",
                          href: `/events/${s.slug}`,
                          isActive: isCurrentOrNext,
                      };
                  })
            : [
                  {
                      id: "e-ny2027",
                      title: "New Year 2027 Sale & Promo Codes",
                      subtitle: "Dec 27 – Jan 4 • Travel, Tech, Home & Fashion",
                      icon: "celebration",
                      href: "/events/new-year-sale-2027",
                      isActive: true,
                  },
                  {
                      id: "e-travel",
                      title: "New Year Flight & Hotel Deals",
                      subtitle: "Trip.com, Klook YESTOKLOOK26 & MMT Axis",
                      icon: "flight",
                      href: "/blog/new-year-2027-sale-coupon-codes-india-global-deals",
                      isActive: true,
                  },
                  {
                      id: "e-hosting",
                      title: "Web Hosting, VPN & Software Deals",
                      subtitle: "Up to 86% Off Annual Plans",
                      icon: "bolt",
                      href: "/offers/hosting-software-deals",
                  },
                  {
                      id: "e-cards",
                      title: "Best 5% Cashback Credit Cards (2026–2027)",
                      subtitle: "Stack year-round savings on every order",
                      icon: "credit_card",
                      href: "/cards",
                  },
              ];

    return (
        <div className="lg:col-span-1">
            <SectionHeader
                title="Sale Calendar & Event Guides"
                subtitle="Track active December sales and plan upcoming purchases around bank discount windows."
                action={{ label: "All Sale Guides", href: "/blog" }}
            />
            <TimelineWidget events={upcomingSales} />
        </div>
    );
}
