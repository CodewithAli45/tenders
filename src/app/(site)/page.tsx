import type { Metadata } from "next";
import { HomeProcurementGuide } from "@/components/home-procurement-guide";
import { TenderDashboardMount } from "@/components/tender-dashboard-mount";
import { TenderIndexPreview } from "@/components/tender-index-preview";
import { getPublicNews, type PublicNewsItem } from "@/lib/public-data";
import { getPublicTenders } from "@/lib/public-tenders";
import type { MappedTender } from "@/lib/tender-mapping";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Indian Government, PSU & EPC Tenders | GovTender Pro",
  description:
    "Browse current Indian government, PSU, and EPC tenders with tender values, EMD amounts, issuing organizations, publication dates, submission deadlines, engineering costing tools, and procurement guides.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  let tenders: MappedTender[] = [];
  let news: PublicNewsItem[] = [];

  try {
    const [tenderResult, newsResult] = await Promise.allSettled([
      getPublicTenders(),
      getPublicNews(),
    ]);
    if (tenderResult.status === "fulfilled") tenders = tenderResult.value;
    else console.error("Public tender page load error:", tenderResult.reason);

    if (newsResult.status === "fulfilled") news = newsResult.value;
    else console.error("Public news load error:", newsResult.reason);
  } catch (error) {
    console.error("Home page load error:", error);
  }

  return (
    <div className="space-y-6">
      <TenderDashboardMount initialTenders={tenders} initialNews={news}>
        <TenderIndexPreview tenders={tenders} />
      </TenderDashboardMount>
      <HomeProcurementGuide />
    </div>
  );
}
