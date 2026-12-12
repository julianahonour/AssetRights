#!/usr/bin/env python3
"""Fetch allowlisted issuer terms, preserve versions, and flag changes for review.

Read-only external requests. This script never changes entitlement rules automatically.
Run manually or from a trusted scheduler after deployment configuration.
"""
import datetime as dt
import hashlib
import json
from pathlib import Path
import re
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "evidence" / "document_versions"
SOURCES = {"tessera-terms": "https://terms.tessera.pe/"}

def normalize(content: str) -> str:
    return re.sub(r"\s+", " ", content).strip()

def check(source_id: str, url: str):
    request = urllib.request.Request(url, headers={"User-Agent": "AssetRightsResearch/0.1", "Accept": "text/markdown,text/plain,text/html"})
    with urllib.request.urlopen(request, timeout=20) as response:
        final_url = response.geturl()
        if final_url != url:
            raise RuntimeError(f"Unexpected redirect for {source_id}")
        body = response.read(1_000_001)
        if len(body) > 1_000_000:
            raise RuntimeError(f"Source too large: {source_id}")
        text = body.decode("utf-8")
    digest = hashlib.sha256(normalize(text).encode()).hexdigest()
    directory = OUT / source_id
    directory.mkdir(parents=True, exist_ok=True)
    manifest_path = directory / "manifest.json"
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {"source_id": source_id, "url": url, "versions": []}
    changed = not manifest["versions"] or manifest["versions"][-1]["normalized_sha256"] != digest
    checked_at = dt.datetime.now(dt.timezone.utc).isoformat()
    if changed:
        version = {"normalized_sha256": digest, "retrieved_at": checked_at, "review_status": "pending_review", "snapshot": f"{digest}.txt"}
        (directory / version["snapshot"]).write_text(text)
        manifest["versions"].append(version)
    manifest["last_checked_at"] = checked_at
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    return {"source_id": source_id, "changed": changed, "review_status": manifest["versions"][-1]["review_status"], "versions": len(manifest["versions"])}

if __name__ == "__main__":
    for name, source in SOURCES.items():
        print(check(name, source))
