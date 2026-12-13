import { NextResponse } from "next/server";
import { byMint } from "@/lib/registry";
import { persistentVersionsForAsset } from "@/lib/persistent-events";

export async function GET(_request: Request, context: { params: Promise<{ mint: string }> }) {
  const { mint } = await context.params;
  const asset = byMint(mint);
  if (!asset) return NextResponse.json({ error: "Unsupported mint" }, { status: 404 });
  return NextResponse.json({ assetId: asset.id, data: await persistentVersionsForAsset(asset.id), generatedAt: new Date().toISOString() });
}
