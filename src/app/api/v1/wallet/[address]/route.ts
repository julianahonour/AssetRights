import { NextResponse } from "next/server";
import { walletExposure } from "@/lib/providers";
import { consume } from "@/lib/rate-limit";

export async function GET(_request: Request, context: { params: Promise<{ address: string }> }) {
  const { address } = await context.params;
  if (!consume("wallet", 30)) return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429, headers: { "Retry-After": "60", "Cache-Control": "private, no-store" } });
  try { return NextResponse.json(await walletExposure(address), { headers: { "Cache-Control": "private, no-store" } }); }
  catch (error) { const message = error instanceof Error ? error.message : "Provider unavailable"; return NextResponse.json({ error: message }, { status: message.startsWith("Invalid") ? 400 : 503, headers: { "Cache-Control": "private, no-store" } }); }
}
