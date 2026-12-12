import { NextRequest, NextResponse } from "next/server";
import { findAsset } from "@/lib/registry";

export function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") ?? "";
  if (query.length > 100) return NextResponse.json({ error: "Query too long" }, { status: 400 });
  return NextResponse.json({ data: findAsset(query), count: findAsset(query).length, generatedAt: new Date().toISOString() });
}
