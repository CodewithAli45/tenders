import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Activity, AlertTriangle, ArrowRight, Award, Building2, CalendarDays, Radio } from "lucide-react";
import { PublicTenderTracker } from "@/components/public-tender-tracker";
import { getPublicTenderTracking, todayIST, type PublicTrackingRecord } from "@/lib/public-data";
import { getPublicTenders } from "@/lib/public-tenders";
import type { MappedTender } from "@/lib/tender-mapping";

export const dynamic = "force-dynamic";

type StatusKind = "status" | "live" | "award" | "cancelled";

const STATUS_META: Record<StatusKind, { title: string; description: string; heading: string; eyebrow: string; intro: string }> = {
  status: {
    title: "Tender Status Tracker | GovTender Pro",
    description:
      "Track post-deadline government and PSU tenders through technical evaluation, financial bid opening, contract award, and cancellation updates.",
    heading: "Tender Status Tracker",
    eyebrow: "Bid evaluation & outcomes",
    intro:
      "Follow tenders whose submission deadline has passed across technical evaluation, financial opening, and award stages.",
  },
  live: {
    title: "Live Government & EPC Tenders | GovTender Pro",
    description:
      "Browse currently active Indian government, PSU, and EPC tenders open for bid submission with estimated values, EMD details, and due dates.",
    heading: "Live & Active Tenders",
    eyebrow: "Open for submission",
    intro:
      "Active public procurement notices currently accepting bids before their scheduled closing date. Review scope, eligibility criteria, and EMD before preparing your submission.",
  },
  award: {
    title: "Awarded Government & PSU Bids | GovTender Pro",
    description:
      "Review recently awarded government and PSU contracts tracked on GovTender Pro, including winning bidder information and tender references.",
    heading: "Awarded Bids",
    eyebrow: "Finalized contracts",
    intro:
      "Completed tender evaluations where contract award outcomes have been published and recorded in our tender status tracker.",
  },
  cancelled: {
    title: "Cancelled & Revoked Tenders | GovTender Pro",
    description:
      "Track government and PSU tenders that have been cancelled, discharged, or revoked by the issuing authority after bid submission.",
    heading: "Cancelled Tenders",
    eyebrow: "Discharged & revoked notices",
    intro:
      "Tenders formally cancelled or discharged during evaluation. Reviewing cancellation patterns helps bidders verify re-tendering timelines and updated terms.",
  },
};

const isValidStatus = (value: string): value is StatusKind =>
  value === "status" || value === "live" || value === "award" || value === "cancelled";

const formatDate = (value?: string | null) => {
  if (!value) return "Not specified";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not specified"
    : new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(date);
};

const formatCr = (amount?: number | null) =>
  !amount || amount <= 0 ? "Refer to tender document" : `₹ ${(amount / 10000000).toFixed(2)} Cr`;

