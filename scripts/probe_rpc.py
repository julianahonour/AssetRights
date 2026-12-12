#!/usr/bin/env python3
"""Read-only Solana RPC probe of six candidate mints .

Use an archival RPC in SOLANA_RPC_URL for mint availability. The public
default may prune history or rate-limit. No private key is used.
"""
import datetime as dt
import json
import os
from pathlib import Path
import urllib.request
import urllib.parse

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "evidence" / "rpc_probe.json"
RPC = os.environ.get("SOLANA_RPC_URL", "https://api.mainnet-beta.solana.com")
WALLET = "shakRDxyKwaBbduqZTZt8Q4etTALbDLnAANStv9TLH3"
MINTS = {
 "openai-republic-pre-ipo": "8jo8yuaQj2t48rKKUy5V7txxVihDo1Ayb2HvuBwSisS3",
 "openai-tessera-pre-ipo": "oPAiAikWTaFj9RYoRFD35ccfwhnMcB3ThgBZRHSkjTZ",
 "openai-prestocks-2": "PreweJYECqtQwBtpxHL171nL2K6umo692gTm7Q3rpgF",
 "spacex-republic-pre-ipo": "4HtfQVWujUfTmZJbtDjSjdJPmqYyri4BpnipjqsD9HLS",
 "spacex-prestocks-2": "PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh",
 "tessera-spacex-tokenized-share": "TSPXcLV76s6V2zDiZQ18kBfcbnjaE2ZzNT3ga2Pd99v",
}

def rpc(method, params):
    payload = json.dumps({"jsonrpc":"2.0", "id":1, "method":method, "params":params}).encode()
    req = urllib.request.Request(RPC, data=payload, headers={"Content-Type":"application/json"})
    with urllib.request.urlopen(req, timeout=45) as response:
        return json.load(response)

def probe():
    result = {"kind":"sanitized_live_rpc_probe", "checked_at":dt.datetime.now(dt.timezone.utc).isoformat(),
              "rpc_host":urllib.parse.urlparse(RPC).hostname, "mints":{}, }
    for name, mint in MINTS.items():
        try:
            reply = rpc("getAccountInfo", [mint, {"encoding":"jsonParsed", "commitment":"finalized"}])
            account = reply.get("result", {}).get("value")
            if account:
                info = account.get("data", {}).get("parsed", {}).get("info", {})
                result["mints"][name] = {"mint":mint, "owner_program":account.get("owner"),
                    "decimals":info.get("decimals"), "supply_raw":info.get("supply"),
                    "mint_authority":info.get("mintAuthority"), "freeze_authority":info.get("freezeAuthority"),
                    "extensions":info.get("extensions"), "context_slot":reply.get("result",{}).get("context",{}).get("slot")}
            else: result["mints"][name] = {"mint":mint, "account":None, "rpc_error":reply.get("error")}
        except Exception as exc:
            result["mints"][name] = {"mint":mint, "error":type(exc).__name__ + ": " + str(exc)[:120]}
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(result, indent=2) + "\n")
    print("wrote", OUT, "mints_checked=", len(result["mints"]))

if __name__ == "__main__": probe()
