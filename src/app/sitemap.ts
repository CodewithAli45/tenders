import type { MetadataRoute } from "next";
import type { MappedTender } from "@/lib/tender-mapping";
import { fetchPublicTenders } from "@/lib/public-tenders";
import { services } from "@/lib/services";

const STATIC_ROUTES: {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}[] = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/services", changeFrequency: "monthly", priority: 0.8 },
  { path: "/tenders/status", changeFrequency: "daily", priority: 0.8 },
  { path: "/tender-document-tools", changeFrequency: "monthly", priority: 0.7 },
  { path: "/tools/calculator", changeFrequency: "monthly", priority: 0.8 },
  { path: "/tools/ms-excel", changeFrequency: "monthly", priority: 0.7 },
  { path: "/tools/autocad-viewer", changeFrequency: "monthly", priority: 0.7 },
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
    ...services.map((service) => ({
      url: `${baseUrl}/services/${service.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...tenders.map((tender) => ({
      url: `${baseUrl}/tender/${encodeURIComponent(tender._id)}`,
      lastModified: tender.updatedAt || tender.createdAt || undefined,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