export async function generateMetadata({ params }: { params: Promise<{ status: string }> }): Promise<Metadata> {
  const { status } = await params;
  if (!isValidStatus(status)) {
    return { title: "Tender category not found | GovTender Pro" };
  }
  const meta = STATUS_META[status];
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/tenders/${status}` },
  };
}

export default async function TenderStatusPage({ params }: { params: Promise<{ status: string }> }) {
  const { status } = await params;
  if (!isValidStatus(status)) notFound();

  if (status === "status") {
    let initialRecords: PublicTrackingRecord[] = [];
    try {
      initialRecords = await getPublicTenderTracking();
    } catch (error) {
      console.error("Tender tracking page load error:", error);
    }
    return (
      <div className="mx-auto w-full max-w-6xl space-y-8 p-[2%]">
        <PublicTenderTracker initialRecords={initialRecords} />
        <section className="rounded-2xl border border-border bg-card/70 p-6 space-y-3">
          <h2 className="text-lg font-bold">How Post-Deadline Tender Tracking Works</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Once a government or PSU tender passes its bid submission deadline, procurement authorities move through technical qualification, price bid opening for qualified bidders, and final Letter of Acceptance (LoA) issuance. GovTender Pro records published stage updates and bidder rankings so contractors can benchmark market participation and monitor evaluation progress.
          </p>
        </section>
      </div>
    );
  }

  const meta = STATUS_META[status];

  if (status === "live") {
    let tenders: MappedTender[] = [];
    try {
      const all = await getPublicTenders();
      const today = todayIST();
      tenders = all
        .filter((item) => item.dueDate && item.dueDate.slice(0, 10) >= today)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    } catch (error) {
      console.error("Live tenders load error:", error);
    }

    return (
      <div className="mx-auto w-full max-w-5xl space-y-8 p-[2%]">
        <header className="space-y-3 border-b border-border pb-6">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
            <Radio className="h-4 w-4" /> {meta.eyebrow}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{meta.heading}</h1>
          <p className="max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">{meta.intro}</p>
        </header>

        {tenders.length > 0 ? (
          <div className="space-y-3">
            {tenders.map((tender) => (
              <article
                key={tender._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/40 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">
                      {tender.internalId}
                    </span>
                    <span className="text-xs font-semibold text-muted-foreground">{tender.organization}</span>
                  </div>
                  <h2 className="text-base font-bold leading-snug">
                    <Link href={`/tender/${encodeURIComponent(tender._id)}`} className="hover:text-primary">
                      {tender.title}
                    </Link>
                  </h2>
                  <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" /> Due {formatDate(tender.dueDate)}
                    </span>
                    {tender.location && <span>Location: {tender.location}</span>}
                  </p>
                </div>
                <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="text-left sm:text-right">
                    <p className="text-sm font-extrabold">{formatCr(tender.tenderValue)}</p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Estimated Value</p>
                  </div>
                  <Link
                    href={`/tender/${encodeURIComponent(tender._id)}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white transition hover:brightness-110"
                  >
                    View details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center space-y-3">
            <Building2 className="mx-auto h-8 w-8 text-muted-foreground/60" />
            <h2 className="text-lg font-bold">No active tenders open right now</h2>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              All currently listed tenders have passed their submission deadline. Browse the full archive on the main dashboard or check evaluation progress in the status tracker.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link href="/" className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white">
                All Tenders Dashboard
              </Link>
              <Link href="/tenders/status" className="rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold">
                Status Tracker
              </Link>
            </div>
          </div>
        )}

        <section className="rounded-2xl border border-border bg-card/70 p-6 space-y-3">
          <h2 className="text-lg font-bold">Before You Bid on a Live Tender</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Always download the complete Notice Inviting Tender (NIT), corrigenda, and BOQ from the issuing portal before committing bid preparation effort. Verify turnover and similar-work completion criteria, check whether MSME or startup exemptions apply to EMD, and use our{" "}
            <Link href="/tools/calculator" className="font-semibold text-primary underline underline-offset-2">
              Costing &amp; Analysis workspace
            </Link>{" "}
            to validate unit rates against local material and labour prices.
          </p>
        </section>
      </div>
    );
  }

  const targetStage = status === "award" ? "awarded" : "cancelled";
  let tracked: PublicTrackingRecord[] = [];
  try {
    const allTracked = await getPublicTenderTracking();
    tracked = allTracked.filter((record) => record.stage === targetStage);
  } catch (error) {
    console.error(`Tracked ${status} tenders load error:`, error);
  }

  const Icon = status === "award" ? Award : AlertTriangle;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 p-[2%]">
      <header className="space-y-3 border-b border-border pb-6">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
          <Icon className="h-4 w-4" /> {meta.eyebrow}
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{meta.heading}</h1>
        <p className="max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">{meta.intro}</p>
      </header>

      {tracked.length > 0 ? (
        <div className="space-y-3">
          {tracked.map((record) => {
            const l1Bidder = [...record.bidders]
              .filter((b) => b.technical_status === "qualified" && b.financial_rank != null)
              .sort((a, b) => (a.financial_rank ?? 999) - (b.financial_rank ?? 999))[0];
            return (
              <article
                key={record.tender.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">
                      {record.tender.internal_id}
                    </span>
                    <span className="text-xs font-semibold text-muted-foreground">{record.tender.organization}</span>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      {status === "award" ? "Awarded" : "Cancelled"}
                    </span>
                  </div>
                  <h2 className="text-base font-bold leading-snug">
                    <Link href={`/tender/${encodeURIComponent(record.tender.id)}`} className="hover:text-primary">
                      {record.tender.title}
                    </Link>
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Tender No: {record.tender.tender_no || "Not specified"} · Closed {formatDate(record.tender.due_date)}
                    {l1Bidder ? ` · L1 Bidder: ${l1Bidder.profile?.name ?? l1Bidder.bidder_name}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <Link
                    href={`/tender/${encodeURIComponent(record.tender.id)}`}
                    className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-bold hover:border-primary hover:text-primary"
                  >
                    Tender details
                  </Link>
                  <Link
                    href="/tenders/status"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white"
                  >
                    <Activity className="h-3.5 w-3.5" /> Tracker
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center space-y-3">
          <Icon className="mx-auto h-8 w-8 text-muted-foreground/60" />
          <h2 className="text-lg font-bold">
            No {status === "award" ? "awarded" : "cancelled"} tenders recorded yet
          </h2>
          <p className="mx-auto max-w-md text-sm text-muted-foreground">
            Tracked tenders appear here once the authority publishes the {status === "award" ? "contract award" : "cancellation notice"} and the status is updated. You can view ongoing technical and financial evaluations in the Tender Status Tracker.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/tenders/status" className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white">
              Open Status Tracker
            </Link>
            <Link href="/" className="rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold">
              Browse Tender Dashboard
            </Link>
          </div>
        </div>
      )}

      <section className="rounded-2xl border border-border bg-card/70 p-6 space-y-3">
        <h2 className="text-lg font-bold">
          {status === "award" ? "Why Tracking Contract Awards Matters" : "Why Public Tenders Get Cancelled or Re-Floated"}
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">
          {status === "award"
            ? "Studying awarded bids reveals competitive pricing benchmarks, qualified contractor profiles, and typical discount or premium spreads against department estimates. Use these insights when preparing future EPC and PSU tenders."
            : "Public tenders are commonly cancelled due to insufficient qualified bidders (single-bid rules), major scope revisions, administrative re-tendering, or quoted rates exceeding estimated cost thresholds. Monitoring cancelled notices helps contractors anticipate upcoming re-tenders with revised terms."}
        </p>
      </section>
    </div>
  );
}
