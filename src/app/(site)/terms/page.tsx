import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Terms of Use | GovTender Pro — MASHREQ ENTERPRISES",
  description:
    "Terms of Use governing access to GovTender Pro, tender intelligence listings, browser-based engineering tools, procurement guides, and advisory services.",
  alternates: { canonical: "/terms" },
};

function TermsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="space-y-3 text-sm leading-7 text-muted-foreground">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <article className="mx-auto w-full max-w-4xl space-y-8 p-[2%]">
      <header className="space-y-3 border-b border-border pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">MASHREQ ENTERPRISES</p>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Terms of Use</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          By accessing or using GovTender Pro, you agree to the terms below. Please also review our{" "}
          <Link href="/disclaimer" className="font-semibold text-primary underline underline-offset-2">
            Disclaimer
          </Link>{" "}
          and{" "}
          <Link href="/privacy-policy" className="font-semibold text-primary underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
      </header>

      <TermsSection title="1. Scope of the Platform">
        <p>
          GovTender Pro is an independent procurement intelligence, engineering utility, and contractor advisory platform operated by MASHREQ ENTERPRISES. It is not affiliated with any government department, PSU, or official e-procurement portal.
        </p>
      </TermsSection>

      <TermsSection title="2. Accuracy & User Verification">
        <p>
          While we curate tender notices, evaluation statuses, rate references, and procurement guides carefully, buyers frequently issue corrigenda, date extensions, and revised BOQs. You are solely responsible for verifying all tender specifications, eligibility requirements, deadlines, and commercial figures on the issuing authority&apos;s official portal before submitting any bid.
        </p>
      </TermsSection>

      <TermsSection title="3. Browser-Based Engineering & Document Tools">
        <p>
          The Costing &amp; Analysis calculator, MS Excel BOQ workspace, AutoCAD DXF Viewer, and Tender Document Tools execute locally in your browser for estimation and document preparation convenience. Outputs are analytical aids only and must be reviewed by qualified engineers or estimators before commercial submission.
        </p>
      </TermsSection>

      <TermsSection title="4. Acceptable Use & Intellectual Property">
        <p>
          Original platform layouts, guides, software interfaces, and curated analyses published on GovTender Pro belong to MASHREQ ENTERPRISES. You may use the site for legitimate contractor research, estimation, and bid preparation, but may not scrape, mirror, or redistribute the platform at scale or attempt unauthorized access to administrative endpoints.
        </p>
      </TermsSection>

      <TermsSection title="5. Limitation of Liability">
        <p>
          The platform is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of uninterrupted availability or bidding outcomes. MASHREQ ENTERPRISES is not liable for missed tender deadlines, portal upload issues, bid disqualifications, or commercial losses arising from reliance on reference summaries or calculators.
        </p>
      </TermsSection>

      <p className="border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
        Questions regarding these terms may be sent to{" "}
        <a className="font-semibold text-primary underline underline-offset-2" href="mailto:mashreqenterprises@gmail.com">
          mashreqenterprises@gmail.com
        </a>
        .
      </p>
    </article>
  );
}
