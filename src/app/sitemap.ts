import type { MetadataRoute } from "next";
import { procurementGuides } from "@/lib/guides";
import { isSubstantiveTender } from "@/lib/public-data";
import { fetchPublicTenders } from "@/lib/public-tenders";
import { services } from "@/lib/services";
import type { MappedTender } from "@/lib/tender-mapping";

export const dynamic = "force-dynamic";

const STATIC_ROUTES: {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}[] = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/guides", changeFrequency: "weekly", priority: 0.9 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/services", changeFrequency: "monthly", priority: 0.8 },
  { path: "/tenders/live", changeFrequency: "daily", priority: 0.8 },
  { path: "/tenders/status", changeFrequency: "daily", priority: 0.8 },
  { path: "/tenders/award", changeFrequency: "weekly", priority: 0.6 },
  { path: "/tenders/cancelled", changeFrequency: "weekly", priority: 0.5 },
  { path: "/tender-document-tools", changeFrequency: "monthly", priority: 0.8 },
  { path: "/tools/calculator", changeFrequency: "monthly", priority: 0.8 },
  { path: "/tools/ms-excel", changeFrequency: "monthly", priority: 0.7 },
  { path: "/tools/autocad-viewer", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.5 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.4 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.4 },
  { path: "/disclaimer", changeFrequency: "yearly", priority: 0.4 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    "https://tenders-epc.vercel.app";
  let tenders: MappedTender[] = [];

  try {
    tenders = await fetchPublicTenders();
  } catch (error) {
    console.error("Tender sitemap load error:", error);
  }

  return [
    ...STATIC_ROUTES.map((route) => ({
      url: `${baseUrl}${route.path}`,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...procurementGuides.map((guide) => ({
      url: `${baseUrl}/guides/${guide.slug}`,
      lastModified: guide.updatedOn,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...services.map((service) => ({
      url: `${baseUrl}/services/${service.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...tenders.filter(isSubstantiveTender).map((tender) => ({
      url: `${baseUrl}/tender/${encodeURIComponent(tender._id)}`,
      lastModified: tender.updatedAt || tender.createdAt || undefined,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
