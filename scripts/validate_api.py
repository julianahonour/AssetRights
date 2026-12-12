#!/usr/bin/env python3
"""Read-only CoinGecko probe. Saves schemas and selected public fields, never secrets.

Run: python3 scripts/validate_api.py
Optional: COINGECKO_ENV_FILE=/path/to/.env.local python3 scripts/validate_api.py
"""
import datetime as dt
import json
import os
from pathlib import Path
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "evidence" / "api_probe.json"
WALLET = "shakRDxyKwaBbduqZTZt8Q4etTALbDLnAANStv9TLH3"
COINS = ["openai-republic-pre-ipo", "openai-tessera-pre-ipo", "openai-prestocks-2",
         "spacex-republic-pre-ipo", "spacex-prestocks-2", "tessera-spacex-tokenized-share"]
CANDIDATE_MINTS = {
    "openai-republic-pre-ipo": "8jo8yuaQj2t48rKKUy5V7txxVihDo1Ayb2HvuBwSisS3",
    "openai-tessera-pre-ipo": "oPAiAikWTaFj9RYoRFD35ccfwhnMcB3ThgBZRHSkjTZ",
    "openai-prestocks-2": "PreweJYECqtQwBtpxHL171nL2K6umo692gTm7Q3rpgF",
    "spacex-republic-pre-ipo": "4HtfQVWujUfTmZJbtDjSjdJPmqYyri4BpnipjqsD9HLS",
    "spacex-prestocks-2": "PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh",
    "tessera-spacex-tokenized-share": "TSPXcLV76s6V2zDiZQ18kBfcbnjaE2ZzNT3ga2Pd99v",
}

def key():
    value = os.environ.get("COINGECKO_PRO_API_KEY")
    if value:
        return value
    path = Path(os.environ.get("COINGECKO_ENV_FILE", ROOT / ".env.local"))
    if path.exists():
        for line in path.read_text().splitlines():
            if line.startswith("COINGECKO_PRO_API_KEY="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise RuntimeError("COINGECKO_PRO_API_KEY unavailable")

def schema(value, depth=0):
    if depth > 7:
        return "..."
    if isinstance(value, dict):
        return {k: schema(v, depth + 1) for k, v in value.items()}
    if isinstance(value, list):
        return {"type": "array", "count": len(value), "item": schema(value[0], depth + 1) if value else None}
    return type(value).__name__

def request(path, params=None):
    url = "https://pro-api.coingecko.com/api/v3" + path
    if params:
        url += "?" + urllib.parse.urlencode(params)
    record = {"path": path, "params": params or {}, "checked_at": dt.datetime.now(dt.timezone.utc).isoformat()}
    try:
        req = urllib.request.Request(url, headers={"x-cg-pro-api-key": key(), "Accept": "application/json"})
        with urllib.request.urlopen(req, timeout=20) as res:
            body = res.read(2_000_000)
            record["status"] = res.status
            record["rate_headers"] = {k: v for k, v in res.headers.items() if k.lower() in
                {"retry-after", "x-ratelimit-limit", "x-ratelimit-remaining", "x-ratelimit-reset"}}
            data = json.loads(body)
            record["schema"] = schema(data)
            if path.startswith("/coins/"):
                record["selected"] = {k: data.get(k) for k in ("id", "symbol", "name", "platforms", "last_updated")}
            elif path == "/rwas/issuers/list":
                record["selected"] = [x for x in data if any(t in x.get("name", "").lower() for t in ("republic", "tessera", "prestocks"))]
            elif path == "/rwas/list":
                record["selected"] = [x for x in data if "openai" in x.get("name", "").lower() or "spacex" in x.get("name", "").lower()]
            elif path.startswith("/rwas/") and isinstance(data, dict):
                record["selected"] = {k: data.get(k) for k in ("id", "last_updated", "tokens") if k in data}
    except urllib.error.HTTPError as err:
        record["status"] = err.code
        # Do not store response bodies: some servers echo request details.
        record["error"] = "HTTP error"
        record["retry_after"] = err.headers.get("Retry-After")
    except Exception as err:
        record["status"] = None
        record["error"] = type(err).__name__ + ": " + str(err)[:120]
    return record

def main():
    probes = [
        ("/rwas/list", None), ("/rwas/markets", {"ids": "openai-pre-ipo,spacex-pre-ipo"}),
        ("/rwas/openai-pre-ipo", {"tokens": "true", "tokenized_market_data": "true"}),
        ("/rwas/issuers/list", None), ("/rwas/issuers/republic", None),
        ("/rwas/openai-pre-ipo/tickers", None),
        ("/rwas/openai-pre-ipo/market_chart", {"vs_currency": "usd", "days": "7"}),
        (f"/onchain/wallets/{WALLET}/balances", {"networks": "solana"}),
        (f"/onchain/networks/solana/wallets/{WALLET}/transfers", None),
        (f"/onchain/networks/solana/wallets/{WALLET}/trades", None),
        (f"/onchain/wallets/{WALLET}/pnl", {"networks": "solana"}),
        ("/coins/solana/market_chart/range", {"vs_currency": "usd", "from": "2026-09-15T14:00", "to": "2026-09-15T15:00", "interval": "hourly"}),
    ]
    rows = []
    for path, params in probes:
        rows.append(request(path, params)); time.sleep(0.4)
    for coin in COINS:
        rows.append(request("/coins/" + coin, {"localization": "false", "tickers": "false", "market_data": "false"})); time.sleep(0.4)
        mint = (rows[-1].get("selected", {}).get("platforms") or {}).get("solana") or CANDIDATE_MINTS[coin]
        if mint:
            rows.append(request(f"/onchain/networks/solana/tokens/{mint}", {"include": "top_pools"})); time.sleep(0.4)
            rows.append(request(f"/onchain/networks/solana/tokens/{mint}/info")); time.sleep(0.4)
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps({"kind": "sanitized_live_probe", "records": rows}, indent=2) + "\n")
    print("wrote", OUT, "with", len(rows), "records; HTTP statuses:", [r["status"] for r in rows])

if __name__ == "__main__":
    main()
