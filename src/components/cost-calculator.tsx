"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import {
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cog,
  Download,
  FileText,
  HardHat,
  Layers,
  Plus,
  RotateCcw,
  Trash2,
  Workflow,
} from "lucide-react";

type CategoryId = "civil" | "steel" | "mechanical" | "hvac" | "utilities";
type CivilWorkId = "pcc" | "rcc" | "brickwork" | "reinforcement";
type SteelWorkId = "fabrication" | "erection" | "sheeting";
type MechanicalWorkId = "pumps" | "tanks" | "cranes";
type HvacWorkId = "chiller_ahu" | "ducting" | "vrf";
type UtilitiesWorkId = "ms_piping" | "ss_piping" | "hdpe_utilities";
type ResourceGroup = "Material" | "Labour" | "Plant / other";

type ResourceTemplate = {
  name: string;
  unit: string;
  coefficient: string;
  dsrRate: string;
  group: ResourceGroup;
};

type ResourceRow = {
  id: number;
  name: string;
  unit: string;
  coefficient: string;
  rate: string;
  group: ResourceGroup;
};

type WorkVariantSpec = {
  id: string;
  label: string;
  dsrCode: string;
  unitLabel: string;
  description: string;
  rows: ResourceTemplate[];
};

type WorkSpec = {
  title: string;
  shortLabel: string;
  variants: WorkVariantSpec[];
};

type Estimate = {
  variantLabel: string;
  unitLabel: string;
  materialTotal: number;
  labourMachineTotal: number;
  directTotal: number;
  locationAmount: number;
  overheadAmount: number;
  cessAmount: number;
  unitRateExclGst: number;
  gstRate: number;
  gstAmount: number;
  totalInclGst: number;
};

const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

const formatPdfNumber = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

const formatPdfMoney = (value: number) => `Rs. ${formatPdfNumber(value)}`;

const toPdfText = (value: string) =>
  value
    .replace(/₹/g, "Rs. ")
    .replace(/³/g, "3")
    .replace(/²/g, "2")
    .replace(/[•–—]/g, "-")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "");

const wrapPdfText = (
  text: string,
  maxWidth: number,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  size: number
) => {
  const words = toPdfText(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
};

const parseAmount = (value: string) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : 0;
};

type PdfExportPayload = {
  pdfSubtitle: string;
  qtyColumn: string;
  rateColumn: string;
  workTitle: string;
  variantLabel: string;
  dsrCode: string;
  unitLabel: string;
  description: string;
  rows: ResourceRow[];
  locationRate: string;
  overheadRate: string;
  cessRate: string;
  gstRate: string;
  materialTotal: number;
  labourMachineTotal: number;
  directTotal: number;
  locationAmount: number;
  overheadAmount: number;
  cessAmount: number;
  unitRateExclGst: number;
  gstAmount: number;
  totalInclGst: number;
};

