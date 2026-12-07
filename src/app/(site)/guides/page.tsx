import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { procurementGuides } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Government Tender & EPC Bidding Guides | GovTender Pro",
  description:
    "Practical procurement guides for Indian contractors covering NIT assessment, EMD & MSE exemptions, CPWD DSR rate analysis, pre-bid clarifications, BOQ verification, and price variation clauses.",
  alternates: { canonical: "/guides" },
};

export default function GuidesIndexPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 p-[2%]">
      <header className="space-y-3 border-b border-border pb-6">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
          <BookOpen className="h-4 w-4" /> Procurement Knowledge Base
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Government Tender &amp; EPC Bidding Guides
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
          Original, practical guides written for civil, structural, mechanical, and EPC contractors participating in Indian government and PSU procurement.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        {procurementGuides.map((guide) => (
          <article
            key={guide.slug}
            className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:border-primary/40"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-bold text-primary">
                  {guide.category}
                </span>
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" /> {guide.readTime}
                </span>
              </div>
              <h2 className="text-xl font-bold leading-snug">
                <Link href={`/guides/${guide.slug}`} className="hover:text-primary">
                  {guide.title}
                </Link>
              </h2>
              <p className="text-sm leading-6 text-muted-foreground">{guide.summary}</p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs">
              <span className="text-muted-foreground">
                Updated {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(guide.updatedOn))}
              </span>
              <Link
                href={`/guides/${guide.slug}`}
                className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline"
              >
                Read guide <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
