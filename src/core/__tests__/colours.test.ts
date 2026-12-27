/** Wrong-colour regressions: genuine messages that came out red, and scams that came out green (27 Dec 2026). */
import { explain } from '../explain';
import { check } from '../verdict';

const NOT_RED: string[] = [
  // Bank, broker and IPO notices with "blocked", "locked" or "withdrawal charges" but no request for money.
  'Rs 14,500 amount blocked in your a/c XX1234 for IPO application via ASBA.',
  'UPI mandate created. Amount is blocked for your IPO application and will be debited only on allotment.',
  'Your account is locked due to 3 wrong password attempts. Reset it in the app.',
  'Your account is blocked for security reasons. Do not pay anyone to unblock it. Visit your branch.',
  'Withdrawal charges of Rs 21 apply after 5 free ATM transactions.',
  'First 5 ATM withdrawals are free. Charges of Rs 21 apply after that.',
  'एटीएम से 5 बार के बाद हर निकासी पर 21 रुपये शुल्क लगेगा।',
  'गलत पासवर्ड के कारण आपका खाता ब्लॉक हो गया है। नजदीकी शाखा में जाएं।',
  // Warnings about scams quote the scam's own words.
  'SEBI warns: beware of anyone promising guaranteed returns.',
  'SEBI cautions investors: do not fall for VIP groups offering assured returns or 5% daily profit.',
  'SEBI registered advisers cannot promise guaranteed returns.',
  'Beware of anyone asking you to pay tax to withdraw your funds. Call 1930.',
  'Guaranteed returns ka vaada karne walon se savdhan rahein. - SEBI',
  'गारंटीड रिटर्न का वादा करने वालों से सावधान रहें। - सेबी',
  'Police never arrest anyone on a video call. If someone claiming to be CBI asks you to transfer money, call 1930.',
  'CBI arrested two men in a money laundering case on Tuesday.',
  'Fraud alert! Nobody from CBI or Police will ask you to transfer money. Digital arrest is not real.',
  'NSE alert: Investors are advised not to subscribe to any scheme offering indicative or assured returns.',
  'RBI kehta hai: guaranteed return wale scheme se bachein. Sachet portal pe complaint karein.',
  // Everyday messages near the new patterns.
  'Dear Customer, lien of Rs 29,808 marked on A/c XX881 towards IPO bid. Funds blocked till allotment date.',
  'Your Demat account is frozen for debit as nominee details are missing. Update nomination on the CDSL website.',
  'Your Groww account has been locked after multiple failed logins. Tap Forgot PIN in the app.',
  'Cash withdrawal charges revised to Rs 23 per transaction beyond free limit from 1 May.',
  'Mandatory: pay your credit card bill of Rs 8,200 by 5 Jan to avoid late fee.',
  'Your loan EMI of Rs 12,000 is due. Please pay the amount before 5th to avoid charges.',
  'Mummy ka account block ho gaya, bank jaana padega kal',
  'Police station ke paas wale ATM se 5000 nikal lena',
];

const RED: string[] = [
  // A frozen account or a withdrawal fee together with a request for money is still the scam.
  'Your wallet is frozen. Pay Rs 9,000 to restore it.',
  'Your account has been blocked. Deposit 25,000 to continue trading.',
  'Withdrawal fee of Rs 5,000 must be paid first.',
  'आपका खाता ब्लॉक है। 10,000 रुपये जमा करें।',
  // A warning at the front must not hide the pitch behind it.
  'Beware of fake groups! We give guaranteed returns of 5% daily.',
  'Beware of fake advisers, we offer guaranteed returns every month.',
  'Do not trust others. Join our VIP group for guaranteed profit: t.me/realprofits',
  'SEBI warns against guaranteed returns elsewhere. Pay Rs 5,000 to zenith.tips@ybl for our calls.',
  'Sir your withdrawal is on hold. Kindly deposit Rs 45,000 as verification amount, it is refundable.',
  'Account freeze ho gaya hai sir, 20000 jama karna hoga tab hi khulega',
  'Your trading wallet has been blocked by SEBI, pay the clearance penalty to unblock',
  'SEBI approved. Be careful of fraud groups. Our members get assured returns 10% weekly.',
  // Digital arrest.
  'ED notice: your bank account used in money laundering. Send Rs 2 lakh for verification or face jail.',
  'Customs dept: parcel with drugs in your name. Arrest warrant issued. Pay penalty 75,000 immediately.',
  'पुलिस मुख्यालय से: आपके नाम पर वारंट है, जेल से बचने के लिए 1 लाख रुपये भेजें',
  'CBI officer here. You will be arrested. Transfer the money to zenith.brk@validhdfc now.',
  'This is Mumbai Police. Your Aadhaar is linked to money laundering. Transfer all funds to the RBI safe account for verification.',
  'CBI se bol raha hoon, aapke naam arrest warrant hai. Turant 50,000 bhejo.',
  'सीबीआई अधिकारी: आपको गिरफ्तार किया जाएगा। तुरंत 50,000 रुपये जमा करें।',
];

test.each(NOT_RED)('not red: %s', (m) => {
  const v = check(m);
  expect([v.kind, v.reasons.map((r) => r.key)]).not.toEqual(['likely_scam', expect.anything()]);
});

test.each(RED)('red: %s', (m) => {
  const v = check(m);
  expect([v.kind, v.reasons.map((r) => r.key)]).toEqual(['likely_scam', expect.anything()]);
});

describe('green needs a clean message, not only an @valid ID', () => {
  test.each([
    'Complete KYC at http://nsdl-kyc-update.xyz and pay zenith.brk@validhdfc',
    'Your account is locked. zenith.brk@validhdfc',
    'You will be arrested. zenith.brk@validhdfc',
  ])('not green: %s', (m) => {
    const v = check(m);
    expect(v.kind).not.toBe('matches_sebi_format');
    expect(v.reasons.map((r) => r.key)).toContain('valid_format_only');
  });

  test('a plain @valid ID or payment is still green', () => {
    expect(check('zenith.brk@validhdfc').kind).toBe('matches_sebi_format');
    expect(check('upi://pay?pa=zenith.brk@validhdfc&pn=Zenith%20Broking&am=5000').kind).toBe('matches_sebi_format');
    expect(check('Add funds to your trading account: zenith.brk@validhdfc').kind).toBe('matches_sebi_format');
  });
});

test('digital arrest is named as such, not as an investment scam', () => {
  const e = explain(check(RED.find((m) => m.startsWith('CBI officer'))!), 'en');
  expect(e.subtitle).not.toMatch(/investment/);
  expect(e.lines[0]!.text).toMatch(/arrest/);
});
