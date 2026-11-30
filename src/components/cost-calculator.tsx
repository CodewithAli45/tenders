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
  page.drawText(toPdfText("COSTING & ANALYSIS - DSR RATE SHEET"), {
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
  drawCenterText("DSR Qty", cols.qty.x + cols.qty.w / 2, y - 13, 8, true, rgb(0.25, 0.27, 0.3));
  drawCenterText("Unit", cols.unit.x + cols.unit.w / 2, y - 13, 8, true, rgb(0.25, 0.27, 0.3));
  drawRightText("DSR Rate (Rs.)", cols.rate.x + cols.rate.w - 4, y - 13, 8, true, rgb(0.25, 0.27, 0.3));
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

const CIVIL_WORKS: Record<
  CivilWorkId,
  {
    title: string;
    variants: WorkVariantSpec[];
  }
> = {
  pcc: {
    title: "PCC (Plain Cement Concrete)",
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
    variants: [
      {
        id: "Fe500D",
        label: "TMT Bars Fe-500D (per kg)",
        dsrCode: "CPWD DSR 5.22.6",
        unitLabel: "kg",
        description:
          "Steel reinforcement for R.C.C. work including straightening, cutting, bending, placing in position and binding all complete up to plinth / superstructure level: Thermo-Mechanically Treated bars of grade Fe-500D or more.",
        rows: [
          { name: "TMT steel bars Fe-500D (incl. 5% wastage)", unit: "kg", coefficient: "1.050", dsrRate: "68", group: "Material" },
          { name: "Annealed GI binding wire", unit: "kg", coefficient: "0.010", dsrRate: "95", group: "Material" },
          { name: "Blacksmith / Bar bender", unit: "day", coefficient: "0.012", dsrRate: "936", group: "Labour" },
          { name: "Beldar (helper)", unit: "day", coefficient: "0.012", dsrRate: "775", group: "Labour" },
          { name: "Tools, spacers & sundries", unit: "LS", coefficient: "1", dsrRate: "1.50", group: "Plant / other" },
        ],
      },
    ],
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
  const [civilExpanded, setCivilExpanded] = useState(true);
  const [activeCivilWork, setActiveCivilWork] = useState<CivilWorkId>("pcc");
  const [variantId, setVariantId] = useState<string>(CIVIL_WORKS.pcc.variants[0].id);

  const currentWork = CIVIL_WORKS[activeCivilWork];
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

  const loadWorkVariant = (workId: CivilWorkId, nextVariantId?: string) => {
    const work = CIVIL_WORKS[workId];
    const variant =
      work.variants.find((item) => item.id === nextVariantId) ?? work.variants[0];
    setActiveCategory("civil");
    setCivilExpanded(true);
    setActiveCivilWork(workId);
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
            {activeCategory === "civil"
              ? `Civil • ${currentVariant.label}`
              : SIDEBAR_CATEGORIES.find((cat) => cat.id === activeCategory)?.name}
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
              DSR 2023–24
            </span>
          </div>

          <nav aria-label="Work categories" className="space-y-1">
            {SIDEBAR_CATEGORIES.map((category) => {
              const isCivil = category.id === "civil";
              const isActive = activeCategory === category.id;
              return (
                <SidebarCategoryButton
                  key={category.id}
                  active={isActive}
                  icon={category.icon}
                  name={category.name}
                  hasChildren={isCivil}
                  expanded={isCivil ? civilExpanded : false}
                  onClick={() => {
                    if (isCivil) {
                      setActiveCategory("civil");
                      setCivilExpanded((prev) => (isActive ? !prev : true));
                    } else {
                      setActiveCategory(category.id);
                    }
                  }}
                >
                  {isCivil && civilExpanded && (
                    <div className="ml-3.5 space-y-0.5 border-l-2 border-primary/25 pl-2.5 pt-0.5">
                      {(Object.keys(CIVIL_WORKS) as CivilWorkId[]).map((workId) => {
                        const selected = isActive && activeCivilWork === workId;
                        return (
                          <button
                            key={workId}
                            type="button"
                            onClick={() => loadWorkVariant(workId)}
                            className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs transition ${
                              selected
                                ? "bg-primary/12 font-extrabold text-primary ring-1 ring-primary/30"
                                : "font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
                            }`}
                          >
                            <span className="truncate">
                              {workId === "pcc"
                                ? "PCC"
                                : workId === "rcc"
                                  ? "RCC"
                                  : workId === "brickwork"
                                    ? "Brickwork"
                                    : "Reinforcement"}
                            </span>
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
          {activeCategory !== "civil" ? (
            <section className="rounded-xl border border-border bg-card p-6 text-center shadow-sm">
              <div className="mx-auto mb-2.5 grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
                <Layers className="h-5 w-5" />
              </div>
              <h2 className="text-base font-extrabold">
                {SIDEBAR_CATEGORIES.find((c) => c.id === activeCategory)?.name} Rate Analysis
              </h2>
              <p className="mx-auto mt-1 max-w-md text-xs text-muted-foreground">
                Civil works (PCC, RCC, Brickwork, Reinforcement) are active with DSR quantities and rates. Select a Civil item on the left sidebar to analyse.
              </p>
              <button
                type="button"
                onClick={() => loadWorkVariant("pcc")}
                className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-bold text-white shadow-sm hover:bg-primary/90"
              >
                Open Civil → PCC Analysis
              </button>
            </section>
          ) : (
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

                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Grade selection">
                    {currentWork.variants.map((variant) => {
                      const active = variant.id === currentVariant.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => loadWorkVariant(activeCivilWork, variant.id)}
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
                      DSR Rate Analysis Table (per 1 {currentVariant.unitLabel})
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      Edit quantities (up to 3 decimals), DSR/local rates, and Location / Overheads / Cess / GST percentages directly in the table.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={resetToDsr}
                      className="inline-flex h-7 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-[11px] font-bold text-muted-foreground transition hover:border-primary hover:text-primary"
                    >
                      <RotateCcw className="h-3 w-3" /> Reset DSR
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
                        <th className="w-24 px-1.5 py-2 text-center">DSR Qty</th>
                        <th className="w-20 px-1.5 py-2 text-center">Unit</th>
                        <th className="w-28 px-1.5 py-2 text-right">DSR Rate (₹)</th>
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
          )}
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

          {activeCategory === "civil" && (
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
          )}
        </aside>
      </div>
    </div>
  );
}
