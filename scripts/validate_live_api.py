#!/usr/bin/env python3
"""Validate live local API responses against the published OpenAPI schemas."""
import json
import os
from pathlib import Path
import urllib.request

from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parents[1]
DOCUMENT = json.loads((ROOT / "public" / "openapi.json").read_text())
BASE = os.environ.get("BASE_URL", "http://localhost:3000").rstrip("/")
MINT = "TSPXcLV76s6V2zDiZQ18kBfcbnjaE2ZzNT3ga2Pd99v"
WALLET = "shakRDxyKwaBbduqZTZt8Q4etTALbDLnAANStv9TLH3"
CHECKS = [
    ("/api/v1/assets?q=SpaceX", "AssetSearch"),
    (f"/api/v1/assets/{MINT}", "AssetAssessment"),
    (f"/api/v1/assets/{MINT}/events", "EventList"),
    (f"/api/v1/assets/{MINT}/versions", "VersionList"),
    ("/api/v1/evidence", "EvidenceList"),
    (f"/api/v1/wallet/{WALLET}", "Wallet"),
]


def main() -> None:
    for path, schema in CHECKS:
        with urllib.request.urlopen(BASE + path, timeout=90) as response:
            if response.status != 200:
                raise AssertionError(f"{path}: HTTP {response.status}")
            data = json.load(response)
        validator = Draft202012Validator({"$ref": f"#/components/schemas/{schema}", "components": DOCUMENT["components"]})
        validator.validate(data)
        print(f"{path}: {schema} valid")


if __name__ == "__main__":
    main()
