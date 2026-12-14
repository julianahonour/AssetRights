import { createHmac, timingSafeEqual } from "node:crypto";

export type MonitoringInvocation = { source: "automatic" | "manual"; runId: string };

export function createMonitoringProof(secret: string, source: MonitoringInvocation["source"], runId: string, now = Date.now()) {
  const timestamp = String(Math.floor(now / 1000));
  const signature = createHmac("sha256", secret).update(`${source}\n${runId}\n${timestamp}`).digest("hex");
  return { timestamp, signature };
}

export function verifyMonitoringProof(secret: string | undefined, proof: { source: string | null; runId: string | null; timestamp: string | null; signature: string | null }, now = Date.now()): MonitoringInvocation | null {
  const { source, runId, timestamp, signature } = proof;
  if (!secret || !runId || !/^[a-zA-Z0-9._-]{1,100}$/.test(runId) || (source !== "automatic" && source !== "manual") || !timestamp || !/^\d{10}$/.test(timestamp) || !signature || !/^[a-f0-9]{64}$/.test(signature)) return null;
  if (Math.abs(now - Number(timestamp) * 1000) > 5 * 60 * 1000) return null;
  const expected = createHmac("sha256", secret).update(`${source}\n${runId}\n${timestamp}`).digest();
  const actual = Buffer.from(signature, "hex");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  return { source, runId };
}
