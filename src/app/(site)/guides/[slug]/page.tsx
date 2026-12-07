import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { getGuideBySlug, procurementGuides } from "@/lib/guides";

export function generateStaticParams() {
  return procurementGuides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return { title: "Guide not found | GovTender Pro" };

  return {
    title: `${guide.title} | GovTender Pro`,
    description: guide.summary,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

export default async function GuideDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const otherGuides = procurementGuides.filter((item) => item.slug !== guide.slug).slice(0, 3);

  return (
    <article className="mx-auto w-full max-w-4xl space-y-8 p-[2%]">
      <Link
        href="/guides"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        All procurement guides
      </Link>

      <header className="space-y-4 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="rounded-full bg-primary/10 px-3 py-1 font-bold uppercase tracking-wider text-primary">
            {guide.category}
          </span>
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Clock className="h-3.5 w-3.5" /> {guide.readTime}
          </span>
          <span className="text-muted-foreground">
            Updated {new Intl.DateTimeFormat("en-IN", { dateStyle: "long" }).format(new Date(guide.updatedOn))}
          </span>
        </div>
        <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          {guide.title}
        </h1>
        <p className="text-base leading-7 text-muted-foreground">{guide.summary}</p>
      </header>

      <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6 space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-primary">Key Takeaways</h2>
        <ul className="space-y-2 text-sm leading-6">
          {guide.keyTakeaways.map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="space-y-8">
        {guide.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{section.heading}</h2>
            <div className="space-y-3 text-sm leading-7 text-muted-foreground sm:text-base">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            {section.bullets && (
              <ul className="mt-3 space-y-2 rounded-2xl border border-border bg-card p-5 text-sm leading-6 text-foreground/90">
                {section.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold">Tools &amp; Services Mentioned</h2>
        <div className="flex flex-wrap gap-3">
          {guide.relatedTools.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-4 py-2 text-xs font-bold text-primary transition hover:bg-primary hover:text-white"
            >
              {tool.label} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-border pt-6 space-y-4">
        <h2 className="text-lg font-bold">More Procurement Guides</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {otherGuides.map((item) => (
            <Link
              key={item.slug}
              href={`/guides/${item.slug}`}
              className="rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40"
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-primary">{item.category}</p>
              <p className="mt-1 text-sm font-bold leading-snug">{item.shortTitle}</p>
            </Link>
          ))}
        </div>
      </section>

      <p className="text-xs leading-5 text-muted-foreground">
        Published by MASHREQ ENTERPRISES for general procurement education. Always refer to the issuing authority&apos;s tender documents and official contract terms for binding obligations.
      </p>
    </article>
  );
}
