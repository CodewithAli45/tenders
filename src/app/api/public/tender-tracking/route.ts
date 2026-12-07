import { NextResponse } from "next/server";
import { fetchPublicTenderTracking } from "@/lib/public-data";

export async function GET() {
  try {
    return NextResponse.json(await fetchPublicTenderTracking(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Public tender tracking load error:", error);
    return NextResponse.json({ error: "Failed to load tender status results" }, { status: 500 });
  }
}
