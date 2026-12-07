export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ProcurementGuide {
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  readTime: string;
  publishedOn: string;
  updatedOn: string;
  summary: string;
  keyTakeaways: string[];
  sections: GuideSection[];
  relatedTools: { label: string; href: string }[];
}

export const procurementGuides: ProcurementGuide[] = [
  {
    slug: "reading-nit-and-bid-documents",
    title: "How to Read a Government Tender NIT & Bid Document Step-by-Step",
    shortTitle: "Reading an NIT & Bid Document",
    category: "Tender Assessment",
    readTime: "6 min read",
    publishedOn: "2026-11-18",
    updatedOn: "2026-12-04",
    summary:
      "A practical workflow for civil, structural, mechanical, and EPC contractors to review a Notice Inviting Tender (NIT), verify eligibility criteria, spot hidden commercial risks, and make a fast go/no-go decision.",
    keyTakeaways: [
      "Check Pre-Qualification Criteria (PQC) and similar-work definitions before starting detailed estimation.",
      "Read Special Conditions of Contract (SCC) alongside General Conditions of Contract (GCC)—SCC usually overrides GCC.",
      "Always verify the latest corrigenda and pre-bid minutes on the buyer portal before finalizing prices.",
    ],
    sections: [
      {
        heading: "1. Start with the Notice Inviting Tender (NIT) Snapshot",
        paragraphs: [
          "Every central government, state PWD, or PSU tender starts with an NIT summarizing the work title, estimated cost put to tender, Earnest Money Deposit (EMD), tender fee, completion period, pre-bid meeting schedule, and bid submission deadline.",
          "Rather than jumping straight into the BOQ or drawings, spend 20 minutes verifying whether the completion period, site location, and contract type (item-rate, percentage-rate, or turnkey lump-sum) match your current execution capacity and working capital.",
        ],
        bullets: [
          "Confirm the exact portal (CPPP, NIC eProcurement, GeM, SAIL, Coal India, NTPC, BHEL, or IREPS) and required Digital Signature Certificate (DSC) class.",
          "Check whether physical submission of original EMD instruments or integrity pacts is required before online closing.",
        ],
      },
      {
        heading: "2. Audit Technical & Financial Pre-Qualification Criteria (PQC)",
        paragraphs: [
          "Most technical disqualifications happen because bidders misread the 'similar work' definition or overlook year-wise turnover requirements. Check the exact number of qualifying contracts required—commonly one work of 80%, two works of 50%, or three works of 40% of estimated cost within the last 7 years.",
          "Verify whether completion certificates must come strictly from government/PSU clients or if private industrial experience accompanied by TDS certificates (Form 26AS / Form 16A) is accepted. If bidding as a Joint Venture or Consortium, check minimum equity shareholding and lead-partner rules.",
        ],
      },
      {
        heading: "3. Compare SCC Against GCC and Check Commercial Traps",
        paragraphs: [
          "Tender documents normally combine a standard General Conditions of Contract (GCC) with project-specific Special Conditions of Contract (SCC). Whenever there is a conflict, the SCC almost always governs.",
          "Pay close attention to payment milestones, retention money percentage, defect liability period (DLP), liquidated damages (LD) cap, free-issue material reconciliation clauses, and whether a Price Variation Clause (PVC) is included or explicitly excluded.",
        ],
        bullets: [
          "Check whether electricity, water, and labour camp land are free or chargeable.",
          "Verify testing, third-party inspection (TPI), and statutory clearance responsibilities.",
          "Confirm whether GST is included in the evaluated total or paid extra on invoice.",
        ],
      },
      {
        heading: "4. Organize Technical Annexures Early",
        paragraphs: [
          "Once you decide to bid, create a compliance checklist matching every form, affidavit, integrity pact, undertaking, and solvency format listed in the tender's Instructions to Bidders (ITB). Prepare clean, legible PDF packets early so portal upload size limits do not cause delays on submission day.",
        ],
      },
    ],
    relatedTools: [
      { label: "Tender Document Tools (PDF Merge/Compress)", href: "/tender-document-tools" },
      { label: "Bid Preparation Service", href: "/services/bid-preparation" },
    ],
  },
  {
    slug: "emd-bid-security-and-msme-exemptions",
    title: "Understanding EMD, Performance Security & MSE Exemptions in Indian Public Tenders",
    shortTitle: "EMD, PBG & MSE Exemptions",
    category: "Commercial & Compliance",
    readTime: "5 min read",
    publishedOn: "2026-11-20",
    updatedOn: "2026-12-04",
    summary:
      "How Earnest Money Deposit (EMD), Bid Security Declarations, Performance Bank Guarantees (PBG), and Micro & Small Enterprise (MSE) exemptions work across Indian government and PSU tenders.",
    keyTakeaways: [
      "MSE exemptions under the Public Procurement Policy depend on valid Udyam registration matching the tender's NIC activity.",
      "Always check whether a works contract allows MSE exemption—many pure works tenders still require full EMD.",
      "Verify Bank Guarantee format, claim-period extensions, and SFMS confirmation requirements well before bid opening.",
    ],
    sections: [
      {
        heading: "What Is Earnest Money Deposit (EMD)?",
        paragraphs: [
          "Earnest Money Deposit—also referred to as Bid Security—is a refundable guarantee submitted with a bid to confirm serious participation and protect the buyer if the selected bidder withdraws or fails to sign the contract after award.",
          "EMD in Indian public tenders typically ranges between 1% and 2% of the estimated contract value and may be accepted via online payment gateway, RTGS/NEFT, Demand Draft, Insurance Surety Bond, Fixed Deposit Receipt (FDR), or Bank Guarantee (BG) depending on the buyer's rules.",
        ],
      },
      {
        heading: "When MSE (Udyam) EMD Exemptions Apply — and When They Do Not",
        paragraphs: [
          "Under the Public Procurement Policy for Micro and Small Enterprises (MSEs), registered MSEs holding a valid Udyam Registration Certificate are often exempted from paying tender fees and EMD for goods and services tenders.",
          "However, contractors must carefully check the tender's eligibility clause: works contracts (civil construction, EPC, turnkey fabrication/erection) are frequently excluded from MSE EMD exemption by specific buyer manuals, or exemption may be granted only if the Udyam NIC code matches the primary scope of work. Assuming exemption without verifying the NIT leads to automatic technical rejection.",
        ],
      },
      {
        heading: "Performance Security (PBG) and Security Deposit After Award",
        paragraphs: [
          "Once a Letter of Acceptance (LoA) is issued, the successful bidder must furnish Performance Security (typically 3% to 5% of contract value, or as stipulated in the NIT) within the prescribed window—often 14 to 28 days.",
          "Additionally, running bills usually deduct a Retention Money / Security Deposit (often 5% per RA bill up to a stated ceiling) released only after completion and expiry of the Defect Liability Period (DLP). Factor the financing cost of Bank Guarantees and blocked cash flow into your overhead calculations.",
        ],
        bullets: [
          "Check whether the Bank Guarantee must be transmitted via Structured Financial Messaging System (SFMS) to the buyer's beneficiary bank.",
          "Ensure the BG validity covers completion time plus the required claim period (often 3 to 6 months beyond contract end).",
        ],
      },
    ],
    relatedTools: [
      { label: "Portal Registration Assistance", href: "/services/registration" },
      { label: "Costing & Analysis Workspace", href: "/tools/calculator" },
    ],
  },
  {
    slug: "cpwd-dsr-rate-analysis-explained",
    title: "CPWD DSR Rate Analysis Explained: Material Coefficients, Labour, Overheads, Cess & GST",
    shortTitle: "CPWD DSR Rate Analysis Explained",
    category: "Estimation & Costing",
    readTime: "7 min read",
    publishedOn: "2026-11-24",
    updatedOn: "2026-12-05",
    summary:
      "A breakdown of how civil, structural, mechanical, and piping unit rates are built from standard resource coefficients, local market rates, contractor overheads and profit, labour cess, and works-contract GST.",
    keyTakeaways: [
      "Schedule rates use theoretical material/labour coefficients plus sundries, carriage, and 15% contractor profit & overheads.",
      "Always replace reference rates with current local delivered prices for cement, aggregate, rebar, structural steel, and skilled gangs.",
      "Separate GST and 1% BOCW labour cess cleanly so you know your true net margin on item-rate and percentage-rate bids.",
    ],
    sections: [
      {
        heading: "Why Estimators Still Perform Rate Analysis When a DSR Exists",
        paragraphs: [
          "Public tenders frequently publish BOQ estimates based on CPWD Delhi Schedule of Rates (DSR) or state SORs, asking bidders to quote a percentage above/below or individual item rates. Quoting purely by guesswork against a DSR total is risky because DSR base rates may lag current steel, cement, diesel, or regional labour rates.",
          "Performing a ground-up rate analysis for the top 20% high-value BOQ items—which often account for 70–80% of contract value—immediately shows whether the department estimate is tight, balanced, or front-loaded.",
        ],
      },
      {
        heading: "Anatomy of a Standard Unit Rate",
        paragraphs: [
          "A transparent engineering rate analysis divides every BOQ unit (such as 1 m³ of M25 RCC, 1 MT of structural steel fabrication, or 1 RM of MS piping) into three direct resource groups: Materials, Labour, and Plant/Equipment.",
        ],
        bullets: [
          "Materials: Theoretical quantity per unit output plus standard wastage/bulking allowance, priced at landed site rate.",
          "Labour: Crew-day coefficients (mason, fitter, welder, bar bender, mazdoor/helper) priced at actual site wage rates including statutory PF/ESIC compliance.",
          "Plant & Sundries: Batching/mixing, crane hire, welding consumables, shuttering wear, scaffolding, and small tools.",
        ],
      },
      {
        heading: "Location Factor, 15% Overheads & Profit, Labour Cess, and GST",
        paragraphs: [
          "On top of direct cost, estimators add any site-specific location or height/lead factor, followed by contractor overheads and profit (traditionally 15% in CPWD analysis, covering site office, supervision, financing, insurance, and margin). Where applicable under state rules, 1% Building and Other Construction Workers (BOCW) welfare cess is accounted for.",
          "Finally, apply the relevant works-contract GST rate (commonly 18%, subject to specific government contract exemptions or notifications) so you can compare both GST-exclusive and GST-inclusive bid totals cleanly.",
        ],
      },
    ],
    relatedTools: [
      { label: "Open Costing & Analysis Calculator", href: "/tools/calculator" },
      { label: "Turnkey Estimation & Billing Service", href: "/services/estimation-billing-schedule" },
    ],
  },
  {
    slug: "drafting-pre-bid-clarifications",
    title: "How to Draft Effective Pre-Bid Clarifications for PSU & EPC Tenders",
    shortTitle: "Drafting Pre-Bid Clarifications",
    category: "Bidding Strategy",
    readTime: "5 min read",
    publishedOn: "2026-11-27",
    updatedOn: "2026-12-05",
    summary:
      "How to identify contradictions, missing specifications, and ambiguous BOQ items in tender documents and write concise, clause-referenced pre-bid queries that receive actionable buyer replies.",
    keyTakeaways: [
      "Cite exact document name, section, page number, and clause number for every query.",
      "Propose a specific, practical resolution instead of asking open-ended questions.",
      "Check both technical and commercial sections—ambiguities in taxes, free-issue items, and test standards cause major execution disputes.",
    ],
    sections: [
      {
        heading: "Why Pre-Bid Queries Protect Both Cost and Eligibility",
        paragraphs: [
          "Large EPC and PSU tender documents are often compiled across engineering, procurement, and commercial teams, leaving subtle contradictions between the NIT, BOQ descriptions, drawings, and Special Conditions of Contract.",
          "If a bidder guesses the buyer's intent and prices the cheaper interpretation, they face heavy financial exposure during execution; if they price the costlier interpretation, they may lose L1. Raising formal pre-bid clarifications puts official corrigenda on record for all bidders.",
        ],
      },
      {
        heading: "Structure of a Clear Clarification Schedule",
        paragraphs: [
          "Authorities typically specify an Excel or Word table for pre-bid queries. Keep each entry focused on a single issue with five columns: Serial Number, Tender Document & Clause Reference, Existing Provision, Clarification / Query Raised, and Suggested Amendment.",
        ],
        bullets: [
          "Clarify conflicting BOQ units vs. drawing dimensions or material grades (e.g., IS 2062 E250 vs. E350 steel).",
          "Confirm approved vendor/make lists and whether equivalent makes are acceptable.",
          "Ask for confirmation on eligibility experience equivalencies, tax treatment, and completion extensions for delayed site handover.",
        ],
      },
      {
        heading: "Timing and Submission Discipline",
        paragraphs: [
          "Submit clarifications well before the cut-off date in the prescribed email/portal format, and monitor the portal daily afterward. Official replies issued via a Corrigendum or Pre-Bid Minutes become binding parts of the contract and must be signed and uploaded with your bid.",
        ],
      },
    ],
    relatedTools: [
      { label: "Clarification Submission Service", href: "/services/clarification-submission" },
      { label: "AutoCAD DXF Drawing Viewer", href: "/tools/autocad-viewer" },
    ],
  },
  {
    slug: "boq-verification-and-turnkey-checklist",
    title: "BOQ Verification & Turnkey Lump-Sum Estimation Checklist for Contractors",
    shortTitle: "BOQ & Turnkey Estimation Checklist",
    category: "Estimation & Costing",
    readTime: "6 min read",
    publishedOn: "2026-11-30",
    updatedOn: "2026-12-06",
    summary:
      "A systematic checklist for auditing Bill of Quantities (BOQ) schedules and pricing turnkey lump-sum packages where omitted scope items remain the contractor's responsibility.",
    keyTakeaways: [
      "Audit BOQ quantities against tender drawings—do not assume portal quantities are error-free.",
      "In lump-sum turnkey packages, implied works (temporary roads, dewatering, testing, commissioning) must be explicitly priced.",
      "Align your billing schedule milestones with actual site cash outflow so working capital stays positive.",
    ],
    sections: [
      {
        heading: "Item-Rate BOQ vs. Turnkey Lump-Sum Risk",
        paragraphs: [
          "In an item-rate contract, you are generally paid for actual executed quantities certified at site, subject to deviation limits. In a turnkey or EPC lump-sum contract, however, the bidder accepts responsibility for delivering a complete, functional facility within a fixed price.",
          "That difference changes how you audit the tender: for turnkey tenders, any work omitted from an indicative schedule—yet required by the technical specification or drawings to commission the plant or building—is still inside your lump-sum scope.",
        ],
      },
      {
        heading: "Five-Point BOQ Audit Before Quoting",
        paragraphs: [
          "Before entering final numbers into the e-procurement spreadsheet, run a structured check across every trade package:",
        ],
        bullets: [
          "Units & Multipliers: Verify m² vs. m³, kg vs. MT, and Running Metre vs. Lump Sum entries.",
          "Drawing Cross-Check: Compare key quantities (concrete volume, reinforcement ratio, structural steel tonnage, pipeline length) against tender drawings.",
          "Wastage & Accessories: Confirm whether fasteners, gaskets, welding electrodes, primer/finish coats, earthing, and hydro-testing are separate BOQ lines or deemed included.",
          "Site Logistics & Access: Account for crane mobilization, night-work restrictions inside operating PSU plants, and local haulage limits.",
          "Billing Breakup Alignment: Where you submit a Billing Schedule (BBU), avoid back-loading high value onto final commissioning alone when major procurement occurs early.",
        ],
      },
    ],
    relatedTools: [
      { label: "Open MS Excel BOQ Workspace", href: "/tools/ms-excel" },
      { label: "Turnkey Estimation & Billing Service", href: "/services/estimation-billing-schedule" },
    ],
  },
  {
    slug: "price-variation-clauses-in-construction",
    title: "Price Variation (PVC) Clauses in Construction Contracts: Base Date, Indices & Ceiling Rules",
    shortTitle: "Price Variation (PVC) Clauses",
    category: "Contract Management",
    readTime: "6 min read",
    publishedOn: "2026-12-02",
    updatedOn: "2026-12-06",
    summary:
      "How price escalation and de-escalation formulas work in Indian infrastructure and PSU contracts, including base-date rules, WPI/RBI/labour indices, fixed components, and cumulative ceilings.",
    keyTakeaways: [
      "Price variation applies only when a signed contract explicitly includes a PVC clause and meets duration/schedule conditions.",
      "Every contract specifies its own fixed non-adjustable component, index weights, base date, and official index publisher.",
      "Extensions of time (EOT) without buyer-attributed delay often freeze indices at the original scheduled completion date.",
    ],
    sections: [
      {
        heading: "Why Price Variation Exists in Multi-Year Contracts",
        paragraphs: [
          "Construction and EPC projects spanning 12 to 36 months face major fluctuations in cement, reinforcement/structural steel, bitumen, fuel, and statutory minimum wages. A Price Variation Clause (PVC) adjusts eligible billed value up or down using published indices rather than forcing contractors to pad bids with speculative inflation premiums.",
        ],
      },
      {
        heading: "Key Elements of a Contract PVC Formula",
        paragraphs: [
          "Although formulas vary across CPWD, NHAI, SAIL, Railways, and state PWDs, almost all follow a weighted index ratio structure: a fixed non-adjustable portion (often 15% to 40%) plus weighted ratios comparing current period indices against base-date indices for cement, steel, labour, fuel, and other materials.",
        ],
        bullets: [
          "Base Date: Defined in the contract (commonly 28 days before bid submission or financial bid opening—never assume without checking).",
          "Official Index Sources: Verify whether Wholesale Price Index (Office of Economic Adviser), RBI Bulletins, or State Labour Commissioner minimum wages are cited.",
          "Exclusions & Ceilings: Secured advances, free-issue client materials, and extra items priced on current market rates are usually excluded from PVC; some contracts also cap cumulative adjustment at a maximum percentage of contract value.",
        ],
      },
      {
        heading: "Checking Applicability Before Raising a PVC Bill",
        paragraphs: [
          "Before submitting a price adjustment claim, verify contract duration eligibility (many clauses apply only to contracts exceeding 12 months), confirm whether work was executed within the approved completion period or granted EOT with PVC benefit, and reconcile any amendments that supersede the standard GCC clause.",
        ],
      },
    ],
    relatedTools: [
      { label: "Price Variation Reference & Calculator", href: "/services/price-variation" },
      { label: "Extra Claims & Deviations Service", href: "/services/extra-claim" },
    ],
  },
];

export const getGuideBySlug = (slug: string) =>
  procurementGuides.find((guide) => guide.slug === slug);
