type TokenAccount = { account?: { data?: { parsed?: { info?: { mint?: unknown; tokenAmount?: { amount?: unknown; decimals?: unknown } } } } } };

/** Merge classic SPL and Token-2022 observations without discarding valid partial results. */
export function mergeTokenAccountResponses(results: Array<{ status: "fulfilled"; value: unknown } | { status: "rejected" }>) {
  const balances = new Map<string, { raw: bigint; decimals: number }>();
  let successfulPrograms = 0;
  let complete = results.length > 0;
  for (const result of results) {
    if (result.status !== "fulfilled") { complete = false; continue; }
    const value = result.value as { value?: unknown } | null;
    if (!value || !Array.isArray(value.value)) { complete = false; continue; }
    successfulPrograms++;
    for (const account of value.value as TokenAccount[]) {
      const info = account?.account?.data?.parsed?.info;
      const mint = info?.mint;
      const amount = info?.tokenAmount?.amount;
      const decimals = info?.tokenAmount?.decimals;
      if (typeof mint !== "string" || typeof amount !== "string" || !/^\d+$/.test(amount) || !Number.isInteger(decimals) || (decimals as number) < 0 || (decimals as number) > 18) { complete = false; continue; }
      const prior = balances.get(mint);
      if (prior && prior.decimals !== decimals) { complete = false; continue; }
      balances.set(mint, { raw: (prior?.raw ?? 0n) + BigInt(amount), decimals: decimals as number });
    }
  }
  return { balances, complete: complete && successfulPrograms === results.length, available: successfulPrograms > 0 };
}
