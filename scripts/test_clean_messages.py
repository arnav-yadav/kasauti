"""python3 scripts/test_clean_messages.py  (every detail below is invented)"""
import subprocess
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from clean_messages import clean  # noqa: E402


class Clean(unittest.TestCase):
    def check(self, before, after, names=()):
        self.assertEqual(clean(before, names), after)

    def test_numbers(self):
        self.check("Call +91 98765 43210 or 9876543210", "Call +99 99999 99999 or 9999999999")
        self.check("Card 4321 8765 2109 6543", "Card 9999 9999 9999 9999")
        self.check("A/c XX4821 OTP 482913", "A/c XX4000 OTP 400000")
        self.check("Call 1930 by 12-03-2026", "Call 1930 by 12-03-2026")

    def test_amounts_and_rates_keep_their_size(self):
        self.check("Rs.48,213.50 at 5% daily, ₹500", "Rs.40,000.00 at 5% daily, ₹500")

    def test_ids(self):
        self.check("Pay ravi.k99@okaxis or a.b@gmail.com", "Pay payee@okaxis or person@gmail.com")
        self.check("abc.brk@validhdfc", "payee@validhdfc")
        self.check("PAN ABCPE1234F IFSC HDFC0001234", "PAN AAAAA9999A IFSC HDFC0999999")

    def test_links_keep_the_site_only(self):
        self.check("https://hdfcbk.xyz/u/98765?name=ravi now", "https://hdfcbk.xyz/x now")
        self.check("wa.me/919876543210", "wa.me/x")
        self.check("http://a.top/get/Pay.apk", "http://a.top/file.apk")
        self.check("upi://pay?pa=ravi@ybl&pn=Ravi%20K&am=2510", "upi://pay?pa=payee@ybl&pn=x&am=2000")

    def test_names(self):
        self.check("Dear RAVI KUMAR, paid", "Dear Name, paid")
        self.check("Dear Customer, paid", "Dear Customer, paid")
        self.check("sent to ravi and सीता को, Raviraj", "sent to Name and Name को, Raviraj", ["Ravi", "सीता"])

    def test_refuses_files_in_the_repo(self):
        script = Path(__file__).with_name("clean_messages.py")
        run = subprocess.run([sys.executable, script, script], capture_output=True, text=True)
        self.assertEqual(run.returncode, 1)
        self.assertFalse(script.with_name("clean_messages.clean.txt").exists())


if __name__ == "__main__":
    unittest.main()
