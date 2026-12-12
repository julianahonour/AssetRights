const TOKEN_2022 = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
const TOKEN_CLASSIC = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";

export type MintState = {
  ownerProgram: string;
  decimals: number;
  supplyRaw: string;
  mintAuthority: string | null;
  freezeAuthority: string | null;
  extensionTypes: string[];
  slot: number;
  observedAt: string;
};

export function parseMintState(result: unknown, observedAt: string): MintState | null {
  if (!result || typeof result !== "object") throw new Error("Solana mint response is incomplete");
  const response = result as { context?: { slot?: unknown }; value?: unknown };
  if (response.value === null) return null;
  if (!response.value || typeof response.value !== "object") throw new Error("Solana mint account is incomplete");
  const account = response.value as { owner?: unknown; data?: { parsed?: { type?: unknown; info?: Record<string, unknown> } } };
  if (account.owner !== TOKEN_2022 && account.owner !== TOKEN_CLASSIC) throw new Error("Account is not an SPL token mint");
  const parsed = account.data?.parsed;
  const info = parsed?.info;
  if (parsed?.type !== "mint" || !info) throw new Error("Account is not a parsed mint");
  const decimals = info.decimals;
  const supply = info.supply;
  const slot = response.context?.slot;
  if (!Number.isInteger(decimals) || (decimals as number) < 0 || (decimals as number) > 18 || typeof supply !== "string" || !/^\d+$/.test(supply) || !Number.isSafeInteger(slot) || (slot as number) < 0) throw new Error("Solana mint fields are invalid");
  const authority = (value: unknown) => {
    if (value === null || (typeof value === "string" && value.length > 0)) return value;
    throw new Error("Solana mint authority is invalid");
  };
  const extensions = info.extensions;
  return {
    ownerProgram: account.owner,
    decimals: decimals as number,
    supplyRaw: supply,
    mintAuthority: authority(info.mintAuthority),
    freezeAuthority: authority(info.freezeAuthority),
    extensionTypes: Array.isArray(extensions) ? extensions.flatMap(extension => extension && typeof extension === "object" && typeof extension.extension === "string" ? [extension.extension] : []) : [],
    slot: slot as number,
    observedAt
  };
}
