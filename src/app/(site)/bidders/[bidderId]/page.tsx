import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseRequest } from "@/lib/supabase-server";

type BidderProfile = {
  id: string;
  name: string;
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  notes: string | null;
};

async function fetchBidderProfile(bidderId: string): Promise<BidderProfile | null> {
  try {
    const response = await supabaseRequest(
      `/rest/v1/bidder_profiles?id=eq.${encodeURIComponent(bidderId)}&select=id,name,contact_person,email,phone,address,notes`,
    );
    const rows = (await response.json()) as BidderProfile[];
    return Array.isArray(rows) && rows.length ? rows[0] : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ bidderId: string }> }): Promise<Metadata> {
  const { bidderId } = await params;
  const profile = await fetchBidderProfile(bidderId);
  if (!profile) {
    return { title: "Bidder not found | GovTender Pro", robots: { index: false, follow: false } };
  }
  return {
    title: `${profile.name} | Bidder Profile | GovTender Pro`,
    description: `Public procurement participant record for ${profile.name}.`,
    robots: { index: false, follow: true },
  };
}

export default async function BidderProfilePage({ params }: { params: Promise<{ bidderId: string }> }) {
  const { bidderId } = await params;
  const profile = await fetchBidderProfile(bidderId);
  if (!profile) notFound();

  const details = [
    ["Contact person", profile.contact_person],
    ["Email", profile.email],
    ["Phone", profile.phone],
    ["Address", profile.address],
  ] as const;

  return (
    <main className="mx-auto min-h-[60vh] w-full max-w-3xl px-4 py-10 space-y-6">
      <Link href="/tenders/status" className="text-sm font-semibold text-primary hover:underline">
        ← Back to tender status tracker
      </Link>
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-primary">Bidder information</p>
        <h1 className="mt-2 text-3xl font-bold">{profile.name}</h1>
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        {details
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="rounded-xl border border-border bg-card p-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</dt>
              <dd className="mt-1 break-words text-sm font-semibold">{value}</dd>
            </div>
          ))}
      </dl>
      {profile.notes && (
        <section className="rounded-xl border border-border bg-card p-4">
          <h2 className="text-sm font-bold">Additional information</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{profile.notes}</p>
        </section>
      )}
    </main>
  );
}
