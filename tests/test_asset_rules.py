import datetime as dt
import unittest
from scripts.asset_rules import resolve_mint, entitlement, aggregate_exposure, load_records

NOW = dt.datetime(2026, 12, 12, tzinfo=dt.timezone.utc)
MINT = "SyntheticMint111111111111111111111111111111111"

class RulesTest(unittest.TestCase):
    def setUp(self):
        self.record = {"id":"synthetic", "mint":MINT, "identity_status":"verified",
                       "binding_terms_ref":"synthetic:terms-v1", "terms_version":"v1",
                       "redemption_rule":"event_window"}
    def test_exact_mint(self):
        self.assertEqual(resolve_mint(MINT, [self.record])["state"], "resolved")
        self.assertEqual(resolve_mint(MINT.lower(), [self.record])["state"], "unsupported")
        self.assertEqual(resolve_mint(MINT, [self.record, self.record])["state"], "conflict")
    def test_real_records_are_not_verified(self):
        for record in load_records():
            self.assertEqual(resolve_mint(record["mint"], load_records())["state"], "identity_unverified")
    def test_missing_conflict_eligibility(self):
        self.assertEqual(entitlement({**self.record,"binding_terms_ref":None}, NOW, True),"missing_legal_information")
        self.assertEqual(entitlement({**self.record,"source_conflict":True}, NOW, True),"conflicting_sources")
        self.assertEqual(entitlement(self.record, NOW),"eligibility_unknown")
    def test_event_and_window(self):
        self.assertEqual(entitlement(self.record, NOW, True),"event_pending_or_unconfirmed")
        event={"start":NOW-dt.timedelta(days=1),"end":NOW+dt.timedelta(days=1),"terms_version":"v1"}
        self.assertEqual(entitlement(self.record, NOW, True, event),"redemption_window_open_action_required")
        self.assertEqual(entitlement(self.record, NOW+dt.timedelta(days=2), True, event),"redemption_window_closed")
        self.assertEqual(entitlement(self.record, NOW-dt.timedelta(days=2), True, event),"event_pending")
        self.assertEqual(entitlement(self.record, NOW, True, {**event,"terms_version":"v2"}),"document_version_review")
    def test_market_staleness(self):
        self.assertEqual(entitlement(self.record,NOW,True,market_updated=NOW-dt.timedelta(days=2)),"stale_market_information")
    def test_wallet_aggregation(self):
        holdings=[{"mint":MINT,"amount_raw":"7"},{"mint":MINT,"amount_raw":"11"},{"mint":"other","amount_raw":"100"}]
        self.assertEqual(aggregate_exposure(holdings,[self.record]),{"synthetic":18})

if __name__ == "__main__": unittest.main()
