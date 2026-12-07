import {
  Activity,
  AlertTriangle,
  Archive,
  Award,
  Calculator,
  FileSpreadsheet,
  FileText,
  History,
  Layers,
  PieChart,
  Radio,
  Star,
  type LucideIcon,
} from "lucide-react";
import { serviceNavItems } from "@/lib/services";

export interface NavSubItem {
  label: string;
  href: string;
  description?: string;
  icon?: LucideIcon;
  target?: string;
}

export type NavItem =
  | { label: string; href: string; dropdown?: never }
  | { label: string; href?: never; dropdown: NavSubItem[] };

export const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Tenders",
    dropdown: [
      { label: "Live Tenders", href: "/tenders/live", description: "Active tenders currently open for submission", icon: Radio },
      { label: "Status Tracker", href: "/tenders/status", description: "Check evaluation & technical bids", icon: Activity },
      { label: "Awarded Bids", href: "/tenders/award", description: "Recently finalized contract awards", icon: Award },
      { label: "Cancelled", href: "/tenders/cancelled", description: "Discharged & revoked tenders", icon: AlertTriangle },
    ],
  },
  {
    label: "Tools",
    dropdown: [
      { label: "Tender Document Tools", href: "/tender-document-tools", description: "Prepare your tender documents for portal submission", icon: FileText },
      { label: "Costing & Analysis", href: "/tools/calculator", description: "Civil rate analysis, percentage weightage, and GST costing", icon: Calculator },
      { label: "AutoCAD Viewer", href: "/tools/autocad-viewer", description: "Preview DXF & blueprint files", icon: Layers },
      { label: "MS Excel", href: "/tools/ms-excel", description: "Edit, calculate, and export tender BOQs", icon: FileSpreadsheet },
    ],
  },
  {
    label: "Services",
    dropdown: serviceNavItems,
  },
  { label: "Guides", href: "/guides" },
  { label: "About Us", href: "/about" },
];

export const quickModules = [
  { icon: Star, label: "Starred Bids" },
  { icon: History, label: "My Tracked Bids" },
  { icon: Archive, label: "Archived Contracts" },
  { icon: PieChart, label: "Analytics & Export" },
];
