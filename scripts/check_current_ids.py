#!/usr/bin/env python3
"""Read-only follow-up for IDs discovered in the sanitized CoinGecko probe."""
import json
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from validate_api import request

paths = [
    ("/rwas/issuers/republic-tokenized-pre-ipo-assets", None),
    ("/rwas/issuers/tessera-tokenized-pre-ipo-assets", None),
    ("/rwas/issuers/prestocks-ecosystem", None),
    ("/rwas/spacex-pre-ipo", {"tokens": "true", "tokenized_market_data": "true"}),
]
rows = [request(path, params) for path, params in paths]
out = Path(__file__).resolve().parents[1] / "evidence" / "current_ids_probe.json"
out.write_text(json.dumps({"kind": "sanitized_current_ids_probe", "records": rows}, indent=2) + "\n")
print([(row["path"], row["status"]) for row in rows])
