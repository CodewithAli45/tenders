import Link from "next/link";
import { BookOpen, CheckCircle2, HelpCircle } from "lucide-react";

type ToolSlug = "calculator" | "ms-excel" | "autocad-viewer" | "tender-document-tools";

interface ToolGuideContent {
  heading: string;
  intro: string;
  sections: { title: string; points: string[] }[];
  faqs: { q: string; a: string }[];
  relatedLinks: { label: string; href: string }[];
}

const TOOL_GUIDES: Record<ToolSlug, ToolGuideContent> = {
  calculator: {
    heading: "Engineering Rate Analysis Methodology & Bidding Reference",
    intro:
      "In government, PSU, and EPC tenders, schedule rates such as CPWD DSR serve as a baseline rather than a guaranteed execution cost. Contractors must build up unit rates from actual material consumption coefficients, regional labour wages, plant hire, location allowances, contractor overheads, 1% Building and Other Construction Workers (BOCW) labour cess, and applicable GST before quoting.",
    sections: [
      {
        title: "How Standard Unit Rate Build-Up Works",
        points: [
          "Direct Material Cost: Derived from theoretical mix/fabrication coefficients (such as cement bags, coarse and fine aggregates, structural steel tonnage, or pipe fittings) multiplied by delivered site rates including loading, unloading, and wastage.",
          "Labour & Equipment Cost: Calculated per unit output (per m³, per MT, or per running metre) using mason, carpenter, bar bender, fitter, welder, and helper gang productivities alongside mixer, crane, or testing equipment charges.",
          "Location, Overheads & Profit: Standard CPWD rate analysis applies a 15% contractor overhead and profit factor on direct cost, adjusted by project location index or difficult-site allowances where applicable.",
          "Statutory Levies & GST: Add 1% labour welfare cess on works cost where applicable, then evaluate GST separately (commonly 18% on works contracts) depending on whether the tender BOQ asks for rates inclusive or exclusive of GST.",
        ],
      },
      {
        title: "Practical Checks Before Finalizing Tender Rates",
        points: [
          "Verify whether the client supplies free-issue steel or cement, or if procurement is entirely in the contractor's scope.",
          "Check lead distances from approved quarries, batching plants, or fabrication yards; transport often swings concrete and earthwork margins more than basic material rates.",
          "Confirm whether price variation (PVC) applies to steel, cement, bitumen, and labour during extended execution periods.",
          "Export your rate analysis sheet to PDF for internal commercial sign-off and tender audit trails.",
        ],
      },
    ],
    faqs: [
      {
        q: "Are the pre-loaded DSR coefficients fixed?",
        a: "No. Pre-loaded rows reflect typical reference coefficients for PCC, RCC, brickwork, reinforcement, structural steel, mechanical equipment, HVAC, and piping. Every resource name, coefficient, unit, rate, overhead percentage, and GST rate is editable for your project site.",
      },
      {
        q: "Does the calculator upload my rate data or PDFs to a server?",
        a: "No. All unit-rate computations and PDF generation happen locally inside your browser session so your commercial pricing assumptions stay confidential.",
      },
    ],
    relatedLinks: [
      { label: "CPWD DSR Rate Analysis Guide", href: "/guides/cpwd-dsr-rate-analysis-explained" },
      { label: "Turnkey Estimation & Billing Service", href: "/services/estimation-billing-schedule" },
      { label: "MS Excel BOQ Workspace", href: "/tools/ms-excel" },
    ],
  },
  "ms-excel": {
    heading: "BOQ Spreadsheet Verification Guide for e-Procurement Bids",
    intro:
      "Bill of Quantities (BOQ) errors are one of the most common causes of commercial rejection or unintended under-quoting in Indian public procurement. Before uploading an .xls/.xlsx price schedule to portals like CPPP, NIC eProcurement, GeM, SAIL, or Coal India, bidders should inspect line-item quantities, units, and rate extensions thoroughly.",
    sections: [
      {
        title: "Critical BOQ Checks Before Uploading Your Price Bid",
        points: [
          "Unit Consistency: Confirm whether an item is priced per m³, per sqm, per MT, per kg, or per LS (lump sum) so decimal shifts do not occur.",
          "Quantity × Rate Extensions: Check that every line item's extended amount matches Quantity × Quoted Unit Rate without rounding discrepancies.",
          "Zero-Rate or Blank-Cell Rules: Many e-procurement BoQ templates reject blank rate cells or treat 0.00 as free-of-cost execution—verify the tender's Instructions to Bidders (ITB).",
          "GST Treatment in BOQ Columns: Confirm whether the template expects basic rate excluding GST or an all-inclusive rate in a single column.",
        ],
      },
      {
        title: "Using the Browser BOQ Workspace Safely",
        points: [
          "Load .xlsx or .csv schedules exported from tender portals or internal estimating sheets.",
          "Filter specific trade packages (Civil, Structural, Piping, Electrical) using live row search and inspect column totals immediately.",
          "Export clean .xlsx or .csv outputs without altering the original source file on your computer.",
        ],
      },
    ],
    faqs: [
      {
        q: "Should I upload an edited CSV/XLSX from this tool directly to a government portal?",
        a: "For NIC/CPPP portals that use macro-enabled protected BOQ workbooks (.xls with hidden validation sheets), always enter final rates into the buyer's original downloaded BOQ template. Use this workspace to inspect, verify totals, and prepare working schedules.",
      },
      {
        q: "Are my BOQ files uploaded to a server?",
        a: "No. Workbook parsing, cell editing, numeric summation, and export run 100% locally in your browser.",
      },
    ],
    relatedLinks: [
      { label: "BOQ Verification & Estimation Checklist", href: "/guides/boq-verification-and-turnkey-checklist" },
      { label: "Costing & Analysis Calculator", href: "/tools/calculator" },
      { label: "Bid Preparation Service", href: "/services/bid-preparation" },
    ],
  },
  "autocad-viewer": {
    heading: "Inspecting Tender Drawings & Layouts Before Bidding",
    intro:
      "Engineering drawings included with EPC and infrastructure tenders define foundations, structural steel connections, piping runs, equipment clearances, and site boundaries that text specifications alone cannot convey. Reviewing drawing layers and actual geometric extents early prevents costly scope omissions.",
    sections: [
      {
        title: "What Estimators Should Verify in Tender Drawings",
        points: [
          "Layer Separation: Toggle architectural, structural, MEP, utility, and dimension layers independently to isolate the scope relevant to your package.",
          "Drawing Revisions & Cloud Marks: Confirm that the drawing revision number matches the latest corrigendum or tender addendum.",
          "Extents & Scale Sanity Checks: Compare overall X/Y coordinate extents against BOQ earthwork, flooring, roofing, and boundary lengths.",
          "Hidden Interfaces: Inspect foundation anchor bolts, pipe rack crossings, duct clearances, and existing underground utilities before pricing.",
        ],
      },
      {
        title: "Converting DWG Files to ASCII DXF",
        points: [
          "Browsers cannot execute proprietary binary DWG parsers natively without desktop CAD licenses. Open your DWG in AutoCAD, BricsCAD, LibreCAD, or ODA File Converter and save as ASCII DXF (R2013 or R2018 DXF).",
          "Once exported as DXF, drop the file into this viewer to pan, zoom, inspect extents, and control layer visibility offline in your browser.",
        ],
      },
    ],
    faqs: [
      {
        q: "Which CAD entities does the browser viewer support?",
        a: "It renders ASCII DXF geometry including LINE, LWPOLYLINE, CIRCLE, and ARC entities across named layers, with full zoom, pan, and coordinate extent readouts.",
      },
      {
        q: "Do my proprietary project drawings stay private?",
        a: "Yes. Drawings are parsed and drawn directly onto an HTML5 canvas on your device; no file is transmitted over the network.",
      },
    ],
    relatedLinks: [
      { label: "Reading NIT & Bid Documents Guide", href: "/guides/reading-nit-and-bid-documents" },
      { label: "Extra Work Claims & Drawing Revisions", href: "/services/extra-claim" },
      { label: "Costing & Analysis Calculator", href: "/tools/calculator" },
    ],
  },
  "tender-document-tools": {
    heading: "Portal-Compliant Tender PDF Preparation Guide",
    intro:
      "Indian government and PSU e-procurement portals enforce strict PDF upload rules—often capping individual packet files at 5 MB, 10 MB, or 20 MB, banning password-protected files, and requiring legible scanned certificates. Preparing your technical bid documents cleanly avoids last-minute upload failures before the submission cutoff.",
    sections: [
      {
        title: "Common Indian Tender Portal PDF Requirements",
        points: [
          "Merge Packet-Wise Documents: Combine cover letters, Udyam/GST/PAN certificates, audited balance sheets, work completion certificates, and signed annexures into a single indexed Technical Bid PDF.",
          "Split Large Scanned Compilations: Extract only the required experience certificates or specific tender pages instead of uploading an entire 300-page document.",
          "Arrange Pages in Checklist Order: Match the exact serial sequence requested in the Notice Inviting Tender (NIT) so evaluators can verify eligibility quickly.",
          "Compress Without Losing Text Legibility: Use Fast re-packing for digital PDFs or Maximum (Ghostscript WebAssembly) compression at 150 DPI equivalent for image-heavy scans.",
        ],
      },
      {
        title: "Best Practices Before Final DSC Signing & Upload",
        points: [
          "Scan black-and-white forms at 150–200 DPI grayscale rather than 600 DPI full colour to keep file sizes compact while keeping stamps and signatures crisp.",
          "Verify every page orientation and check that no table columns or financial figures are clipped after merging or splitting.",
          "Keep a final unencrypted backup copy before applying Digital Signature Certificate (DSC) signing on the portal.",
        ],
      },
    ],
    faqs: [
      {
        q: "Are my confidential financial statements or work orders uploaded anywhere?",
        a: "No. Merging, splitting, page reordering, and Ghostscript WebAssembly PDF compression all execute 100% locally inside your browser tab.",
      },
      {
        q: "Which compression mode should I choose for scanned documents?",
        a: "Start with Fast mode; if the PDF contains large scanned images, the tool automatically switches to Maximum (Ghostscript WASM) mode using Recommended (ebook) or Smallest (screen) quality.",
      },
    ],
    relatedLinks: [
      { label: "Bid Preparation Service", href: "/services/bid-preparation" },
      { label: "Portal Registration Guide", href: "/services/registration" },
      { label: "Procurement & Bidding Guides", href: "/guides" },
    ],
  },
};

