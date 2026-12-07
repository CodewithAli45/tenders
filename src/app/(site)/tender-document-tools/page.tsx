import type { Metadata } from "next";
import { TenderDocumentToolsClient } from "@/components/tender-document-tools-client";
import { ToolReferenceGuide } from "@/components/tool-reference-guide";

export const metadata: Metadata = {
  title: "Tender Document Tools — Merge, Split, Reorder & Compress PDFs | GovTender Pro",
  description:
    "Prepare compliant technical and financial tender PDFs directly in your browser. Merge, split, arrange pages, and compress scanned documents for CPPP, GeM, SAIL, and IREPS uploads without uploading files to any server.",
  alternates: { canonical: "/tender-document-tools" },
};

export default function TenderDocumentToolsPage() {
  return (
    <div className="space-y-8">
      <TenderDocumentToolsClient />
      <ToolReferenceGuide tool="tender-document-tools" />
    </div>
  );
}
