export function formatReferenceUsd(value: string | null): string {
  if (value === null) return "Market quote unavailable";
  if (!/^\d+(?:\.\d{1,18})?$/.test(value)) return "Market quote unavailable";
  const [whole, fraction = ""] = value.split(".");
  const scaled = BigInt(whole) * 10n ** 18n + BigInt(fraction.padEnd(18, "0"));
  if (scaled > 0n && scaled < 10n ** 16n) return "<$0.01";
  const cents = (scaled + 5n * 10n ** 15n) / 10n ** 16n;
  return `$${(cents / 100n).toLocaleString("en-US")}.${(cents % 100n).toString().padStart(2, "0")}`;
}
