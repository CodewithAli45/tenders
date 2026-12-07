import { NextResponse } from "next/server";
import { fetchPublicNews } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await fetchPublicNews());
  } catch (error) {
    console.error("Public news load error:", error);
    return NextResponse.json({ error: "Failed to load news" }, { status: 500 });
  }
}
