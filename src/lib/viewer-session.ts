import "server-only";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export const viewerCookie = "assetrights_viewer";

function secret() { const value = process.env.SESSION_SECRET; return value && value.length >= 32 ? value : null; }
function sign(id: string, key: string) { return createHmac("sha256", key).update(id).digest("base64url"); }
export function createViewerSession() {
  const key = secret(); if (!key) throw new Error("SESSION_SECRET unavailable");
  const id = randomUUID();
  return { id, cookie: `${id}.${sign(id, key)}` };
}
export function readViewerSession(cookie: string | undefined): string | null {
  const key = secret(); if (!key || !cookie) return null;
  const [id, mac, extra] = cookie.split(".");
  if (extra || !id || !mac || !/^[a-f0-9-]{36}$/.test(id)) return null;
  const expected = Buffer.from(sign(id, key));
  const actual = Buffer.from(mac);
  return expected.length === actual.length && timingSafeEqual(expected, actual) ? id : null;
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  return origin === new URL(request.url).origin;
}
