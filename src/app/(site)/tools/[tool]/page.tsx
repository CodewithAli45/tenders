import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AutoCadViewer } from "@/components/autocad-viewer";
import { CostCalculator } from "@/components/cost-calculator";
import { MsExcelTool } from "@/components/ms-excel-tool";
import { ToolReferenceGuide } from "@/components/tool-reference-guide";

type ValidTool = "calculator" | "ms-excel" | "autocad-viewer";

const TOOL_METADATA: Record<ValidTool, { title: string; description: string }> = {
  calculator: {
    title: "Costing & Rate Analysis Calculator (Civil, Steel, Mechanical, HVAC, Piping) | GovTender Pro",
    description:
      "Calculate engineering unit rates using editable DSR material and labour coefficients, location factors, contractor overheads, 1% labour cess, and GST with PDF rate analysis export.",
  },
  "ms-excel": {
    title: "MS Excel & CSV BOQ Workspace | GovTender Pro",
    description:
      "Open, search, edit, verify quantity × rate calculations, and export tender Bill of Quantities (BOQ) Excel and CSV spreadsheets locally in your browser.",
  },
  "autocad-viewer": {
    title: "Browser AutoCAD DXF Drawing Viewer | GovTender Pro",
    description:
      "Inspect technical EPC and civil DXF tender drawings directly in your browser with layer toggling, pan, zoom, and coordinate extent readouts.",
  },
};

const isValidTool = (value: string): value is ValidTool =>
  value === "calculator" || value === "ms-excel" || value === "autocad-viewer";

export function generateStaticParams() {
  return [
    { tool: "calculator" },
    { tool: "ms-excel" },
    { tool: "autocad-viewer" },
  ];
}

export async function generateMetadata({ params }: { params: Promise<{ tool: string }> }): Promise<Metadata> {
  const { tool } = await params;
  if (!isValidTool(tool)) {
    return { title: "Tool not found | GovTender Pro" };
  }
  const meta = TOOL_METADATA[tool];
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/tools/${tool}` },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ tool: string }> }) {
  const { tool } = await params;
  if (!isValidTool(tool)) notFound();

  return (
    <div className="space-y-8">
      {tool === "calculator" && <CostCalculator />}
      {tool === "ms-excel" && <MsExcelTool />}
      {tool === "autocad-viewer" && <AutoCadViewer />}
      <ToolReferenceGuide tool={tool} />
    </div>
  );
}
