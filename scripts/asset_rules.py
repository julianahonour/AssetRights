#!/usr/bin/env python3
"""Research-only, deterministic entitlement states. No trading or legal advice."""
import datetime as dt
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RECORDS = ROOT / "research_data" / "assets.json"

def resolve_mint(mint, records):
    matches = [x for x in records if x.get("mint") == mint]
    if len(matches) != 1: return {"state":"unsupported" if not matches else "conflict"}
    record = matches[0]
    if record.get("identity_status") != "verified": return {"state":"identity_unverified", "asset":record["id"]}
    return {"state":"resolved", "asset":record["id"]}

def entitlement(record, now, eligibility=None, event=None, market_updated=None, max_market_age_hours=24):
    if not record.get("binding_terms_ref"): return "missing_legal_information"
    if record.get("source_conflict"): return "conflicting_sources"
    if eligibility is not True: return "eligibility_unknown" if eligibility is None else "ineligible"
    if market_updated is not None:
        if (now - market_updated).total_seconds() > max_market_age_hours * 3600: return "stale_market_information"
    rule = record.get("redemption_rule")
    if rule == "event_window":
        if not event or not event.get("start") or not event.get("end"):
            return "event_pending_or_unconfirmed"
        if event.get("terms_version") != record.get("terms_version"): return "document_version_review"
        if now < event["start"]: return "event_pending"
        if now > event["end"]: return "redemption_window_closed"
        return "redemption_window_open_action_required"
    return "no_machine_readable_rule"

def aggregate_exposure(holdings, records):
    index = {x["mint"]: x for x in records if x.get("identity_status") == "verified"}
    result = {}
    for holding in holdings:
        mint = holding["mint"]
        if mint not in index: continue
        asset = index[mint]["id"]
        result[asset] = result.get(asset, 0) + int(holding["amount_raw"])
    return result

def load_records(): return json.loads(RECORDS.read_text())["source_derived"]
