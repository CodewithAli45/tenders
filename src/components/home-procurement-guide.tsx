import Link from "next/link";
import { ArrowRight, BookOpen, Calculator, CheckCircle2, FileSpreadsheet, FileText, Layers, ShieldCheck } from "lucide-react";

const GUIDE_CARDS = [
  {
    title: "Evaluating Tender Eligibility & NIT Conditions",
    body: "Before investing engineering hours into BOQ costing, verify financial turnover requirements, single/similar-work completion thresholds, joint-venture clauses, and Earnest Money Deposit (EMD) exemptions for MSMEs under MSE procurement policy.",
    href: "/guides/reading-nit-and-bid-documents",
    cta: "Read NIT checklist",
  },
  {
    title: "Rate Analysis, DSR Coefficients & GST Compliance",
    body: "Schedule rates provide a baseline, but site-specific logistics, local quarry lead distances, contractor overheads, 1% labour cess, and works-contract GST determine real margin. Build resource-wise unit rates before quoting percentage or item rates.",
    href: "/guides/cpwd-dsr-rate-analysis-explained",
    cta: "Learn rate analysis",
  },
  {
    title: "Pre-Bid Clarifications & Portal Document Readiness",
    body: "Ambiguous specifications, missing drawings, or conflicting commercial clauses should be raised formally during the pre-bid window. Ensure scanned annexures meet CPPP, GeM, SAIL, and IREPS PDF size and readability limits.",
    href: "/guides/drafting-pre-bid-clarifications",
    cta: "Pre-bid query guide",
  },
];

const PLATFORM_TOOLS = [
  {
    icon: Calculator,
    title: "Costing & Analysis",
    desc: "Civil, structural steel, mechanical, HVAC, and industrial piping rate analysis with PDF export.",
    href: "/tools/calculator",
  },
  {
    icon: FileSpreadsheet,
    title: "MS Excel BOQ",
    desc: "Inspect, edit, search, and verify quantity × rate extensions in Excel and CSV BOQ schedules locally.",
    href: "/tools/ms-excel",
  },
  {
    icon: FileText,
    title: "Tender Document Tools",
    desc: "Merge, split, reorder, and compress tender PDFs in-browser to satisfy e-procurement upload caps.",
    href: "/tender-document-tools",
  },
  {
    icon: Layers,
    title: "AutoCAD Viewer",
    desc: "Inspect DXF project drawings, toggle engineering layers, and review layout bounds without desktop CAD.",
    href: "/tools/autocad-viewer",
  },
];

export function HomeProcurementGuide() {
  return (
    <section
      aria-labelledby="procurement-intelligence-heading"
      className="mt-10 space-y-8 rounded-3xl border border-border bg-card/70 p-5 shadow-sm sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end">
        <div className="max-w-3xl space-y-2">
          <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-primary">
            <BookOpen className="h-4 w-4" /> EPC &amp; PSU Procurement Intelligence
          </p>
          <h2 id="procurement-intelligence-heading" className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            How Contractors Use GovTender Pro Across the Bidding Lifecycle
          </h2>
          <p className="text-sm leading-6 text-muted-foreground sm:text-base">
            Winning government, PSU, and industrial EPC contracts requires more than discovering a Notice Inviting Tender. From verifying pre-qualification criteria and dissecting multi-discipline BOQs to tracking post-deadline technical and price evaluations, GovTender Pro brings procurement intelligence and engineering utilities together in one workspace.
          </p>
        </div>
        <Link
          href="/guides"
          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-2.5 text-xs font-bold text-primary transition hover:bg-primary hover:text-white"
        >
          Explore All Guides <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {GUIDE_CARDS.map((card) => (
          <article
            key={card.href}
            className="flex flex-col justify-between rounded-2xl border border-border bg-background/70 p-5 space-y-4"
          >
            <div className="space-y-2">
              <h3 className="text-base font-bold leading-snug text-foreground">{card.title}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{card.body}</p>
            </div>
            <Link
              href={card.href}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              {card.cta} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </article>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold tracking-tight">Browser-Based Engineering &amp; Submission Tools</h3>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" /> Files and estimates run locally in your browser
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORM_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="group rounded-2xl border border-border bg-background/70 p-4 transition hover:border-primary/40 hover:bg-primary/[0.03]"
              >
                <div className="mb-3 grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
                <h4 className="text-sm font-bold text-foreground group-hover:text-primary">{tool.title}</h4>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{tool.desc}</p>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 rounded-2xl border border-border bg-muted/30 p-5 sm:grid-cols-2">
        <div className="space-y-2">
          <h3 className="text-base font-bold">Core Tender Verification Checklist</h3>
          <ul className="space-y-1.5 text-xs leading-5 text-muted-foreground sm:text-sm">
            {[
              "Cross-check all published corrigenda and bid due-date extensions on the buyer portal.",
              "Verify technical qualification (similar work value, machinery, key personnel) before paying tender fees.",
              "Confirm EMD exemption validity (Udyam/MSE) or Bank Guarantee format and validity period.",
              "Validate price variation (PVC), defect liability, retention, and milestone payment terms.",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-3">
          <h3 className="text-base font-bold">Advisory Services &amp; Tender Tracking</h3>
          <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
            Operated by <strong>MASHREQ ENTERPRISES</strong>, GovTender Pro also supports contractors with{" "}
            <Link href="/services/registration" className="font-semibold text-primary underline underline-offset-2">
              portal vendor registration
            </Link>
            ,{" "}
            <Link href="/services/bid-preparation" className="font-semibold text-primary underline underline-offset-2">
              technical &amp; financial bid preparation
            </Link>
            ,{" "}
            <Link href="/services/estimation-billing-schedule" className="font-semibold text-primary underline underline-offset-2">
              turnkey estimation &amp; billing schedules
            </Link>
            ,{" "}
            <Link href="/services/price-variation" className="font-semibold text-primary underline underline-offset-2">
              price variation verification
            </Link>
            , and{" "}
            <Link href="/tenders/status" className="font-semibold text-primary underline underline-offset-2">
              post-deadline tender status tracking
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
