#!/usr/bin/env python3
"""Read-only CoinGecko Solana RWA inventory; never records credentials or prices."""
import datetime as dt
import json
import re
import time
import urllib.request
from pathlib import Path

from validate_api import key

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "evidence" / "solana_discovery.json"
BASE = "https://pro-api.coingecko.com/api/v3/rwas/issuers"
MINT = re.compile(r"^[1-9A-HJ-NP-Za-km-z]{32,44}$")


def get(path):
    request = urllib.request.Request(BASE + path, headers={"x-cg-pro-api-key": key(), "Accept": "application/json"})
    with urllib.request.urlopen(request, timeout=25) as response:
        if response.status != 200:
            raise RuntimeError(f"CoinGecko returned {response.status}")
        return json.load(response)


def inventory():
    issuers = get("/list")
    if not isinstance(issuers, list) or len(issuers) > 100:
        raise ValueError("Unexpected issuer list")
    rows, failures = [], []
    for issuer in issuers:
        issuer_id = issuer.get("id", "")
        if not re.fullmatch(r"[a-z0-9-]{1,100}", issuer_id):
            failures.append({"issuer": issuer_id, "error": "invalid identifier"})
            continue
        try:
            detail = get("/" + issuer_id)
            if not isinstance(detail.get("tokens"), list):
                raise ValueError("Missing token list")
            for token in detail["tokens"]:
                mint = (token.get("platforms") or {}).get("solana")
                if not mint:
                    continue
                if not MINT.fullmatch(mint):
                    failures.append({"issuer": issuer_id, "error": "invalid Solana mint shape"})
                    continue
                rows.append({"coinId": token.get("id"), "name": token.get("name"), "symbol": token.get("symbol"), "issuerId": issuer_id, "issuer": issuer.get("name"), "mint": mint})
        except Exception as error:
            failures.append({"issuer": issuer_id, "error": type(error).__name__})
        time.sleep(0.25)
    by_mint = {}
    for row in rows:
        by_mint.setdefault(row["mint"], []).append(row)
    collisions = {mint: candidates for mint, candidates in by_mint.items() if len({(x["coinId"], x["issuerId"]) for x in candidates}) > 1}
    record = {"kind": "coingecko_solana_discovery", "checkedAt": dt.datetime.now(dt.timezone.utc).isoformat(), "source": "CoinGecko /rwas/issuers/list and /rwas/issuers/{id}", "issuerCount": len(issuers), "solanaTokenRows": len(rows), "uniqueMints": len(by_mint), "failures": failures, "mintCollisions": collisions, "tokens": rows}
    OUT.write_text(json.dumps(record, indent=2) + "\n")
    print(json.dumps({k: record[k] for k in ("issuerCount", "solanaTokenRows", "uniqueMints", "failures")}, indent=2))


if __name__ == "__main__":
    inventory()
