import { prisma } from "@/lib/db";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { AFFILIATE_PROVIDER_LABELS, detectAffiliateProvider, type AffiliateProvider } from "@/lib/coupon-ranking";

export default async function BusinessMetricsPage() {
  // 1. Funnel Metrics
  const funnelEvents = await prisma.analyticsEvent.groupBy({
    by: ['type'],
    where: {
      type: {
        in: ['OFFER_IMPORTED', 'OFFER_PUBLISHED', 'OFFER_INDEXED', 'OFFER_CLICKED', 'OFFER_CONVERTED']
      }
    },
    _count: true
  });

  const funnelMap = funnelEvents.reduce((acc, event) => {
    acc[event.type] = event._count;
    return acc;
  }, {} as Record<string, number>);

  const imported = funnelMap['OFFER_IMPORTED'] || 0;
  const published = funnelMap['OFFER_PUBLISHED'] || 0;
  const clicks = funnelMap['OFFER_CLICKED'] || 0;
  const conversions = funnelMap['OFFER_CONVERTED'] || 0;

  // 2. Top Performing Stores
  const topStores = await prisma.store.findMany({
    orderBy: { revenue: 'desc' },
    take: 10,
    select: { id: true, name: true, clicks: true, revenue: true }
  });

  // 3. Top Performing Collections
  const topCollections = await prisma.collection.findMany({
    orderBy: { revenueAttribution: 'desc' },
    take: 5,
    select: { id: true, name: true, totalClicks: true, totalConversions: true, revenueAttribution: true }
  });

  // 4. Outbound clicks separated by Affiliate Network (Trip.com Direct vs Cuelinks vs CJ vs Impact)
  const recentOutbound = await prisma.outboundEvent.findMany({
    select: { affiliateUrl: true, redirectMode: true },
    orderBy: { createdAt: "desc" },
    take: 2000,
  });

  const providerCounts = new Map<AffiliateProvider, number>();
  const tripDirectPlacements = new Map<string, number>();
  for (const ev of recentOutbound) {
    const prov: AffiliateProvider = ev.redirectMode?.startsWith("tripcom_direct")
      ? "tripcom_direct"
      : detectAffiliateProvider(ev.affiliateUrl);
    providerCounts.set(prov, (providerCounts.get(prov) || 0) + 1);
    if (prov === "tripcom_direct") {
      const placement = (ev.redirectMode || "tripcom_direct:redirect").replace(/^tripcom_direct:/, "") || "redirect";
      tripDirectPlacements.set(placement, (tripDirectPlacements.get(placement) || 0) + 1);
    }
  }
  const providerRows = Array.from(providerCounts.entries()).sort((a, b) => b[1] - a[1]);
  const tripPlacementRows = Array.from(tripDirectPlacements.entries()).sort((a, b) => b[1] - a[1]);

  // Calculate global RPIP (Revenue Per Indexed Page)
  // For now, approximate "indexed pages" as stores + collections + published offers
  const totalIndexed = (await prisma.store.count()) + (await prisma.collection.count());
  const totalRevenue = topStores.reduce((sum, s) => sum + s.revenue, 0); // Simplified calculation
  
  const rpip = totalIndexed > 0 ? totalRevenue / totalIndexed : 0;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Business Metrics</h1>
        <p className="text-slate-500 mt-2">Funnel performance, revenue attribution, and RPIP.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border shadow-sm border-slate-200 flex flex-col">
          <span className="text-sm font-medium text-slate-500">North Star: RPIP</span>
          <span className="text-3xl font-bold text-emerald-600 mt-2">{formatCurrency(rpip)}</span>
        </div>
        <div className="bg-white p-6 rounded-xl border shadow-sm border-slate-200 flex flex-col">
          <span className="text-sm font-medium text-slate-500">Total Revenue Tracked</span>
          <span className="text-3xl font-bold text-slate-900 mt-2">{formatCurrency(totalRevenue)}</span>
        </div>
        <div className="bg-white p-6 rounded-xl border shadow-sm border-slate-200 flex flex-col">
          <span className="text-sm font-medium text-slate-500">Automation Rate</span>
          <span className="text-3xl font-bold text-indigo-600 mt-2">
            {imported > 0 ? ((published / imported) * 100).toFixed(1) : 0}%
          </span>
        </div>
        <div className="bg-white p-6 rounded-xl border shadow-sm border-slate-200 flex flex-col">
          <span className="text-sm font-medium text-slate-500">Global Conversion Rate</span>
          <span className="text-3xl font-bold text-amber-600 mt-2">
            {clicks > 0 ? ((conversions / clicks) * 100).toFixed(1) : 0}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Full Funnel */}
        <div className="bg-white rounded-xl border shadow-sm border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-semibold text-slate-800">Conversion Funnel</h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="font-medium text-slate-700">1. Imported</span>
              <span className="text-slate-500">{formatNumber(imported)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="font-medium text-slate-700">2. Published</span>
              <span className="text-slate-500">{formatNumber(published)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="font-medium text-slate-700">3. Indexed (Approx)</span>
              <span className="text-slate-500">{formatNumber(totalIndexed)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="font-medium text-slate-700">4. Clicked</span>
              <span className="text-slate-500">{formatNumber(clicks)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="font-medium text-slate-700">5. Converted</span>
              <span className="text-emerald-600 font-bold">{formatNumber(conversions)}</span>
            </div>
          </div>
        </div>

        {/* Top Stores */}
        <div className="bg-white rounded-xl border shadow-sm border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-semibold text-slate-800">Top Stores by Revenue</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {topStores.length === 0 ? (
              <div className="p-6 text-center text-slate-500">No revenue data yet.</div>
            ) : (
              topStores.map(store => (
                <div key={store.id} className="p-4 px-6 flex justify-between items-center">
                  <div>
                    <div className="font-medium text-slate-900">{store.name}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      {formatNumber(store.clicks)} clicks
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-emerald-600">{formatCurrency(store.revenue)}</div>
                    <div className="text-xs text-slate-400 mt-1">
                      EPC: {store.clicks > 0 ? formatCurrency(store.revenue / store.clicks) : '$0.00'}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Affiliate Network Click Attribution Breakdown */}
      <div className="bg-white rounded-xl border shadow-sm border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="font-semibold text-slate-800">Outbound Clicks by Affiliate Program</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Direct Trip.com clicks (Allianceid=11770361, SID=338745639) are tracked separately from Cuelinks &amp; CJ.
              Reconcile eligible Trip.com bookings &amp; commissions directly in Trip.com&apos;s Affiliate Partner portal.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 shrink-0">
            Last {formatNumber(recentOutbound.length)} outbound events
          </span>
        </div>
        <div className="divide-y divide-slate-100">
          {providerRows.length === 0 ? (
            <div className="p-6 text-center text-slate-500">No outbound clicks recorded yet.</div>
          ) : (
            providerRows.map(([prov, count]) => (
              <div key={prov} className="p-4 px-6 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-900">{AFFILIATE_PROVIDER_LABELS[prov]}</span>
                  {prov === "tripcom_direct" && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                      Direct Partner Portal Reporting
                    </span>
                  )}
                </div>
                <span className="font-bold text-slate-900 tabular-nums">{formatNumber(count)} clicks</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Trip.com Direct Placement Attribution */}
      <div className="bg-white rounded-xl border shadow-sm border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
          <h3 className="font-semibold text-slate-800">Trip.com Direct Clicks by Placement Tag</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare placement click volume here against confirmed bookings in Trip.com&apos;s partner portal to compute commission per 100 clicks.
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          {tripPlacementRows.length === 0 ? (
            <div className="p-6 text-center text-slate-500">No Trip.com direct placement clicks recorded yet.</div>
          ) : (
            tripPlacementRows.map(([tag, count]) => (
              <div key={tag} className="p-3.5 px-6 flex justify-between items-center text-sm">
                <code className="font-mono text-xs bg-slate-100 px-2 py-1 rounded text-slate-800">{tag}</code>
                <span className="font-bold text-slate-900 tabular-nums">{formatNumber(count)} clicks</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
