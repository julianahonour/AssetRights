#!/usr/bin/env python3
"""Compare allowlisted issuer documents with committed review baselines.

This reports changed content for human review. It never changes rights rules.
The report contains hashes and timestamps, not document text.
"""
import datetime as dt
import hashlib
import html
import json
from pathlib import Path
import re
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
BASELINES = ROOT / "data" / "source_baselines.json"
REPORT = ROOT / "source_check_report.json"


def normalized_hash(body: bytes, source_id: str) -> str:
    text = body.decode("utf-8")
    if source_id == "prestocks-openai":
        mints = set(re.findall(r'href="https://solscan\.io/token/([1-9A-HJ-NP-Za-km-z]{32,44})"', text))
        paragraphs = [html.unescape(re.sub(r"<[^>]+>", " ", paragraph)) for paragraph in re.findall(r"<p(?:\s[^>]*)?>(.*?)</p>", text, re.DOTALL)]
        disclaimers = [re.sub(r"\s+", " ", paragraph).strip() for paragraph in paragraphs if paragraph.strip().startswith("PreStocks provide only economic exposure")]
        if len(mints) != 1 or len(disclaimers) != 1:
            raise RuntimeError("PreStocks mint link or rights disclaimer is missing or ambiguous")
        text = f"mint={next(iter(mints))}\nrights={disclaimers[0]}"
    return hashlib.sha256(re.sub(r"\s+", " ", text).strip().encode()).hexdigest()


def check_source(source_id: str, record: dict) -> dict:
    url = record["url"]
    allowed = {"tessera-terms": "https://terms.tessera.pe/", "tessera-blog": "https://blog.tessera.pe/", "prestocks-openai": "https://prestocks.com/openai"}
    if allowed.get(source_id) != url:
        raise ValueError("Source is not allowlisted")
    request = urllib.request.Request(url, headers={"User-Agent": "AssetRightsResearch/0.1", "Accept": "text/markdown,text/plain,text/html"})
    with urllib.request.urlopen(request, timeout=20) as response:
        if response.geturl() != url:
            raise RuntimeError("Unexpected source redirect")
        body = response.read(1_000_001)
    if len(body) > 1_000_000:
        raise RuntimeError("Source exceeded size limit")
    digest = normalized_hash(body, source_id)
    return {"source_id": source_id, "url": url, "expected_sha256": record["normalized_sha256"], "observed_sha256": digest, "changed": digest != record["normalized_sha256"], "checked_at": dt.datetime.now(dt.timezone.utc).isoformat(), "review_status": "pending_review" if digest != record["normalized_sha256"] else record["review_status"]}


def main() -> int:
    baselines = json.loads(BASELINES.read_text())
    reports = [check_source(source_id, record) for source_id, record in baselines.items()]
    REPORT.write_text(json.dumps({"checks": reports}, indent=2) + "\n")
    for record in reports:
        print(f"{record['source_id']}: {'changed; review required' if record['changed'] else 'unchanged'} at {record['checked_at']}")
    return 1 if any(record["changed"] for record in reports) else 0


if __name__ == "__main__":
    raise SystemExit(main())
