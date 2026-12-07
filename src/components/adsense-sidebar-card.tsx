"use client";

import { Calculator, FileSpreadsheet, FileText, Layers, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

const ADSENSE_CLIENT =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || "ca-pub-3589914059827617";
const ADSENSE_SLOT =
  process.env.NEXT_PUBLIC_ADSENSE_DASHBOARD_SLOT?.trim() || "";

const WORKSPACE_TOOLS = [
  {
    label: "Costing & Analysis",
    detail: "Civil, Steel, Mechanical, HVAC & Piping",
    href: "/tools/calculator",
    icon: Calculator,
  },
  {
    label: "MS Excel BOQ",
    detail: "Edit, calculate & export BOQs",
    href: "/tools/ms-excel",
    icon: FileSpreadsheet,
  },
  {
    label: "Tender Document Tools",
    detail: "Prepare & compress portal PDFs",
    href: "/tender-document-tools",
    icon: FileText,
  },
  {
    label: "AutoCAD Viewer",
    detail: "Inspect DXF & blueprint drawings",
    href: "/tools/autocad-viewer",
    icon: Layers,
  },
];

export function AdsenseSidebarCard() {
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);
  const [adStatus, setAdStatus] = useState<"loading" | "filled" | "unfilled">(
    ADSENSE_SLOT ? "loading" : "unfilled"
  );

  useEffect(() => {
    if (!ADSENSE_SLOT || adStatus === "unfilled") return;
    const el = insRef.current;
    if (!el) return;

    const syncStatus = () => {
      const attr = el.getAttribute("data-ad-status");
      if (attr === "filled") {
        setAdStatus("filled");
      } else if (attr === "unfilled") {
        setAdStatus("unfilled");
      }
    };

    const observer = new MutationObserver(syncStatus);
    observer.observe(el, {
      attributes: true,
      attributeFilter: ["data-ad-status"],
    });

    if (!pushedRef.current) {
      pushedRef.current = true;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // Fallback timer below marks adStatus as unfilled
      }
    }

    syncStatus();

    const fallbackTimer = window.setTimeout(() => {
      if (el.getAttribute("data-ad-status") !== "filled") {
        setAdStatus("unfilled");
      }
    }, 3500);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [adStatus]);

  if (ADSENSE_SLOT && adStatus !== "unfilled") {
    return (
      <section
        aria-label="Sponsored"
        className="rounded-2xl border border-border bg-card/70 p-3.5 shadow-sm"
      >
        <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Advertisement
        </p>
        <div className="min-h-[210px] w-full overflow-hidden rounded-xl">
          <ins
            ref={insRef}
            className="adsbygoogle block w-full"
            style={{ display: "block", minHeight: "210px" }}
            data-ad-client={ADSENSE_CLIENT}
            data-ad-slot={ADSENSE_SLOT}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Tender Workspace Tools"
      className="rounded-2xl border border-border bg-card/70 p-3.5 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          Bidding Toolkit
        </h2>
        <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">
          Free Tools
        </span>
      </div>
      <div className="mt-2.5 space-y-1.5">
        {WORKSPACE_TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.href}
              href={tool.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2.5 rounded-xl border border-border/70 bg-background/70 px-2.5 py-2 transition hover:border-primary/40 hover:bg-primary/[0.04]"
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-foreground group-hover:text-primary">
                  {tool.label}
                </p>
                <p className="truncate text-[10px] text-muted-foreground">
                  {tool.detail}
                </p>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-60 transition group-hover:text-primary group-hover:opacity-100" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
