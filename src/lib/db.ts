import "server-only";
import { neon } from "@neondatabase/serverless";

export function database() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  const parsed = new URL(url);
  if (parsed.protocol !== "postgresql:" && parsed.protocol !== "postgres:") throw new Error("Invalid DATABASE_URL protocol");
  if (!parsed.hostname.endsWith(".neon.tech") || !parsed.hostname.includes("-pooler.")) throw new Error("DATABASE_URL must use the Neon pooled endpoint");
  if (parsed.searchParams.get("sslmode") !== "require") throw new Error("DATABASE_URL must require TLS");
  return neon(url);
}

export function databaseConfigured() { return Boolean(process.env.DATABASE_URL); }
