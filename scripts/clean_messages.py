#!/usr/bin/env python3
"""Replace personal details in real messages before they are used to train or test the model.

  python3 scripts/clean_messages.py ~/kasauti-messages/genuine.txt --names ~/kasauti-messages/names.txt

- Input: a text file with a line containing only --- between messages.
- Output: <input>.clean.txt next to it. The original is not changed.
- names.txt (optional): one name per line, any script. List yourself, family and friends.

It cannot recognise every name or address, so it lists words to look at. Read the whole output yourself.
Real messages must never enter this public repo, so files inside it are refused.
"""
import argparse
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
NAME = "Name"

# Words that follow "Dear" or "Mr" without being a name, and capitalised words not worth listing.
NOT_NAMES = set(
    """customer customers sir madam maam user member investor investors client friend friends all team valued
    account holder shareholder applicant candidate student parent sirs ji bhai beta dear hi hello name""".split()
)
COMMON = NOT_NAMES | set(
    """the this that these those your you our we they and but for from with will not don't do has have please
    pay click call sms bank card credit debit upi otp kyc pan sebi rbi nse bse ipo sip emi atm neft imps rtgs
    a an i in is it if on or to no of as at by be my me he she so what when where why how yes ok now
    rs inr india indian urgent alert limited ltd pvt google whatsapp telegram join free available balance
    jan feb mar apr may jun jul aug sep oct nov dec monday tuesday wednesday thursday friday saturday sunday""".split()
)

URL = re.compile(r"\b(?:https?://|www\.)[^\s<>\"']+|\b(?:[a-z0-9-]+\.)+[a-z]{2,}/[^\s<>\"']*", re.I)
UPI_LINK = re.compile(r"\bupi://[^\s<>\"']+", re.I)
EMAIL = re.compile(r"\b[\w.+-]+@([\w-]+(?:\.[\w-]+)+)")
UPI_ID = re.compile(r"\b[\w.-]{2,}@([a-z][a-z0-9]*)\b", re.I)
PAN = re.compile(r"\b[A-Z]{5}\d{4}[A-Z]\b", re.I)
IFSC = re.compile(r"\b([A-Z]{4}0)[A-Z0-9]{6}\b", re.I)
GREETED = re.compile(
    r"\b((?:dear|hi|hello|hey|mr|mrs|ms|shri|smt|dr)\b\.?[ \t]+)([^\W\d_]+(?:[ \t]+[A-Z][\w]*)*)", re.I
)
AMOUNT = r"(?:₹|\brs\.?|\binr)\s*"
NUMBER = re.compile(rf"({AMOUNT})?(\d[\d,]*)(\.\d+)?", re.I)
# Phone, card and Aadhaar numbers written in groups: at least 10 digits in all.
GROUPED = re.compile(r"(?<![\d,.])\+?\d(?:[ -]?\d){9,}(?![\d,])")
KEEP = {"1930", "112", "100"}


def nines(s: str) -> str:
    return re.sub(r"\d", "9", s)


def round_down(s: str) -> str:
    """48,213 -> 40,000. The size of an amount is a scam signal; the exact figure is personal."""
    seen = False
    out = []
    for ch in s:
        if ch.isdigit():
            out.append("0" if seen else ch)
            seen = True
        else:
            out.append(ch)
    return "".join(out)


def number(m: re.Match) -> str:
    money, digits, decimals = m.group(1), m.group(2), m.group(3) or ""
    n = sum(c.isdigit() for c in digits)
    if not money and (n <= 3 or digits in KEEP or re.fullmatch(r"(19|20)\d\d", digits)):
        return m.group(0)
    if money or n <= 7:
        return (money or "") + round_down(digits) + re.sub(r"\d", "0", decimals)
    return nines(m.group(0))


def link(m: re.Match) -> str:
    """Keep the site, which is a signal. Drop the path, which can identify a person."""
    url = m.group(0)
    head = re.match(r"((?:https?://)?)([^/?#]+)", url, re.I)
    host = head.group(2).rsplit("@", 1)[-1].rstrip(".,;:)")
    path = url[head.end():].split("?")[0].split("#")[0].rstrip(".,;:)")
    tail = "/file.apk" if path.lower().endswith(".apk") else "/x" if path.strip("/") else ""
    return head.group(1) + host + tail


def upi_link(m: re.Match) -> str:
    url = re.sub(r"([?&](?:pn|tn|tr|tid|url|mn|mid)=)[^&]*", r"\1x", m.group(0), flags=re.I)
    url = re.sub(r"([?&]pa=)[^&]*?(@|%40)", r"\1payee\2", url, flags=re.I)
    return re.sub(r"([?&](?:am|mam)=)([\d.]+)", lambda a: a.group(1) + round_down(a.group(2)), url, flags=re.I)


def greeted(m: re.Match) -> str:
    words = m.group(2).split()
    return m.group(0) if words[0].lower() in COMMON else m.group(1) + NAME


def clean(text: str, names: list[str] = ()) -> str:
    held: list[str] = []

    def hold(fn):
        # Finished pieces are set aside, so a later step cannot change them again.
        def run(m):
            held.append(fn(m))
            return f"\ue000{chr(0xE100 + len(held) - 1)}\ue001"
        return run

    for name in sorted((n.strip() for n in names if n.strip()), key=len, reverse=True):
        # Longer matches first; \w misses Devanagari vowel signs, so spell the boundary out.
        edge = r"[\w\u0900-\u097f]"
        text = re.sub(rf"(?<!{edge}){re.escape(name)}(?!{edge})", NAME, text, flags=re.I)
    text = UPI_LINK.sub(hold(upi_link), text)
    text = URL.sub(hold(link), text)
    text = EMAIL.sub(hold(lambda m: f"person@{m.group(1)}"), text)
    text = UPI_ID.sub(hold(lambda m: f"payee@{m.group(1)}"), text)
    text = PAN.sub(hold(lambda m: "AAAAA9999A"), text)
    text = IFSC.sub(hold(lambda m: m.group(1) + "999999"), text)
    text = GREETED.sub(greeted, text)
    text = GROUPED.sub(hold(lambda m: nines(m.group(0))), text)
    text = NUMBER.sub(number, text)
    return re.sub("\ue000(.)\ue001", lambda m: held[ord(m.group(1)) - 0xE100], text)


def to_check(text: str) -> list[str]:
    """Capitalised words that may be names or places."""
    words = re.findall(r"\b[A-Z][a-z]{2,}\b", text)
    return sorted({w for w in words if w.lower() not in COMMON})


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("input", type=Path)
    ap.add_argument("--names", type=Path)
    args = ap.parse_args()

    src = args.input.expanduser().resolve()
    names_file = args.names.expanduser().resolve() if args.names else None
    for p in (src, names_file):
        if p and p.is_relative_to(REPO):
            print(f"Refused: {p} is inside the public repo. Move it somewhere else first.", file=sys.stderr)
            return 1
    names = names_file.read_text(encoding="utf-8").splitlines() if names_file else []
    raw = src.read_text(encoding="utf-8")
    messages = [m.strip() for m in re.split(r"(?m)^---[ \t]*$", raw) if m.strip()]
    done = [clean(m, names) for m in messages]
    out = src.with_name(src.stem + ".clean.txt")
    out.write_text("\n---\n".join(done) + "\n", encoding="utf-8")

    print(f"{len(done)} messages written to {out}")
    words = to_check("\n".join(done))
    if words:
        print("Could be names or places. Add the personal ones to your names file and run it again:")
        print("  " + ", ".join(words))
    print("Now read the whole file yourself: this script can miss names, addresses and lowercase words.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
