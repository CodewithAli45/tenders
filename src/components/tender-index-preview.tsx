import Link from "next/link";
import type { MappedTender } from "@/lib/tender-mapping";

const formatDate = (value?: string | null) => {
  if (!value) return "Date not listed";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date not listed"
    : new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(date);
};

export function TenderIndexPreview({ tenders }: { tenders: MappedTender[] }) {
  const visibleTenders = tenders.slice(0, 10);

  return (
    <section aria-labelledby="tender-index-heading" className="mx-auto mb-8 w-full max-w-6xl space-y-4 px-2 sm:px-4">
      <header className="space-y-2">
        <h1 id="tender-index-heading" className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Current Indian Government &amp; EPC Tenders
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
          Browse public tender notices with issuing organizations, tender references, estimated values, and submission deadlines. Open a listing for its available scope, eligibility notes, and source documents.
        </p>
      </header>

      {visibleTenders.length > 0 ? (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card/50">
          {visibleTenders.map((tender) => (
            <li key={tender._id} className="p-4 sm:px-5">
              <Link href={`/tender/${encodeURIComponent(tender._id)}`} className="group block">
                <h2 className="font-bold leading-snug group-hover:text-primary">{tender.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {tender.organization} · Reference {tender.internalId} · Submission deadline {formatDate(tender.dueDate)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-border bg-card/50 p-5 text-sm text-muted-foreground">
          Tender listings are temporarily unavailable. Please check back shortly.
        </p>
      )}

      <section aria-labelledby="tender-guide-heading" className="grid gap-4 rounded-2xl border border-border bg-card/50 p-5 sm:grid-cols-2">
        <div className="space-y-2">
          <h2 id="tender-guide-heading" className="text-base font-bold text-foreground">
            EPC &amp; Public Procurement Workflow
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            GovTender Pro helps civil, structural, mechanical, HVAC, and utility contractors review active government and PSU notices, verify EMD and eligibility criteria, and prepare technical and financial bids accurately before submission deadlines.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="text-base font-bold text-foreground">
            Engineering Costing &amp; Bid Preparation Tools
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Analyse unit rates in{" "}
            <Link href="/tools/calculator" className="font-semibold text-primary underline underline-offset-2">
              Costing &amp; Analysis
            </Link>
            , build BOQ spreadsheets in{" "}
            <Link href="/tools/ms-excel" className="font-semibold text-primary underline underline-offset-2">
              MS Excel BOQ
            </Link>
            , prepare portal-compliant PDFs with{" "}
            <Link href="/tender-document-tools" className="font-semibold text-primary underline underline-offset-2">
              Tender Document Tools
            </Link>
            , or explore our{" "}
            <Link href="/services" className="font-semibold text-primary underline underline-offset-2">
              bidding &amp; registration services
            </Link>
            .
          </p>
        </div>
      </section>
    </section>
  );
}
