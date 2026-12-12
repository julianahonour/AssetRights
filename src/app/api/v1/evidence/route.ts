import { NextResponse } from "next/server";
import { evidence } from "@/lib/registry";
export function GET() { return NextResponse.json({ data: evidence, generatedAt: new Date().toISOString() }); }
