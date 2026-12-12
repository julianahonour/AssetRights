import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from check_sources_ci import normalized_hash


class SourceCheckTests(unittest.TestCase):
    def test_prestocks_fingerprint_ignores_unrelated_page_markup(self):
        visible = b'<a href="https://solscan.io/token/PreweJYECqtQwBtpxHL171nL2K6umo692gTm7Q3rpgF">Mint</a><p>PreStocks provide only economic exposure; confer no ownership.</p>'
        first = b'<script nonce="one"></script>' + visible
        second = b'<script nonce="two"></script>' + visible
        self.assertEqual(normalized_hash(first, "prestocks-openai"), normalized_hash(second, "prestocks-openai"))

    def test_prestocks_fingerprint_detects_material_changes(self):
        page = b'<a href="https://solscan.io/token/PreweJYECqtQwBtpxHL171nL2K6umo692gTm7Q3rpgF">Mint</a><p>PreStocks provide only economic exposure; confer no ownership.</p>'
        changed = page.replace(b"confer no ownership", b"confer ownership")
        self.assertNotEqual(normalized_hash(page, "prestocks-openai"), normalized_hash(changed, "prestocks-openai"))
        with self.assertRaises(RuntimeError):
            normalized_hash(page.replace(b"PreStocks provide only economic exposure", b"Terms changed"), "prestocks-openai")


if __name__ == "__main__":
    unittest.main()
