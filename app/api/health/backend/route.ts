import { NextResponse } from "next/server";
import { sidraAdminDb } from "@/lib/server/firebaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  try {
    const db = sidraAdminDb();
    await db.collection("platformSettings").limit(1).get();
    return NextResponse.json({ ok: true, runtime: "vercel", firebaseAdmin: "connected" }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNKNOWN_SERVER_ERROR";
    const configurationError = message.includes("CREDENTIAL") || message.includes("CONFIG") || message.includes("FIREBASE_ADMIN");
    console.error("[Sidra backend health]", error);
    return NextResponse.json(
      { ok: false, runtime: "vercel", firebaseAdmin: "unavailable", error: configurationError ? "FIREBASE_ADMIN_CONFIGURATION_REQUIRED" : "BACKEND_DEPENDENCY_UNAVAILABLE" },
      { status: 503 },
    );
  }
}