export function ToolReferenceGuide({ tool }: { tool: ToolSlug }) {
  const guide = TOOL_GUIDES[tool];

  return (
    <section
      aria-labelledby={`tool-guide-${tool}`}
      className="mx-auto mt-10 w-full max-w-6xl space-y-6 rounded-3xl border border-border bg-card/70 p-5 shadow-sm sm:p-8"
    >
      <div className="space-y-2 border-b border-border pb-5">
        <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-primary">
          <BookOpen className="h-4 w-4" /> Reference &amp; Best Practices
        </p>
        <h2 id={`tool-guide-${tool}`} className="text-xl font-extrabold tracking-tight sm:text-2xl">
          {guide.heading}
        </h2>
        <p className="max-w-4xl text-sm leading-6 text-muted-foreground">{guide.intro}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {guide.sections.map((section) => (
          <div key={section.title} className="space-y-3 rounded-2xl border border-border bg-background/70 p-5">
            <h3 className="text-base font-bold text-foreground">{section.title}</h3>
            <ul className="space-y-2 text-sm leading-6 text-muted-foreground">
              {section.points.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-foreground">
          <HelpCircle className="h-4 w-4 text-primary" /> Frequently Asked Questions
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          {guide.faqs.map((faq) => (
            <div key={faq.q} className="rounded-2xl border border-border bg-muted/30 p-4 space-y-1.5">
              <p className="text-sm font-bold text-foreground">{faq.q}</p>
              <p className="text-xs leading-6 text-muted-foreground sm:text-sm">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4 text-xs font-semibold">
        <span className="text-muted-foreground">Related resources:</span>
        {guide.relatedLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-primary transition hover:border-primary"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
