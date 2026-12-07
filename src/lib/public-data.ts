import "server-only";
import { cache } from "react";
import { supabaseRequest } from "@/lib/supabase-server";
import type { MappedTender } from "@/lib/tender-mapping";

export interface PublicNewsItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  publishedAt: string;
}

export interface TrackingBidder {
  id: string;
  bidder_name: string;
  technical_status: string;
  quoted_rate: number | null;
  financial_rank: number | null;
  profile?: {
    id: string;
    name: string;
    contact_person: string | null;
    email: string | null;
    phone: string | null;
    address?: string | null;
    notes?: string | null;
  } | null;
}

export interface PublicTrackingRecord {
  id: string;
  stage: string;
  technical_bid_mode: "summary" | "detailed";
  updated_at: string | null;
  tender: {
    id: string;
    internal_id: string;
    title: string;
    organization: string;
    due_date: string;
    tender_no: string;
    tender_value: number | null;
  };
  bidders: TrackingBidder[];
}

export function todayIST(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((value) => value.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export async function fetchPublicNews(limit = 20): Promise<PublicNewsItem[]> {
  const response = await supabaseRequest(
    `/rest/v1/platform_news?select=id,title,summary,content,category,published_at&published=eq.true&order=published_at.desc&limit=${limit}`,
  );
  const rows = (await response.json()) as Record<string, unknown>[];
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => ({
    id: String(row.id ?? ""),
    title: String(row.title ?? ""),
    summary: String(row.summary ?? ""),
    content: String(row.content ?? ""),
    category: String(row.category ?? "Update"),
    publishedAt: String(row.published_at ?? ""),
  }));
}

export const getPublicNews = cache(() => fetchPublicNews(20));

export async function fetchPublicTenderTracking(): Promise<PublicTrackingRecord[]> {
  const response = await supabaseRequest(
    `/rest/v1/tenders?select=id,internal_id,title,organization,due_date,tender_no,tender_value,tracking:tender_tracking(id,stage,updated_at,technical_bid_mode,bidders:tender_bidders(id,bidder_name,technical_status,quoted_rate,financial_rank,profile:bidder_profiles(id,name,contact_person,email,phone,address,notes)))&due_date=lt.${todayIST()}&order=due_date.desc`,
  );
  const tenders = (await response.json()) as Record<string, unknown>[];
  if (!Array.isArray(tenders)) return [];

  return tenders.map((tender) => {
    const trackingValue = tender.tracking;
    const tracking = Array.isArray(trackingValue)
      ? (trackingValue[0] as Record<string, unknown> | undefined)
      : trackingValue && typeof trackingValue === "object"
        ? (trackingValue as Record<string, unknown>)
        : undefined;
    const bidderValue = tracking?.bidders;
    const bidders = (Array.isArray(bidderValue) ? bidderValue : bidderValue ? [bidderValue] : []) as TrackingBidder[];

    return {
      id: String(tracking?.id ?? tender.id ?? ""),
      stage: String(tracking?.stage ?? "not_added"),
      updated_at: tracking?.updated_at ? String(tracking.updated_at) : null,
      technical_bid_mode: tracking?.technical_bid_mode === "detailed" ? "detailed" : "summary",
      tender: {
        id: String(tender.id ?? ""),
        internal_id: String(tender.internal_id ?? ""),
        title: String(tender.title ?? ""),
        organization: String(tender.organization ?? ""),
        due_date: String(tender.due_date ?? ""),
        tender_no: String(tender.tender_no ?? ""),
        tender_value: tender.tender_value == null ? null : Number(tender.tender_value),
      },
      bidders,
    };
  });
}

export const getPublicTenderTracking = cache(fetchPublicTenderTracking);

const stripHtml = (value: string) => value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

/** Returns true when a tender carries substantial technical/scope content worth indexing individually. */
export function isSubstantiveTender(tender: MappedTender): boolean {
  const narrativeLength = [
    tender.scopeOfWork,
    tender.eligibilityTechnical,
    tender.eligibilityFinancial,
    tender.eligibilityJV,
    tender.technicalAnalysis,
    tender.boqSummary,
    tender.paymentTerms,
  ]
    .map(stripHtml)
    .join(" ")
    .trim().length;

  return narrativeLength >= 120 || tender.tenderDocuments.length > 0;
}