async function exportRateAnalysisPdf(payload: PdfExportPayload) {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28; // A4
  const pageHeight = 841.89;
  const margin = 36;
  const contentWidth = pageWidth - margin * 2;
  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  const ensureSpace = (needed: number) => {
    if (y - needed < margin) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }
  };

  // Top Header Banner
  page.drawRectangle({
    x: margin,
    y: y - 46,
    width: contentWidth,
    height: 46,
    color: rgb(0.72, 0.42, 0.21),
  });
  page.drawText(toPdfText(payload.pdfSubtitle), {
    x: margin + 12,
    y: y - 18,
    size: 12,
    font: bold,
    color: rgb(1, 1, 1),
  });
  page.drawText(
    toPdfText(
      `${payload.workTitle} | ${payload.variantLabel} (${payload.dsrCode}) | Unit: per ${payload.unitLabel}`
    ),
    {
      x: margin + 12,
      y: y - 35,
      size: 8.5,
      font,
      color: rgb(0.98, 0.94, 0.9),
    }
  );
  y -= 58;

  // Detailed Description Box
  const descTitle = toPdfText(`Description (${payload.dsrCode}):`);
  const descLines = wrapPdfText(payload.description, contentWidth - 22, font, 8.5);
  const descHeight = (1 + descLines.length) * 12 + 16;
  ensureSpace(descHeight + 10);
  page.drawRectangle({
    x: margin,
    y: y - descHeight,
    width: contentWidth,
    height: descHeight,
    color: rgb(0.97, 0.96, 0.95),
    borderColor: rgb(0.85, 0.85, 0.85),
    borderWidth: 0.75,
  });
  page.drawRectangle({
    x: margin,
    y: y - descHeight,
    width: 3,
    height: descHeight,
    color: rgb(0.72, 0.42, 0.21),
  });
  page.drawText(descTitle, {
    x: margin + 10,
    y: y - 15,
    size: 8.5,
    font: bold,
    color: rgb(0.65, 0.35, 0.15),
  });
  descLines.forEach((line, i) => {
    page.drawText(line, {
      x: margin + 10,
      y: y - 28 - i * 12,
      size: 8.5,
      font,
      color: rgb(0.16, 0.17, 0.19),
    });
  });
  y -= descHeight + 14;

  // Table Columns (no delete/action column)
  const cols = {
    desc: { x: margin, w: 214 },
    cat: { x: margin + 214, w: 72 },
    qty: { x: margin + 286, w: 58 },
    unit: { x: margin + 344, w: 48 },
    rate: { x: margin + 392, w: 64 },
    amt: { x: margin + 456, w: contentWidth - 456 },
  };

  const drawRightText = (
    text: string,
    rightX: number,
    rowY: number,
    size: number,
    useBold = false,
    color = rgb(0.13, 0.14, 0.16)
  ) => {
    const f = useBold ? bold : font;
    const safe = toPdfText(text);
    const w = f.widthOfTextAtSize(safe, size);
    page.drawText(safe, { x: rightX - w, y: rowY, size, font: f, color });
  };

  const drawCenterText = (
    text: string,
    centerX: number,
    rowY: number,
    size: number,
    useBold = false,
    color = rgb(0.13, 0.14, 0.16)
  ) => {
    const f = useBold ? bold : font;
    const safe = toPdfText(text);
    const w = f.widthOfTextAtSize(safe, size);
    page.drawText(safe, { x: centerX - w / 2, y: rowY, size, font: f, color });
  };

  // Table Header
  ensureSpace(24);
  page.drawRectangle({
    x: margin,
    y: y - 20,
    width: contentWidth,
    height: 20,
    color: rgb(0.92, 0.93, 0.94),
    borderColor: rgb(0.82, 0.84, 0.85),
    borderWidth: 0.6,
  });
  page.drawText("Description of Resource", {
    x: cols.desc.x + 6,
    y: y - 13,
    size: 8,
    font: bold,
    color: rgb(0.25, 0.27, 0.3),
  });
  page.drawText("Category", {
    x: cols.cat.x + 4,
    y: y - 13,
    size: 8,
    font: bold,
    color: rgb(0.25, 0.27, 0.3),
  });
  drawCenterText(payload.qtyColumn, cols.qty.x + cols.qty.w / 2, y - 13, 8, true, rgb(0.25, 0.27, 0.3));
  drawCenterText("Unit", cols.unit.x + cols.unit.w / 2, y - 13, 8, true, rgb(0.25, 0.27, 0.3));
  drawRightText(payload.rateColumn, cols.rate.x + cols.rate.w - 4, y - 13, 8, true, rgb(0.25, 0.27, 0.3));
  drawRightText("Amount (Rs.)", cols.amt.x + cols.amt.w - 6, y - 13, 8, true, rgb(0.25, 0.27, 0.3));
  y -= 20;

  // Table Resource Rows
  for (const row of payload.rows) {
    const qtyVal = parseAmount(row.coefficient);
    const rateVal = parseAmount(row.rate);
    const amtVal = qtyVal * rateVal;
    const rowH = 18;
    ensureSpace(rowH);
    page.drawRectangle({
      x: margin,
      y: y - rowH,
      width: contentWidth,
      height: rowH,
      borderColor: rgb(0.88, 0.89, 0.9),
      borderWidth: 0.4,
    });
    const nameLines = wrapPdfText(row.name, cols.desc.w - 10, font, 8);
    page.drawText(nameLines[0] ?? "", {
      x: cols.desc.x + 6,
      y: y - 12,
      size: 8,
      font,
      color: rgb(0.13, 0.14, 0.16),
    });
    page.drawText(toPdfText(row.group), {
      x: cols.cat.x + 4,
      y: y - 12,
      size: 7.5,
      font,
      color: rgb(0.35, 0.37, 0.4),
    });
    const qtyStr = Number.isInteger(qtyVal)
      ? String(qtyVal)
      : qtyVal.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
    drawCenterText(qtyStr, cols.qty.x + cols.qty.w / 2, y - 12, 8);
    drawCenterText(row.unit, cols.unit.x + cols.unit.w / 2, y - 12, 8);
    drawRightText(formatPdfNumber(rateVal), cols.rate.x + cols.rate.w - 4, y - 12, 8);
    drawRightText(formatPdfNumber(amtVal), cols.amt.x + cols.amt.w - 6, y - 12, 8, true);
    y -= rowH;
  }

  // Table Footer Summary Rows
  const footerRows: {
    label: string;
    pct?: string;
    amount: number;
    fill?: ReturnType<typeof rgb>;
    boldText?: boolean;
    textColor?: ReturnType<typeof rgb>;
  }[] = [
    {
      label: "Direct Resource Cost (Material + Labour & Machine)",
      amount: payload.directTotal,
      fill: rgb(0.95, 0.96, 0.96),
      boldText: true,
    },
    {
      label: "Location / Accessibility Allowance",
      pct: `${payload.locationRate || 0}%`,
      amount: payload.locationAmount,
    },
    {
      label: "Overheads & Contractor Profit",
      pct: `${payload.overheadRate || 0}%`,
      amount: payload.overheadAmount,
    },
    {
      label: "Labour Cess",
      pct: `${payload.cessRate || 0}%`,
      amount: payload.cessAmount,
    },
    {
      label: "Unit Rate (Excl. GST)",
      amount: payload.unitRateExclGst,
      fill: rgb(0.98, 0.94, 0.91),
      boldText: true,
      textColor: rgb(0.65, 0.35, 0.15),
    },
    {
      label: "GST",
      pct: `${payload.gstRate || 0}%`,
      amount: payload.gstAmount,
    },
    {
      label: "Total Unit Rate (Incl. GST)",
      amount: payload.totalInclGst,
      fill: rgb(0.9, 0.96, 0.92),
      boldText: true,
      textColor: rgb(0.15, 0.46, 0.28),
    },
  ];

  for (const item of footerRows) {
    const rowH = 19;
    ensureSpace(rowH);
    page.drawRectangle({
      x: margin,
      y: y - rowH,
      width: contentWidth,
      height: rowH,
      color: item.fill ?? rgb(1, 1, 1),
      borderColor: rgb(0.84, 0.86, 0.87),
      borderWidth: 0.5,
    });
    const textColor = item.textColor ?? rgb(0.15, 0.16, 0.18);
    drawRightText(item.label, cols.rate.x - 6, y - 13, 8, Boolean(item.boldText), textColor);
    if (item.pct) {
      drawRightText(
        item.pct,
        cols.rate.x + cols.rate.w - 4,
        y - 13,
        8,
        false,
        rgb(0.35, 0.37, 0.4)
      );
    }
    drawRightText(
      formatPdfNumber(item.amount),
      cols.amt.x + cols.amt.w - 6,
      y - 13,
      8.5,
      true,
      textColor
    );
    y -= rowH;
  }

  y -= 16;

  // Right-Sidebar Summary Block
  const summaryRows = [
    {
      label: `Unit Rate (Excl. GST) / ${payload.unitLabel}`,
      value: formatPdfMoney(payload.unitRateExclGst),
      accent: rgb(0.65, 0.35, 0.15),
    },
    {
      label: "Total Material Cost",
      value: formatPdfMoney(payload.materialTotal),
      accent: rgb(0.15, 0.16, 0.18),
    },
    {
      label: "Total Labour & Machine Cost",
      value: formatPdfMoney(payload.labourMachineTotal),
      accent: rgb(0.15, 0.16, 0.18),
    },
    {
      label: "Location + Overheads + Labour Cess",
      value: formatPdfMoney(
        payload.locationAmount + payload.overheadAmount + payload.cessAmount
      ),
      accent: rgb(0.15, 0.16, 0.18),
    },
    {
      label: `GST (${payload.gstRate || 0}%)`,
      value: formatPdfMoney(payload.gstAmount),
      accent: rgb(0.15, 0.16, 0.18),
    },
    {
      label: `Total Cost Including GST / ${payload.unitLabel}`,
      value: formatPdfMoney(payload.totalInclGst),
      accent: rgb(0.15, 0.46, 0.28),
    },
  ];
  const boxHeight = summaryRows.length * 18 + 28;
  ensureSpace(boxHeight);
  page.drawRectangle({
    x: margin,
    y: y - boxHeight,
    width: contentWidth,
    height: boxHeight,
    color: rgb(0.98, 0.98, 0.98),
    borderColor: rgb(0.8, 0.82, 0.84),
    borderWidth: 0.75,
  });
  page.drawText("SUMMARY BREAKDOWN", {
    x: margin + 10,
    y: y - 16,
    size: 8.5,
    font: bold,
    color: rgb(0.4, 0.43, 0.46),
  });
  summaryRows.forEach((entry, idx) => {
    const rowY = y - 34 - idx * 18;
    page.drawText(toPdfText(entry.label), {
      x: margin + 10,
      y: rowY,
      size: 8.5,
      font: idx === 0 || idx === summaryRows.length - 1 ? bold : font,
      color: entry.accent,
    });
    drawRightText(entry.value, margin + contentWidth - 10, rowY, 9, true, entry.accent);
  });

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const slug = payload.variantLabel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  link.href = url;
  link.download = `${slug || "rate"}-analysis.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const noSpinnerClass =
  "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

const GROUP_BADGES: Record<ResourceGroup, string> = {
  Material: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  Labour: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
  "Plant / other": "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
};

function buildConcreteVariant({
  id,
  label,
  dsrCode,
  description,
  cementQty,
  plasticizerQty,
  includePumping,
}: {
  id: string;
  label: string;
  dsrCode: string;
  description: string;
  cementQty: string;
  plasticizerQty?: string;
  includePumping?: boolean;
}): WorkVariantSpec {
  const rows: ResourceTemplate[] = [
    { name: "40 mm stone aggregate", unit: "m³", coefficient: "0.650", dsrRate: "1650", group: "Material" },
    { name: "20 mm stone aggregate", unit: "m³", coefficient: "0.240", dsrRate: "1800", group: "Material" },
    { name: "Coarse sand (Zone III)", unit: "m³", coefficient: "0.470", dsrRate: "1950", group: "Material" },
    { name: "Cement (OPC 43/53 Grade)", unit: "tonne", coefficient: cementQty, dsrRate: "6800", group: "Material" },
    ...(plasticizerQty
      ? [{ name: "Plasticizer / superplasticizer", unit: "kg", coefficient: plasticizerQty, dsrRate: "110", group: "Material" as const }]
      : []),
    { name: "Batching / mixer charges", unit: "m³", coefficient: "1", dsrRate: includePumping ? "550" : "320", group: "Plant / other" },
    ...(includePumping
      ? [{ name: "Concrete pumping charges", unit: "m³", coefficient: "1", dsrRate: "260", group: "Plant / other" as const }]
      : []),
    { name: "Mason (average)", unit: "day", coefficient: "0.170", dsrRate: "936", group: "Labour" },
    { name: "Beldar", unit: "day", coefficient: "2.000", dsrRate: "775", group: "Labour" },
    { name: "Bhisti", unit: "day", coefficient: "0.900", dsrRate: "849", group: "Labour" },
    { name: "Needle vibrator", unit: "day", coefficient: "0.070", dsrRate: "550", group: "Plant / other" },
    { name: "Sundries & curing tools", unit: "LS", coefficient: "13", dsrRate: "2.50", group: "Plant / other" },
  ];
  return { id, label, dsrCode, unitLabel: "m³", description, rows };
}

const CIVIL_WORKS: Record<CivilWorkId, WorkSpec> = {
  pcc: {
    title: "PCC (Plain Cement Concrete)",
    shortLabel: "PCC",
    variants: [
      buildConcreteVariant({
        id: "M7.5",
        label: "PCC M7.5 (1:4:8)",
        dsrCode: "CPWD DSR 4.1.8",
        cementQty: "0.170",
        description:
          "Providing and laying in position cement concrete of specified grade excluding the cost of centering and shuttering - All work up to plinth level: 1:4:8 (1 Cement : 4 coarse sand (Zone-III) : 8 graded stone aggregate 40 mm nominal size).",
      }),
      buildConcreteVariant({
        id: "M10",
        label: "PCC M10 (1:3:6)",
        dsrCode: "CPWD DSR 4.1.5 / 4.20",
        cementQty: "0.220",
        plasticizerQty: "1.100",
        includePumping: true,
        description:
          "Providing and laying in position cement concrete of specified grade excluding the cost of centering and shuttering - All work up to plinth level: 1:3:6 (1 Cement : 3 coarse sand (Zone-III) : 6 graded stone aggregate 40/20 mm nominal size).",
      }),
    ],
  },
  rcc: {
    title: "RCC (Reinforced Cement Concrete)",
    shortLabel: "RCC",
    variants: [
      buildConcreteVariant({
        id: "M15",
        label: "RCC M15",
        dsrCode: "CPWD DSR 4.20 / 5.1",
        cementQty: "0.240",
        plasticizerQty: "1.200",
        includePumping: true,
        description:
          "Providing and laying in position machine batched and machine mixed M-15 grade cement concrete for reinforced cement concrete work, using coarse aggregate and coarse sand (Zone-III), excluding cost of centering, shuttering, finishing and reinforcement.",
      }),
      buildConcreteVariant({
        id: "M20",
        label: "RCC M20",
        dsrCode: "CPWD DSR 4.20 / 5.33",
        cementQty: "0.270",
        plasticizerQty: "1.350",
        includePumping: true,
        description:
          "Providing and laying in position machine batched and machine mixed design mix M-20 grade cement concrete for reinforced cement concrete work, using cement content as per approved design mix, including pumping of concrete to site of laying, excluding centering, shuttering and reinforcement.",
      }),
      buildConcreteVariant({
        id: "M25",
        label: "RCC M25",
        dsrCode: "CPWD DSR 4.20 / 5.33.1",
        cementQty: "0.300",
        plasticizerQty: "1.500",
        includePumping: true,
        description:
          "Providing and laying in position machine batched and machine mixed design mix M-25 grade cement concrete for reinforced cement concrete work, using cement content as per approved design mix, including pumping and admixture, excluding centering, shuttering and reinforcement.",
      }),
      buildConcreteVariant({
        id: "M30",
        label: "RCC M30",
        dsrCode: "CPWD DSR 4.20 / 5.33.2",
        cementQty: "0.340",
        plasticizerQty: "1.700",
        includePumping: true,
        description:
          "Providing and laying in position machine batched and machine mixed design mix M-30 grade cement concrete for structural reinforced cement concrete work, including pumping and superplasticizer admixture, excluding centering, shuttering and reinforcement.",
      }),
    ],
  },
  brickwork: {
    title: "Brickwork Masonry",
    shortLabel: "Brickwork",
    variants: [
      {
        id: "CM1:6",
        label: "Brickwork CM 1:6 (Foundation & Plinth)",
        dsrCode: "CPWD DSR 6.1.2",
        unitLabel: "m³",
        description:
          "Brick work with common burnt clay F.P.S. (non-modular) bricks of class designation 7.5 in foundation and plinth in Cement Mortar 1:6 (1 cement : 6 coarse sand), complete as per specifications.",
        rows: [
          { name: "Common burnt clay bricks (Class 7.5)", unit: "1000 nos", coefficient: "0.494", dsrRate: "7200", group: "Material" },
          { name: "Coarse sand (Zone III)", unit: "m³", coefficient: "0.250", dsrRate: "1950", group: "Material" },
          { name: "Cement (OPC 43 Grade)", unit: "tonne", coefficient: "0.063", dsrRate: "6800", group: "Material" },
          { name: "Mason (average)", unit: "day", coefficient: "0.720", dsrRate: "936", group: "Labour" },
          { name: "Beldar", unit: "day", coefficient: "1.300", dsrRate: "775", group: "Labour" },
          { name: "Bhisti", unit: "day", coefficient: "0.260", dsrRate: "849", group: "Labour" },
          { name: "Scaffolding & sundries", unit: "LS", coefficient: "1", dsrRate: "85", group: "Plant / other" },
        ],
      },
      {
        id: "CM1:4",
        label: "Brickwork CM 1:4 (Superstructure)",
        dsrCode: "CPWD DSR 6.4.1",
        unitLabel: "m³",
        description:
          "Brick work with common burnt clay F.P.S. (non-modular) bricks of class designation 7.5 in superstructure above plinth level up to floor V level in Cement Mortar 1:4 (1 cement : 4 coarse sand).",
        rows: [
          { name: "Common burnt clay bricks (Class 7.5)", unit: "1000 nos", coefficient: "0.494", dsrRate: "7200", group: "Material" },
          { name: "Coarse sand (Zone III)", unit: "m³", coefficient: "0.250", dsrRate: "1950", group: "Material" },
          { name: "Cement (OPC 43 Grade)", unit: "tonne", coefficient: "0.095", dsrRate: "6800", group: "Material" },
          { name: "Mason (average)", unit: "day", coefficient: "0.800", dsrRate: "936", group: "Labour" },
          { name: "Beldar", unit: "day", coefficient: "1.450", dsrRate: "775", group: "Labour" },
          { name: "Bhisti", unit: "day", coefficient: "0.280", dsrRate: "849", group: "Labour" },
          { name: "Scaffolding & sundries", unit: "LS", coefficient: "1", dsrRate: "145", group: "Plant / other" },
        ],
      },
    ],
  },
  reinforcement: {
    title: "Reinforcement Steel",
    shortLabel: "Reinforcement",
    variants: [
      {
        id: "Fe500D",
        label: "TMT Bars Fe-500D (per ton)",
        dsrCode: "CPWD DSR 5.22.6",
        unitLabel: "ton",
        description:
          "Steel reinforcement for R.C.C. work including straightening, cutting, bending, placing in position and binding all complete up to plinth / superstructure level: Thermo-Mechanically Treated bars of grade Fe-500D or more.",
        rows: [
          { name: "TMT steel bars Fe-500D (incl. 5% wastage)", unit: "ton", coefficient: "1.050", dsrRate: "68000", group: "Material" },
          { name: "Annealed GI binding wire", unit: "kg", coefficient: "10.000", dsrRate: "95", group: "Material" },
          { name: "Blacksmith / Bar bender", unit: "day", coefficient: "12.000", dsrRate: "936", group: "Labour" },
          { name: "Beldar (helper)", unit: "day", coefficient: "12.000", dsrRate: "775", group: "Labour" },
          { name: "Tools, spacers & sundries", unit: "LS", coefficient: "1", dsrRate: "1500", group: "Plant / other" },
        ],
      },
    ],
  },
};

const STEEL_WORKS: Record<SteelWorkId, WorkSpec> = {
  fabrication: {
    title: "Structural Steel Fabrication",
    shortLabel: "Fabrication",
    variants: [
      {
        id: "ISMB",
        label: "ISMB / Built-up Sections (per ton)",
        dsrCode: "CPWD DSR 10.2",
        unitLabel: "ton",
        description:
          "Structural steel work in single section or built-up sections, trusses and framed work, including cutting, welding, gusset plates and applying a priming coat of approved steel primer at shop or site.",
        rows: [
          { name: "Structural steel sections (MS Plates, ISMB, Angles, Channels incl. 5% wastage)", unit: "ton", coefficient: "1.050", dsrRate: "64000", group: "Material" },
          { name: "Welding electrodes (E6013 / E7018) & gas", unit: "kg", coefficient: "12.000", dsrRate: "165", group: "Material" },
          { name: "Red oxide zinc chromate primer", unit: "litre", coefficient: "6.500", dsrRate: "260", group: "Material" },
          { name: "Welder (Grade-I)", unit: "day", coefficient: "4.500", dsrRate: "980", group: "Labour" },
          { name: "Fitter / Structural fabricator", unit: "day", coefficient: "4.500", dsrRate: "936", group: "Labour" },
          { name: "Gas cutter & helper (Beldar)", unit: "day", coefficient: "6.000", dsrRate: "775", group: "Labour" },
          { name: "Welding machine, grinding wheels & shop power", unit: "LS", coefficient: "1", dsrRate: "2200", group: "Plant / other" },
        ],
      },
      {
        id: "PEB",
        label: "PEB / Welded Plate Girders (per ton)",
        dsrCode: "CPWD DSR 10.25",
        unitLabel: "ton",
        description:
          "Fabrication of heavy welded plate girders, columns and pre-engineered building (PEB) primary framing members using high-tensile steel plates (E250/E350), including SAW/MIG welding, surface cleaning and primer coat.",
        rows: [
          { name: "High-tensile steel plates (IS 2062 E250/E350 incl. 5% wastage)", unit: "ton", coefficient: "1.050", dsrRate: "67500", group: "Material" },
          { name: "SAW flux, MIG wire & shielding gas", unit: "kg", coefficient: "16.000", dsrRate: "210", group: "Material" },
          { name: "Epoxy zinc phosphate primer", unit: "litre", coefficient: "7.500", dsrRate: "380", group: "Material" },
          { name: "Certified Welder (SAW/MIG)", unit: "day", coefficient: "5.000", dsrRate: "1050", group: "Labour" },
          { name: "Fabricator / Fitter", unit: "day", coefficient: "4.500", dsrRate: "936", group: "Labour" },
          { name: "Helper (Beldar)", unit: "day", coefficient: "6.000", dsrRate: "775", group: "Labour" },
          { name: "CNC cutting, submerged arc welder & power", unit: "LS", coefficient: "1", dsrRate: "3200", group: "Plant / other" },
        ],
      },
    ],
  },
  erection: {
    title: "Structural Steel Erection",
    shortLabel: "Erection",
    variants: [
      {
        id: "Bolted",
        label: "Crane Erection & Bolting (per ton)",
        dsrCode: "CPWD DSR 10.2 / 10.25.2",
        unitLabel: "ton",
        description:
          "Hoisting, aligning, plumbing and erection of fabricated structural steel columns, rafters, trusses, purlins and bracings at site including high-strength friction grip (HSFG) bolting and touch-up painting.",
        rows: [
          { name: "HSFG bolts, nuts & washers (Grade 8.8 / 10.9)", unit: "kg", coefficient: "35.000", dsrRate: "145", group: "Material" },
          { name: "Touch-up primer & epoxy finish paint", unit: "litre", coefficient: "3.500", dsrRate: "340", group: "Material" },
          { name: "Rigger / Erector (skilled)", unit: "day", coefficient: "4.000", dsrRate: "980", group: "Labour" },
          { name: "Structural fitter / Torque wrench operator", unit: "day", coefficient: "3.000", dsrRate: "936", group: "Labour" },
          { name: "Helper / Khalasi", unit: "day", coefficient: "5.000", dsrRate: "775", group: "Labour" },
          { name: "Hydra / Mobile crane hire charges", unit: "day", coefficient: "0.650", dsrRate: "8500", group: "Plant / other" },
          { name: "Safety harness, torque wrench & slings", unit: "LS", coefficient: "1", dsrRate: "1200", group: "Plant / other" },
        ],
      },
      {
        id: "HeavyBay",
        label: "Heavy / High-Bay Erection (per ton)",
        dsrCode: "CPWD DSR 10.25.3",
        unitLabel: "ton",
        description:
          "Erection of heavy structural steel frames, crane girders and roof trusses above 12 m height using mobile crane and boom lift, including alignment, base-plate grouting and HSFG bolting.",
        rows: [
          { name: "HSFG bolts, nuts & washers (Grade 10.9)", unit: "kg", coefficient: "42.000", dsrRate: "165", group: "Material" },
          { name: "Non-shrink cementitious grout & touch-up paint", unit: "kg", coefficient: "25.000", dsrRate: "45", group: "Material" },
          { name: "Rigger / High-elevation erector", unit: "day", coefficient: "5.000", dsrRate: "1050", group: "Labour" },
          { name: "Structural fitter & welder", unit: "day", coefficient: "4.000", dsrRate: "950", group: "Labour" },
          { name: "Helper / Khalasi", unit: "day", coefficient: "6.000", dsrRate: "775", group: "Labour" },
          { name: "Mobile crane (40T-50T) & boom lift", unit: "day", coefficient: "0.800", dsrRate: "12500", group: "Plant / other" },
          { name: "Scaffolding, lifelines & alignment tools", unit: "LS", coefficient: "1", dsrRate: "1800", group: "Plant / other" },
        ],
      },
    ],
  },
  sheeting: {
    title: "Roof & Wall Sheeting Work",
    shortLabel: "Sheeting Work",
    variants: [
      {
        id: "Galvalume",
        label: "Pre-coated Galvalume Sheet (per m²)",
        dsrCode: "CPWD DSR 12.50",
        unitLabel: "m²",
        description:
          "Providing and fixing precoated galvanised iron / galvalume profile sheets (0.50 mm TCT, 550 MPa yield strength, AZ150 coating) for roofing or wall cladding fixed with self-drilling EPDM washer screws, silicon sealant and laps complete.",
        rows: [
          { name: "Pre-coated Galvalume profile sheet (0.50 mm TCT incl. 8% lap & wastage)", unit: "m²", coefficient: "1.080", dsrRate: "580", group: "Material" },
          { name: "Self-drilling EPDM washer fasteners", unit: "nos", coefficient: "6.000", dsrRate: "6.50", group: "Material" },
          { name: "Butyl tape & neutral silicon sealant", unit: "LS", coefficient: "1", dsrRate: "22", group: "Material" },
          { name: "Sheeter / Cladding technician", unit: "day", coefficient: "0.060", dsrRate: "950", group: "Labour" },
          { name: "Helper (Beldar)", unit: "day", coefficient: "0.060", dsrRate: "775", group: "Labour" },
          { name: "Scaffolding, safety net & screw gun", unit: "LS", coefficient: "1", dsrRate: "35", group: "Plant / other" },
        ],
      },
      {
        id: "PUF",
        label: "Insulated PUF Sandwich Panel (per m²)",
        dsrCode: "CPWD DSR 12.52",
        unitLabel: "m²",
        description:
          "Providing and fixing 50 mm thick factory-made insulated PUF sandwich panels (40 kg/m³ PUF core, 0.50 mm pre-coated steel skins) for roofing or side cladding with concealed fasteners, flashings and sealants.",
        rows: [
          { name: "50 mm PUF insulated sandwich panel (incl. 5% wastage)", unit: "m²", coefficient: "1.050", dsrRate: "1450", group: "Material" },
          { name: "Long self-tapping EPDM fasteners & clips", unit: "nos", coefficient: "5.000", dsrRate: "14", group: "Material" },
          { name: "Flashing trim, butyl tape & sealant", unit: "LS", coefficient: "1", dsrRate: "85", group: "Material" },
          { name: "Panel installer / Sheeter", unit: "day", coefficient: "0.090", dsrRate: "980", group: "Labour" },
          { name: "Helper (Beldar)", unit: "day", coefficient: "0.090", dsrRate: "775", group: "Labour" },
          { name: "Boom lift / scaffolding & lifting tackles", unit: "LS", coefficient: "1", dsrRate: "65", group: "Plant / other" },
        ],
      },
    ],
  },
};

const MECHANICAL_WORKS: Record<MechanicalWorkId, WorkSpec> = {
  pumps: {
    title: "Industrial Pumps & Motors",
    shortLabel: "Pumps & Motors",
    variants: [
      {
        id: "Centrifugal",
        label: "Centrifugal Pump Set (25 HP / 18.5 kW)",
        dsrCode: "IS 1520 / OEM Quote",
        unitLabel: "set",
        description:
          "Supply, installation, laser/dial alignment, grouting, testing and commissioning of horizontal end-suction centrifugal pump set (18.5 kW / 25 HP, IE3 motor) on common fabricated base frame with coupling guard and pressure gauges.",
        rows: [
          { name: "Centrifugal pump & IE3 motor (18.5 kW) on base frame", unit: "set", coefficient: "1", dsrRate: "145000", group: "Material" },
          { name: "Anti-vibration pads, anchor bolts & flexible coupling", unit: "set", coefficient: "1", dsrRate: "8500", group: "Material" },
          { name: "Non-shrink epoxy grout & SS alignment shims", unit: "kg", coefficient: "25.000", dsrRate: "95", group: "Material" },
          { name: "Millwright / Mechanical fitter", unit: "day", coefficient: "3.000", dsrRate: "1050", group: "Labour" },
          { name: "Helper / Rigger", unit: "day", coefficient: "4.000", dsrRate: "775", group: "Labour" },
          { name: "Dial gauge alignment, shifting & commissioning tools", unit: "LS", coefficient: "1", dsrRate: "4500", group: "Plant / other" },
        ],
      },
      {
        id: "Submersible",
        label: "Submersible Dewatering / Sewage Pump (10 HP)",
        dsrCode: "Market / OEM Quote",
        unitLabel: "set",
        description:
          "Supply, lowering, installation and commissioning of heavy-duty non-clog submersible pump (7.5 kW / 10 HP) with guide rail assembly, SS lifting chain, float switches and electrical termination.",
        rows: [
          { name: "Submersible pump (7.5 kW) with 10 m power cable", unit: "set", coefficient: "1", dsrRate: "92000", group: "Material" },
          { name: "Duck-foot bend, guide rail & SS 304 lifting chain", unit: "set", coefficient: "1", dsrRate: "16500", group: "Material" },
          { name: "Level float switches & cable glands", unit: "LS", coefficient: "1", dsrRate: "4200", group: "Material" },
          { name: "Mechanical technician & electrician", unit: "day", coefficient: "2.000", dsrRate: "1020", group: "Labour" },
          { name: "Helper (Beldar)", unit: "day", coefficient: "2.500", dsrRate: "775", group: "Labour" },
          { name: "Tripod chain pulley block & megger testing", unit: "LS", coefficient: "1", dsrRate: "2500", group: "Plant / other" },
        ],
      },
    ],
  },
  tanks: {
    title: "Storage Tanks & Pressure Vessels",
    shortLabel: "Tanks & Vessels",
    variants: [
      {
        id: "MSTank",
        label: "MS Cylindrical Storage Tank (per ton)",
        dsrCode: "IS 803 / Market Rate",
        unitLabel: "ton",
        description:
          "Shop/site fabrication, NDT dye-penetrant testing, internal epoxy lining and erection of mild steel cylindrical storage tank from IS 2062 plates including nozzles, manhole cover, level gauge and supports.",
        rows: [
          { name: "MS plates & dished ends (IS 2062 Gr. B incl. 6% wastage)", unit: "ton", coefficient: "1.060", dsrRate: "66500", group: "Material" },
          { name: "Forged nozzles, flanges, manhole & gaskets", unit: "LS", coefficient: "1", dsrRate: "11500", group: "Material" },
          { name: "Welding consumables (E7018 / MIG wire)", unit: "kg", coefficient: "18.000", dsrRate: "185", group: "Material" },
          { name: "Internal epoxy & external primer coatings", unit: "litre", coefficient: "14.000", dsrRate: "420", group: "Material" },
          { name: "Coded Welder & Tank Fabricator", unit: "day", coefficient: "7.000", dsrRate: "1050", group: "Labour" },
          { name: "Fitter, grinder & helper", unit: "day", coefficient: "8.000", dsrRate: "820", group: "Labour" },
          { name: "Plate rolling, hydro-test pump & DPT kit", unit: "LS", coefficient: "1", dsrRate: "6500", group: "Plant / other" },
        ],
      },
      {
        id: "SSTank",
        label: "SS 304 Process Storage Tank (per ton)",
        dsrCode: "ASME Sec VIII / Market",
        unitLabel: "ton",
        description:
          "Fabrication and installation of SS 304 hygienic/process storage tank with TIG root welding, pickling and passivation, flanged/tri-clamp nozzles, sight glass and CIP spray ball.",
        rows: [
          { name: "SS 304 plates & sheets (incl. 6% wastage)", unit: "ton", coefficient: "1.060", dsrRate: "225000", group: "Material" },
          { name: "SS 304 nozzles, flanges, fasteners & PTFE gaskets", unit: "LS", coefficient: "1", dsrRate: "24000", group: "Material" },
          { name: "ER308L TIG wire, Argon gas & pickling paste", unit: "LS", coefficient: "1", dsrRate: "11500", group: "Material" },
          { name: "TIG Welder (SS specialist)", unit: "day", coefficient: "8.000", dsrRate: "1150", group: "Labour" },
          { name: "Fitter & buffing technician", unit: "day", coefficient: "8.000", dsrRate: "900", group: "Labour" },
          { name: "TIG rectifier, orbital grinder & hydro-testing", unit: "LS", coefficient: "1", dsrRate: "7500", group: "Plant / other" },
        ],
      },
    ],
  },
  cranes: {
    title: "Material Handling & EOT Cranes",
    shortLabel: "Cranes & Hoists",
    variants: [
      {
        id: "EOT5T",
        label: "Single Girder EOT Crane (5 Ton)",
        dsrCode: "IS 3177 / OEM Quote",
        unitLabel: "set",
        description:
          "Supply, hoisting, erection, 125% load testing and commissioning of 5 Ton Single Girder Electric Overhead Travelling (EOT) crane (15 m span, 6 m lift) with wire-rope hoist, pendant/radio remote and shrouded DSL busbar.",
        rows: [
          { name: "5T Single Girder EOT Crane bridge, end-carriages & hoist", unit: "set", coefficient: "1", dsrRate: "685000", group: "Material" },
          { name: "Shrouded DSL busbar & festoon cable system", unit: "set", coefficient: "1", dsrRate: "58000", group: "Material" },
          { name: "Rail clamps, end stoppers & commissioning spares", unit: "LS", coefficient: "1", dsrRate: "18000", group: "Material" },
          { name: "Crane erection engineer & rigger team", unit: "day", coefficient: "6.000", dsrRate: "1200", group: "Labour" },
          { name: "Electrician & helpers", unit: "day", coefficient: "6.000", dsrRate: "850", group: "Labour" },
          { name: "Mobile crane hoisting & 125% load test weights", unit: "LS", coefficient: "1", dsrRate: "42000", group: "Plant / other" },
        ],
      },
    ],
  },
};

const HVAC_WORKS: Record<HvacWorkId, WorkSpec> = {
  chiller_ahu: {
    title: "Chilled Water Plant & Air Handling",
    shortLabel: "Chillers & AHUs",
    variants: [
      {
        id: "AHU10k",
        label: "Double-Skin AHU (10,000 CFM)",
        dsrCode: "ASHRAE / Market Rate",
        unitLabel: "unit",
        description:
          "Supply, installation, testing and air balancing of floor-mounted Double-Skin Air Handling Unit (10,000 CFM, 50 mm PUF panels, DIDW blower with VFD, 6-row chilled water coil, pre & fine filters) with isolators and valve station.",
        rows: [
          { name: "10,000 CFM Double-Skin AHU with CHW coil & VFD", unit: "unit", coefficient: "1", dsrRate: "265000", group: "Material" },
          { name: "Spring vibration isolators, canvas duct & U-trap", unit: "set", coefficient: "1", dsrRate: "12500", group: "Material" },
          { name: "3-way modulating valve, Y-strainer & balancing valve", unit: "set", coefficient: "1", dsrRate: "28000", group: "Material" },
          { name: "HVAC Technician", unit: "day", coefficient: "3.000", dsrRate: "1020", group: "Labour" },
          { name: "Helper / Rigger", unit: "day", coefficient: "4.000", dsrRate: "775", group: "Labour" },
          { name: "Chain pulley shifting & anemometer air balancing", unit: "LS", coefficient: "1", dsrRate: "4000", group: "Plant / other" },
        ],
      },
      {
        id: "Chiller100TR",
        label: "Air-Cooled Screw Chiller (100 TR)",
        dsrCode: "AHRI 550 / OEM Quote",
        unitLabel: "unit",
        description:
          "Supply, rigging, placement on inertia pad, chilled water piping hookup and commissioning of 100 TR Air-Cooled Screw Chiller (dual compressor, R134a/R410A) including spring isolators, flow switch and BMS interface.",
        rows: [
          { name: "100 TR Air-Cooled Screw Chiller package", unit: "unit", coefficient: "1", dsrRate: "2150000", group: "Material" },
          { name: "Spring isolators, DP flow switch & suction strainer", unit: "set", coefficient: "1", dsrRate: "38000", group: "Material" },
          { name: "Nitrogen flushing & trim refrigerant charge", unit: "LS", coefficient: "1", dsrRate: "15000", group: "Material" },
          { name: "HVAC Commissioning Engineer & Pipe Fitter", unit: "day", coefficient: "6.000", dsrRate: "1250", group: "Labour" },
          { name: "Riggers & helpers", unit: "day", coefficient: "8.000", dsrRate: "800", group: "Labour" },
          { name: "Crane unloading/rigging & vacuum commissioning kit", unit: "LS", coefficient: "1", dsrRate: "35000", group: "Plant / other" },
        ],
      },
    ],
  },
  ducting: {
    title: "GI Sheet Metal Ducting & Insulation",
    shortLabel: "Ducting & Insulation",
    variants: [
      {
        id: "GI22G",
        label: "GI Rectangular Ducting 22G (per m²)",
        dsrCode: "SMACNA / IS 655",
        unitLabel: "m²",
        description:
          "Fabrication and installation of TDF flanged galvanized iron sheet metal ducting (22 Gauge, 120 GSM zinc coating) with neoprene gaskets, GI hanger rods, angle supports and 19 mm closed-cell nitrile rubber thermal insulation.",
        rows: [
          { name: "Galvanized iron sheet 22G (incl. 10% seam & wastage)", unit: "m²", coefficient: "1.100", dsrRate: "620", group: "Material" },
          { name: "19 mm nitrile rubber thermal insulation + adhesive", unit: "m²", coefficient: "1.050", dsrRate: "385", group: "Material" },
          { name: "TDF corners, cleats, GI hanger rods & gaskets", unit: "LS", coefficient: "1", dsrRate: "145", group: "Material" },
          { name: "Duct fabricator & insulator", unit: "day", coefficient: "0.180", dsrRate: "960", group: "Labour" },
          { name: "Helper (Beldar)", unit: "day", coefficient: "0.180", dsrRate: "775", group: "Labour" },
          { name: "Scaffolding, lock-former & fastening tools", unit: "LS", coefficient: "1", dsrRate: "45", group: "Plant / other" },
        ],
      },
      {
        id: "PreInsulated",
        label: "Pre-Insulated PIR Ducting (per m²)",
        dsrCode: "UL 181 / Market Rate",
        unitLabel: "m²",
        description:
          "Supply and installation of 20 mm thick pre-insulated aluminium-faced PIR foam duct panels including CNC grooving, aluminium joining profiles, silicone sealing and GI suspension supports.",
        rows: [
          { name: "20 mm Pre-insulated PIR duct panel (incl. 8% wastage)", unit: "m²", coefficient: "1.080", dsrRate: "1180", group: "Material" },
          { name: "Alu/PVC joining profiles, foil tape & sealant", unit: "LS", coefficient: "1", dsrRate: "165", group: "Material" },
          { name: "GI threaded rods & C-channel hangers", unit: "LS", coefficient: "1", dsrRate: "75", group: "Material" },
          { name: "Specialist duct installer", unit: "day", coefficient: "0.140", dsrRate: "1020", group: "Labour" },
          { name: "Helper", unit: "day", coefficient: "0.140", dsrRate: "775", group: "Labour" },
          { name: "Scaffolding & grooving/cutting tools", unit: "LS", coefficient: "1", dsrRate: "40", group: "Plant / other" },
        ],
      },
    ],
  },
  vrf: {
    title: "VRF / VRV Air Conditioning System",
    shortLabel: "VRF / Split AC",
    variants: [
      {
        id: "VRF16HP",
        label: "VRF 16 HP Package (1 ODU + 6 IDUs)",
        dsrCode: "OEM / Market Estimate",
        unitLabel: "system",
        description:
          "Supply, installation, copper refrigerant piping, nitrogen pressure testing, vacuuming and commissioning of 16 HP Inverter VRF Outdoor Unit with 6 nos 4-way cassette indoor units, refnet joints and wired controllers.",
        rows: [
          { name: "16 HP VRF Inverter Outdoor Unit", unit: "unit", coefficient: "1", dsrRate: "395000", group: "Material" },
          { name: "4-way Cassette Indoor Units with panel & remote", unit: "nos", coefficient: "6.000", dsrRate: "44000", group: "Material" },
          { name: "Copper refrigerant piping, insulation, refnets & drain", unit: "LS", coefficient: "1", dsrRate: "92000", group: "Material" },
          { name: "HVAC Brazing Technician & Commissioning Engineer", unit: "day", coefficient: "6.000", dsrRate: "1080", group: "Labour" },
          { name: "Helpers", unit: "day", coefficient: "6.000", dsrRate: "775", group: "Labour" },
          { name: "Brazing set, nitrogen cylinder & digital vacuum pump", unit: "LS", coefficient: "1", dsrRate: "9500", group: "Plant / other" },
        ],
      },
    ],
  },
};

const UTILITIES_WORKS: Record<UtilitiesWorkId, WorkSpec> = {
  ms_piping: {
    title: "Mild Steel & Carbon Steel Piping",
    shortLabel: "MS / CS Piping",
    variants: [
      {
        id: "NB100",
        label: "MS / CS Pipe 100 mm NB Sch 40 (per m)",
        dsrCode: "IS 1239 / ASTM A106",
        unitLabel: "m",
        description:
          "Supply, cutting, bevelling, butt/socket welding, hydro-testing at 1.5x working pressure and painting of 100 mm NB (4 inch) MS/CS Schedule 40 pipe on structural rack/clamps including elbows, tees and flanges.",
        rows: [
          { name: "MS / CS Sch 40 pipe 100 mm NB (incl. 5% wastage)", unit: "m", coefficient: "1.050", dsrRate: "1420", group: "Material" },
          { name: "Elbows, flanges, gaskets, bolts & pipe clamps", unit: "LS", coefficient: "1", dsrRate: "380", group: "Material" },
          { name: "Welding electrodes (E6013/E7018) & epoxy paint", unit: "LS", coefficient: "1", dsrRate: "165", group: "Material" },
          { name: "Pipe Welder (IBR / 6G)", unit: "day", coefficient: "0.180", dsrRate: "1100", group: "Labour" },
          { name: "Pipe Fitter & Helper", unit: "day", coefficient: "0.250", dsrRate: "840", group: "Labour" },
          { name: "Welding rectifier, grinder & hydro-test pump", unit: "LS", coefficient: "1", dsrRate: "95", group: "Plant / other" },
        ],
      },
      {
        id: "NB200",
        label: "CS Header Pipe 200 mm NB Sch 40 (per m)",
        dsrCode: "ASTM A106 Gr. B",
        unitLabel: "m",
        description:
          "Supply, fabrication, TIG root + arc fill welding, NDT and erection of 200 mm NB (8 inch) Carbon Steel header pipe with forged fittings, slip-on/weld-neck flanges, saddle supports and two-coat epoxy finish.",
        rows: [
          { name: "CS pipe 200 mm NB Sch 40 (incl. 5% wastage)", unit: "m", coefficient: "1.050", dsrRate: "3650", group: "Material" },
          { name: "Forged fittings, flanges, gaskets & saddle supports", unit: "LS", coefficient: "1", dsrRate: "920", group: "Material" },
          { name: "TIG/Arc consumables & primer/epoxy paint", unit: "LS", coefficient: "1", dsrRate: "310", group: "Material" },
          { name: "Certified Pipe Welder", unit: "day", coefficient: "0.320", dsrRate: "1150", group: "Labour" },
          { name: "Pipe Fitter & Helper", unit: "day", coefficient: "0.450", dsrRate: "840", group: "Labour" },
          { name: "Chain block, bevelling machine & hydro-testing", unit: "LS", coefficient: "1", dsrRate: "185", group: "Plant / other" },
        ],
      },
    ],
  },
  ss_piping: {
    title: "Stainless Steel Process & Utility Piping",
    shortLabel: "SS Process Piping",
    variants: [
      {
        id: "SS50",
        label: "SS 304/316L Pipe 50 mm NB Sch 10S (per m)",
        dsrCode: "ASTM A312 / ASME B31.3",
        unitLabel: "m",
        description:
          "Supply, TIG welding with argon purging, pickling & passivation and clamping of 50 mm NB Stainless Steel (SS 304/316L) Schedule 10S process line including butt-weld elbows, flanges and SS hangers.",
        rows: [
          { name: "SS 304/316L pipe 50 mm NB Sch 10S (incl. 5% wastage)", unit: "m", coefficient: "1.050", dsrRate: "1350", group: "Material" },
          { name: "SS butt-weld fittings, flanges, PTFE gaskets & clamps", unit: "LS", coefficient: "1", dsrRate: "460", group: "Material" },
          { name: "ER308L/316L TIG wire, Argon purging & pickling gel", unit: "LS", coefficient: "1", dsrRate: "190", group: "Material" },
          { name: "SS TIG Welder", unit: "day", coefficient: "0.150", dsrRate: "1180", group: "Labour" },
          { name: "SS Fitter & Helper", unit: "day", coefficient: "0.200", dsrRate: "860", group: "Labour" },
          { name: "TIG welding machine, purging kit & pressure test", unit: "LS", coefficient: "1", dsrRate: "110", group: "Plant / other" },
        ],
      },
    ],
  },
  hdpe_utilities: {
    title: "HDPE Underground & Water Utility Lines",
    shortLabel: "HDPE & Water Lines",
    variants: [
      {
        id: "HDPE110",
        label: "HDPE PE100 PN10 Pipe 110 mm OD (per m)",
        dsrCode: "IS 4984 / Market Rate",
        unitLabel: "m",
        description:
          "Supply, laying, butt-fusion / electrofusion jointing and hydro-testing of 110 mm OD HDPE PE100 PN10 pressure pipe in trenches for water supply, fire hydrant or utility distribution (excluding trench excavation).",
        rows: [
          { name: "HDPE PE100 PN10 pipe 110 mm OD (incl. 3% wastage)", unit: "m", coefficient: "1.030", dsrRate: "420", group: "Material" },
          { name: "HDPE electrofusion couplers, bends & flange adapters", unit: "LS", coefficient: "1", dsrRate: "135", group: "Material" },
          { name: "Sand cushion bedding & underground warning tape", unit: "LS", coefficient: "1", dsrRate: "45", group: "Material" },
          { name: "HDPE fusion technician", unit: "day", coefficient: "0.040", dsrRate: "980", group: "Labour" },
          { name: "Pipe layer & helper", unit: "day", coefficient: "0.080", dsrRate: "775", group: "Labour" },
          { name: "Butt-fusion / electrofusion machine & test pump", unit: "LS", coefficient: "1", dsrRate: "55", group: "Plant / other" },
        ],
      },
    ],
  },
};

const CATEGORY_WORKS: Record<CategoryId, Record<string, WorkSpec>> = {
  civil: CIVIL_WORKS,
  steel: STEEL_WORKS,
  mechanical: MECHANICAL_WORKS,
  hvac: HVAC_WORKS,
  utilities: UTILITIES_WORKS,
};

const DEFAULT_WORK_BY_CATEGORY: Record<CategoryId, string> = {
  civil: "pcc",
  steel: "fabrication",
  mechanical: "pumps",
  hvac: "chiller_ahu",
  utilities: "ms_piping",
};

const CATEGORY_META: Record<
  CategoryId,
  {
    badge: string;
    tableTitle: string;
    qtyColumn: string;
    rateColumn: string;
    resetLabel: string;
    pdfSubtitle: string;
    basisLabel: string;
  }
> = {
  civil: {
    badge: "DSR 2023–24",
    tableTitle: "DSR Rate Analysis Table",
    qtyColumn: "DSR Qty",
    rateColumn: "DSR Rate (₹)",
    resetLabel: "Reset DSR",
    pdfSubtitle: "COSTING & ANALYSIS - DSR RATE SHEET",
    basisLabel: "DSR/local rates",
  },
  steel: {
    badge: "DSR 2023–24",
    tableTitle: "DSR Rate Analysis Table",
    qtyColumn: "DSR Qty",
    rateColumn: "DSR Rate (₹)",
    resetLabel: "Reset DSR",
    pdfSubtitle: "COSTING & ANALYSIS - DSR RATE SHEET",
    basisLabel: "DSR/local rates",
  },
  mechanical: {
    badge: "OEM / Market",
    tableTitle: "Equipment & Erection Rate Analysis",
    qtyColumn: "Qty / Coeff.",
    rateColumn: "Unit Rate (₹)",
    resetLabel: "Reset Defaults",
    pdfSubtitle: "COSTING & ANALYSIS - MECHANICAL RATE SHEET",
    basisLabel: "OEM/market rates",
  },
  hvac: {
    badge: "ASHRAE / Market",
    tableTitle: "HVAC Cost & Rate Analysis",
    qtyColumn: "Qty / Coeff.",
    rateColumn: "Unit Rate (₹)",
    resetLabel: "Reset Defaults",
    pdfSubtitle: "COSTING & ANALYSIS - HVAC RATE SHEET",
    basisLabel: "OEM/market rates",
  },
  utilities: {
    badge: "ASME / Market",
    tableTitle: "Piping & Utilities Rate Analysis",
    qtyColumn: "Qty / Coeff.",
    rateColumn: "Unit Rate (₹)",
    resetLabel: "Reset Defaults",
    pdfSubtitle: "COSTING & ANALYSIS - PIPING RATE SHEET",
    basisLabel: "standard/market rates",
  },
};

const SIDEBAR_CATEGORIES: {
  id: CategoryId;
  name: string;
  icon: typeof Building2;
}[] = [
  { id: "civil", name: "Civil", icon: Building2 },
  { id: "steel", name: "Steel Structures", icon: Layers },
  { id: "mechanical", name: "Mechanical", icon: Cog },
  { id: "hvac", name: "HVAC", icon: HardHat },
  { id: "utilities", name: "Piping & Utilities", icon: Workflow },
];

let nextResourceId = 1;

function rowsFromTemplate(templates: ResourceTemplate[]): ResourceRow[] {
  return templates.map((item) => ({
    id: nextResourceId++,
    name: item.name,
    unit: item.unit,
    coefficient: item.coefficient,
    rate: item.dsrRate,
    group: item.group,
  }));
}

function SidebarCategoryButton({
  active,
  icon: Icon,
  name,
  expanded,
  hasChildren,
  onClick,
  children,
}: {
  active: boolean;
  icon: typeof Building2;
  name: string;
  expanded?: boolean;
  hasChildren?: boolean;
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={onClick}
        className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${
          active
            ? "bg-primary text-white shadow-sm"
            : "text-foreground hover:bg-muted/80"
        }`}
      >
        <span
          className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${
            active ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
          }`}
        >
          <Icon className="h-3.5 w-3.5" />
        </span>
        <span className="min-w-0 flex-1 truncate text-xs font-bold">{name}</span>
        {hasChildren &&
          (expanded ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-80" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-80" />
          ))}
      </button>
      {children}
    </div>
  );
}

function TableFactorRow({
  label,
  value,
  onChange,
  amount,
  accentClass = "",
  max,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  amount: number;
  accentClass?: string;
  max?: number;
}) {
  return (
    <tr className="bg-muted/20">
      <td colSpan={4} className="px-2.5 py-1.5 text-right text-xs font-semibold text-foreground">
        {label}
      </td>
      <td className="px-1.5 py-1.5 text-right">
        <div className="relative ml-auto w-24">
          <input
            aria-label={label}
            type="number"
            min="0"
            max={max}
            step="any"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={`h-8 w-full rounded-lg border border-border bg-background px-2 pr-6 text-right font-mono text-xs font-semibold outline-none focus:border-primary ${noSpinnerClass}`}
          />
          <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-[11px] font-bold text-muted-foreground">
            %
          </span>
        </div>
      </td>
      <td className={`px-2.5 py-1.5 text-right font-mono text-xs font-bold tabular-nums ${accentClass}`}>
        {formatMoney(amount)}
      </td>
      <td></td>
    </tr>
  );
}

export function CostCalculator() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("civil");
  const [expandedCategories, setExpandedCategories] = useState<Record<CategoryId, boolean>>({
    civil: true,
    steel: false,
    mechanical: false,
    hvac: false,
    utilities: false,
  });
  const [activeWorkByCategory, setActiveWorkByCategory] = useState<Record<CategoryId, string>>({
    ...DEFAULT_WORK_BY_CATEGORY,
  });
  const [variantId, setVariantId] = useState<string>(CIVIL_WORKS.pcc.variants[0].id);

  const activeCategoryWorks = CATEGORY_WORKS[activeCategory];
  const activeWorkId = activeWorkByCategory[activeCategory];
  const activeMeta = CATEGORY_META[activeCategory];
  const currentWork =
    activeCategoryWorks[activeWorkId] ??
    activeCategoryWorks[DEFAULT_WORK_BY_CATEGORY[activeCategory]];
  const currentVariant =
    currentWork.variants.find((item) => item.id === variantId) ?? currentWork.variants[0];

  const [rows, setRows] = useState<ResourceRow[]>(() =>
    rowsFromTemplate(CIVIL_WORKS.pcc.variants[0].rows)
  );
  const [locationRate, setLocationRate] = useState("0");
  const [overheadRate, setOverheadRate] = useState("15");
  const [cessRate, setCessRate] = useState("1");
  const [gstRate, setGstRate] = useState("18");
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const loadWorkVariant = (
    categoryId: CategoryId,
    workId: string,
    nextVariantId?: string
  ) => {
    const categoryWorks = CATEGORY_WORKS[categoryId];
    const resolvedWorkId = categoryWorks[workId]
      ? workId
      : DEFAULT_WORK_BY_CATEGORY[categoryId];
    const work = categoryWorks[resolvedWorkId];
    const variant =
      work.variants.find((item) => item.id === nextVariantId) ?? work.variants[0];
    setActiveCategory(categoryId);
    setExpandedCategories((prev) => ({ ...prev, [categoryId]: true }));
    setActiveWorkByCategory((prev) => ({ ...prev, [categoryId]: resolvedWorkId }));
    setVariantId(variant.id);
    setRows(rowsFromTemplate(variant.rows));
    setEstimate(null);
  };

  const resetToDsr = () => {
    setRows(rowsFromTemplate(currentVariant.rows));
    setEstimate(null);
  };

  const updateRow = (
    id: number,
    key: "name" | "unit" | "coefficient" | "rate" | "group",
    value: string
  ) => {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [key]: value } : row))
    );
  };

  const addRow = () => {
    setRows((current) => [
      ...current,
      {
        id: nextResourceId++,
        name: "Additional resource",
        unit: "unit",
        coefficient: "0",
        rate: "0",
        group: "Material",
      },
    ]);
  };

  const rowAmounts = rows.map((row) => parseAmount(row.coefficient) * parseAmount(row.rate));
  const materialTotal = rows.reduce(
    (sum, row, idx) => (row.group === "Material" ? sum + rowAmounts[idx] : sum),
    0
  );
  const labourMachineTotal = rows.reduce(
    (sum, row, idx) => (row.group !== "Material" ? sum + rowAmounts[idx] : sum),
    0
  );
  const directTotal = materialTotal + labourMachineTotal;
  const locationAmount = (directTotal * parseAmount(locationRate)) / 100;
  const overheadAmount = ((directTotal + locationAmount) * parseAmount(overheadRate)) / 100;
  const subtotalBeforeCess = directTotal + locationAmount + overheadAmount;
  const cessAmount = (subtotalBeforeCess * parseAmount(cessRate)) / 100;
  const unitRateExclGst = subtotalBeforeCess + cessAmount;
  const gstPct = parseAmount(gstRate);
  const gstAmount = (unitRateExclGst * gstPct) / 100;
  const totalInclGst = unitRateExclGst + gstAmount;

  const calculate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEstimate({
      variantLabel: currentVariant.label,
      unitLabel: currentVariant.unitLabel,
      materialTotal,
      labourMachineTotal,
      directTotal,
      locationAmount,
      overheadAmount,
      cessAmount,
      unitRateExclGst,
      gstRate: gstPct,
      gstAmount,
      totalInclGst,
    });
  };

  const handleDownloadPdf = async () => {
    if (!estimate) return;
    setDownloadingPdf(true);
    try {
      await exportRateAnalysisPdf({
        pdfSubtitle: activeMeta.pdfSubtitle,
        qtyColumn: activeMeta.qtyColumn,
        rateColumn: activeMeta.rateColumn.replace("₹", "Rs."),
        workTitle: currentWork.title,
        variantLabel: currentVariant.label,
        dsrCode: currentVariant.dsrCode,
        unitLabel: currentVariant.unitLabel,
        description: currentVariant.description,
        rows,
        locationRate,
        overheadRate,
        cessRate,
        gstRate,
        materialTotal: estimate.materialTotal,
        labourMachineTotal: estimate.labourMachineTotal,
        directTotal: estimate.directTotal,
        locationAmount: estimate.locationAmount,
        overheadAmount: estimate.overheadAmount,
        cessAmount: estimate.cessAmount,
        unitRateExclGst: estimate.unitRateExclGst,
        gstAmount: estimate.gstAmount,
        totalInclGst: estimate.totalInclGst,
      });
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-background px-2 py-2.5 sm:px-3.5 lg:px-4">
      {/* Compact Full-Width Header */}
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-primary to-amber-600 text-white shadow-sm">
            <Calculator className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-primary">
              Tender Costing Workspace
            </p>
            <h1 className="text-lg font-extrabold tracking-tight sm:text-xl">
              Costing &amp; Analysis
            </h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
            {`${SIDEBAR_CATEGORIES.find((cat) => cat.id === activeCategory)?.name} • ${currentVariant.label}`}
          </span>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
            {currentVariant.dsrCode}
          </span>
        </div>
      </header>

      {/* Full-width 3-column workspace: compact sidebars, enlarged center table */}
      <div className="grid items-start gap-3 lg:grid-cols-[205px_minmax(0,1fr)_265px] xl:grid-cols-[220px_minmax(0,1fr)_285px]">
        {/* LEFT SIDEBAR */}
        <aside className="rounded-xl border border-border bg-card p-2.5 shadow-sm lg:sticky lg:top-3">
          <div className="mb-2 flex items-center justify-between px-1.5">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
              Categories
            </span>
            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground">
              {activeMeta.badge}
            </span>
          </div>

          <nav aria-label="Work categories" className="space-y-1">
            {SIDEBAR_CATEGORIES.map((category) => {
              const categoryWorks = CATEGORY_WORKS[category.id];
              const expanded = expandedCategories[category.id];
              const isActive = activeCategory === category.id;
              return (
                <SidebarCategoryButton
                  key={category.id}
                  active={isActive}
                  icon={category.icon}
                  name={category.name}
                  hasChildren
                  expanded={expanded}
                  onClick={() => {
                    if (isActive) {
                      setExpandedCategories((prev) => ({
                        ...prev,
                        [category.id]: !prev[category.id],
                      }));
                    } else {
                      loadWorkVariant(category.id, activeWorkByCategory[category.id]);
                    }
                  }}
                >
                  {expanded && (
                    <div className="ml-3.5 space-y-0.5 border-l-2 border-primary/25 pl-2.5 pt-0.5">
                      {Object.entries(categoryWorks).map(([workId, workSpec]) => {
                        const selected =
                          isActive && activeWorkByCategory[category.id] === workId;
                        return (
                          <button
                            key={workId}
                            type="button"
                            onClick={() => loadWorkVariant(category.id, workId)}
                            className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs transition ${
                              selected
                                ? "bg-primary/12 font-extrabold text-primary ring-1 ring-primary/30"
                                : "font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
                            }`}
                          >
                            <span className="truncate">{workSpec.shortLabel}</span>
                            <ChevronRight
                              className={`h-3.5 w-3.5 shrink-0 ${
                                selected ? "text-primary" : "opacity-40"
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </SidebarCategoryButton>
              );
            })}
          </nav>
        </aside>

        {/* ENLARGED CENTER WORKSPACE */}
        <main className="min-w-0 space-y-3">
          <form onSubmit={calculate} className="space-y-3">
            {/* Description & Grade Header */}
            <section className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-primary/12 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-primary">
                    {currentWork.title}
                  </span>
                  <h2 className="text-base font-extrabold tracking-tight sm:text-lg">
                    {currentVariant.label}
                  </h2>
                  <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    (per {currentVariant.unitLabel})
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Variant selection">
                  {currentWork.variants.map((variant) => {
                    const active = variant.id === currentVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() =>
                          loadWorkVariant(activeCategory, activeWorkId, variant.id)
                        }
                        className={`rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                          active
                            ? "bg-gradient-to-r from-primary to-amber-600 text-white shadow-sm"
                            : "border border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
                        }`}
                      >
                        {variant.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-2.5 flex gap-2 rounded-lg border-l-4 border-primary bg-primary/[0.04] px-3 py-2 text-xs leading-5 text-foreground/90">
                <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <div>
                  <span className="font-extrabold uppercase tracking-wide text-primary">
                    Description ({currentVariant.dsrCode}):{" "}
                  </span>
                  <span>{currentVariant.description}</span>
                </div>
              </div>
            </section>

            {/* Full Tabular Rate Analysis (Resources + Location, Overhead, Labour Cess, GST) */}
            <section className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-3.5">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                    {activeMeta.tableTitle} (per 1 {currentVariant.unitLabel})
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Edit quantities (up to 3 decimals), {activeMeta.basisLabel}, and Location / Overheads / Cess / GST percentages directly in the table.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={resetToDsr}
                    className="inline-flex h-7 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-[11px] font-bold text-muted-foreground transition hover:border-primary hover:text-primary"
                  >
                    <RotateCcw className="h-3 w-3" /> {activeMeta.resetLabel}
                  </button>
                  <button
                    type="button"
                    onClick={addRow}
                    className="inline-flex h-7 items-center gap-1 rounded-lg border border-primary/30 bg-primary/10 px-2.5 text-[11px] font-bold text-primary transition hover:bg-primary/15"
                  >
                    <Plus className="h-3 w-3" /> Add item
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full table-fixed text-left text-xs">
                  <thead className="bg-muted/70 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="w-[38%] px-2.5 py-2">Description of Resource</th>
                      <th className="w-28 px-1.5 py-2">Category</th>
                      <th className="w-24 px-1.5 py-2 text-center">{activeMeta.qtyColumn}</th>
                      <th className="w-20 px-1.5 py-2 text-center">Unit</th>
                      <th className="w-28 px-1.5 py-2 text-right">{activeMeta.rateColumn}</th>
                      <th className="w-28 px-2.5 py-2 text-right">Amount (₹)</th>
                      <th className="w-9 px-1.5 py-2"></th>
                    </tr>
                  </thead>
                    <tbody className="divide-y divide-border">
                      {rows.map((row, index) => {
                        const rowAmount = rowAmounts[index];
                        const needsRate = parseAmount(row.coefficient) > 0;
                        return (
                          <tr key={row.id} className="transition-colors hover:bg-muted/30">
                            <td className="px-2 py-1.5">
                              <input
                                aria-label="Resource name"
                                value={row.name}
                                onChange={(event) =>
                                  updateRow(row.id, "name", event.target.value)
                                }
                                className="h-8 w-full rounded-lg border border-border bg-background px-2 text-xs font-medium outline-none focus:border-primary"
                              />
                            </td>
                            <td className="px-1.5 py-1.5">
                              <select
                                aria-label="Resource group"
                                value={row.group}
                                onChange={(event) =>
                                  updateRow(row.id, "group", event.target.value)
                                }
                                className={`h-8 w-full rounded-lg border px-2 text-[11px] font-bold outline-none ${GROUP_BADGES[row.group]}`}
                              >
                                <option value="Material">Material</option>
                                <option value="Labour">Labour</option>
                                <option value="Plant / other">Plant / other</option>
                              </select>
                            </td>
                            <td className="px-1.5 py-1.5 text-center">
                              <input
                                aria-label="DSR quantity"
                                type="number"
                                min="0"
                                step="any"
                                value={row.coefficient}
                                onChange={(event) =>
                                  updateRow(row.id, "coefficient", event.target.value)
                                }
                                onBlur={() => {
                                  const trimmed = row.coefficient.trim();
                                  if (!trimmed) return;
                                  const num = Number(trimmed);
                                  if (Number.isFinite(num) && num >= 0 && !Number.isInteger(num)) {
                                    const decimals = trimmed.split(".")[1]?.length ?? 0;
                                    if (decimals < 3) {
                                      updateRow(row.id, "coefficient", num.toFixed(3));
                                    }
                                  }
                                }}
                                className={`mx-auto block h-8 w-20 rounded-lg border border-border bg-background px-2 text-center font-mono text-xs font-semibold outline-none focus:border-primary ${noSpinnerClass}`}
                              />
                            </td>
                            <td className="px-1.5 py-1.5 text-center">
                              <input
                                aria-label="Resource unit"
                                value={row.unit}
                                onChange={(event) =>
                                  updateRow(row.id, "unit", event.target.value)
                                }
                                className="mx-auto block h-8 w-16 rounded-lg border border-border bg-background px-2 text-center font-mono text-xs text-muted-foreground outline-none focus:border-primary"
                              />
                            </td>
                            <td className="px-1.5 py-1.5 text-right">
                              <input
                                aria-label="DSR rate"
                                type="number"
                                min="0"
                                step="any"
                                required={needsRate}
                                value={row.rate}
                                onChange={(event) =>
                                  updateRow(row.id, "rate", event.target.value)
                                }
                                className={`ml-auto block h-8 w-24 rounded-lg border border-border bg-background px-2 text-right font-mono text-xs font-semibold outline-none focus:border-primary ${noSpinnerClass}`}
                              />
                            </td>
                            <td className="px-2.5 py-1.5 text-right font-mono text-xs font-bold tabular-nums">
                              {formatMoney(rowAmount)}
                            </td>
                            <td className="px-1.5 py-1.5 text-center">
                              <button
                                type="button"
                                aria-label={`Remove ${row.name}`}
                                onClick={() =>
                                  setRows((current) =>
                                    current.filter((item) => item.id !== row.id)
                                  )
                                }
                                className="inline-grid h-7 w-7 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="divide-y divide-border border-t-2 border-border">
                      <tr className="bg-muted/45">
                        <td
                          colSpan={5}
                          className="px-2.5 py-2 text-right text-xs font-extrabold uppercase tracking-wide text-muted-foreground"
                        >
                          Direct Resource Cost (Material + Labour &amp; Machine)
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono text-xs font-extrabold tabular-nums">
                          {formatMoney(directTotal)}
                        </td>
                        <td></td>
                      </tr>
                      <TableFactorRow
                        label="Location / Accessibility Allowance"
                        value={locationRate}
                        onChange={setLocationRate}
                        amount={locationAmount}
                      />
                      <TableFactorRow
                        label="Overheads & Contractor Profit"
                        value={overheadRate}
                        onChange={setOverheadRate}
                        amount={overheadAmount}
                      />
                      <TableFactorRow
                        label="Labour Cess"
                        value={cessRate}
                        onChange={setCessRate}
                        amount={cessAmount}
                      />
                      <tr className="bg-primary/[0.06]">
                        <td
                          colSpan={5}
                          className="px-2.5 py-2 text-right text-xs font-extrabold uppercase tracking-wide text-primary"
                        >
                          Unit Rate (Excl. GST)
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono text-sm font-extrabold text-primary tabular-nums">
                          {formatMoney(unitRateExclGst)}
                        </td>
                        <td></td>
                      </tr>
                      <TableFactorRow
                        label="GST"
                        value={gstRate}
                        onChange={setGstRate}
                        amount={gstAmount}
                        max={100}
                        accentClass="text-emerald-700 dark:text-emerald-300"
                      />
                      <tr className="bg-emerald-500/10">
                        <td
                          colSpan={5}
                          className="px-2.5 py-2 text-right text-xs font-extrabold uppercase tracking-wide text-emerald-700 dark:text-emerald-300"
                        >
                          Total Unit Rate (Incl. GST)
                        </td>
                        <td className="px-2.5 py-2 text-right font-mono text-sm font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
                          {formatMoney(totalInclGst)}
                        </td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-muted-foreground">
                    Click <strong className="text-foreground">Calculate Unit Rate</strong> to update the right summary panel.
                  </span>
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-amber-600 px-5 text-xs font-extrabold text-white shadow-md shadow-primary/20 transition hover:brightness-105"
                  >
                    <Calculator className="h-4 w-4" /> Calculate Unit Rate
                  </button>
                </div>
              </section>
          </form>
        </main>

        {/* COMPACT RIGHT SIDEBAR */}
        <aside className="rounded-xl border border-border bg-card p-3 shadow-sm lg:sticky lg:top-3">
          {!estimate ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-dashed border-primary/35 bg-primary/[0.04] p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary">
                  Unit Rate Summary
                </p>
                <p className="mt-1 font-mono text-xl font-extrabold text-foreground tabular-nums">
                  {formatMoney(unitRateExclGst)}
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    {" "}
                    / {currentVariant.unitLabel}
                  </span>
                </p>
                <p className="mt-1.5 text-[11px] leading-4 text-muted-foreground">
                  Click <strong className="text-foreground">Calculate Unit Rate</strong> to lock in the breakdown below.
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between rounded-lg border border-amber-500/25 bg-amber-500/[0.06] px-2.5 py-2">
                  <span className="font-bold text-amber-800 dark:text-amber-300">Total Material Cost</span>
                  <span className="font-mono font-extrabold tabular-nums">{formatMoney(materialTotal)}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-sky-500/25 bg-sky-500/[0.06] px-2.5 py-2">
                  <span className="font-bold text-sky-800 dark:text-sky-300">Total Labour &amp; Machine</span>
                  <span className="font-mono font-extrabold tabular-nums">{formatMoney(labourMachineTotal)}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/[0.08] px-2.5 py-2">
                  <span className="font-bold text-emerald-800 dark:text-emerald-300">Total incl. GST</span>
                  <span className="font-mono font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {formatMoney(totalInclGst)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div aria-live="polite" className="space-y-3">
              {/* Hero Unit Rate */}
              <div className="rounded-xl bg-gradient-to-br from-primary via-primary to-amber-600 p-3.5 text-white shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.15em] text-white/90">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Unit Rate
                  </span>
                  <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">
                    {estimate.variantLabel}
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-2xl font-extrabold tracking-tight tabular-nums">
                  {formatMoney(estimate.unitRateExclGst)}
                  <span className="ml-1 text-xs font-semibold text-white/85">
                    / {estimate.unitLabel}
                  </span>
                </p>
                <p className="mt-0.5 text-[11px] text-white/85">Excl. GST (incl. Overheads &amp; Cess)</p>
              </div>

              {/* Material, Labour & Machine, Total incl. GST */}
              <div className="space-y-2 text-xs">
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.07] p-2.5">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    Total Material Cost
                  </span>
                  <span className="mt-0.5 block font-mono text-base font-extrabold tabular-nums">
                    {formatMoney(estimate.materialTotal)}
                  </span>
                </div>

                <div className="rounded-xl border border-sky-500/30 bg-sky-500/[0.07] p-2.5">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                    Total Labour &amp; Machine Cost
                  </span>
                  <span className="mt-0.5 block font-mono text-base font-extrabold tabular-nums">
                    {formatMoney(estimate.labourMachineTotal)}
                  </span>
                </div>

                <div className="space-y-1 rounded-xl border border-border bg-background/70 p-2.5 text-[11px]">
                  <div className="flex justify-between gap-2 text-muted-foreground">
                    <span>Location + Overheads + Cess</span>
                    <span className="font-mono font-bold text-foreground tabular-nums">
                      {formatMoney(
                        estimate.locationAmount +
                          estimate.overheadAmount +
                          estimate.cessAmount
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 text-muted-foreground">
                    <span>GST ({estimate.gstRate}%)</span>
                    <span className="font-mono font-bold text-foreground tabular-nums">
                      {formatMoney(estimate.gstAmount)}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    Total Cost Including GST
                  </span>
                  <span className="mt-0.5 block font-mono text-lg font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {formatMoney(estimate.totalInclGst)}
                    <span className="ml-1 text-[11px] font-semibold">
                      / {estimate.unitLabel}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="mt-3 space-y-1.5">
            <button
              type="button"
              disabled={!estimate || downloadingPdf}
              onClick={handleDownloadPdf}
              title={!estimate ? "Click Calculate Unit Rate first" : "Download rate analysis PDF"}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-primary/35 bg-primary/10 px-4 text-xs font-extrabold text-primary transition hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary/10 disabled:hover:text-primary"
            >
              <Download className="h-4 w-4" />
              {downloadingPdf ? "Generating PDF..." : "Download PDF"}
            </button>
            {!estimate && (
              <p className="text-center text-[10px] font-medium text-muted-foreground">
                Click Calculate Unit Rate first to enable PDF download.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
