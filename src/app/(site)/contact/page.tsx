import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Clock, Mail, MapPin, MessageSquare, Phone } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us | GovTender Pro — MASHREQ ENTERPRISES",
  description:
    "Contact GovTender Pro and MASHREQ ENTERPRISES for tender portal registration, bid preparation, BOQ estimation, pre-bid clarifications, or platform support.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <article className="mx-auto w-full max-w-4xl space-y-8 p-[2%]">
      <header className="space-y-3 border-b border-border pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary">MASHREQ ENTERPRISES</p>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Contact Us</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          Reach our tendering and engineering support desk for questions about listed opportunities, procurement tools, or advisory services.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <Mail className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold">Email Support &amp; Enquiries</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            For tender document review, portal onboarding, or site feedback, write to us with the tender reference number or portal link.
          </p>
          <a
            href="mailto:mashreqenterprises@gmail.com"
            className="inline-block text-sm font-bold text-primary underline underline-offset-2"
          >
            mashreqenterprises@gmail.com
          </a>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <Phone className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold">Phone &amp; WhatsApp Desk</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Speak directly with our coordination desk during business hours for urgent bid deadlines or service enquiries.
          </p>
          <a
            href="tel:+919661221326"
            className="inline-block text-sm font-bold text-primary underline underline-offset-2"
          >
            +91 96612 21326
          </a>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Building2 className="h-4 w-4 text-primary" /> Organization
          </div>
          <p className="text-sm text-muted-foreground">
            <strong>MASHREQ ENTERPRISES</strong> — Operator of GovTender Pro
          </p>
          <p className="flex items-start gap-2 pt-1 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>India — Serving EPC, Civil, Structural, Mechanical &amp; PSU contractors nationwide</span>
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Clock className="h-4 w-4 text-primary" /> Business Hours
          </div>
          <p className="text-sm text-muted-foreground">
            Monday to Saturday, 9:30 AM – 6:30 PM IST (excluding national public holidays). Email enquiries typically receive a response within one business day.
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-primary/20 bg-primary/5 p-6 space-y-3">
        <div className="flex items-center gap-2 text-base font-bold">
          <MessageSquare className="h-4 w-4 text-primary" /> Need Specific Tender Support?
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          You can also submit structured service requests directly from our{" "}
          <Link href="/services/registration" className="font-semibold text-primary underline underline-offset-2">
            Portal Registration
          </Link>{" "}
          or{" "}
          <Link href="/services/bid-preparation" className="font-semibold text-primary underline underline-offset-2">
            Bid Preparation
          </Link>{" "}
          pages, or review all offerings on our{" "}
          <Link href="/services" className="font-semibold text-primary underline underline-offset-2">
            Services directory
          </Link>
          .
        </p>
      </section>
    </article>
  );
}
