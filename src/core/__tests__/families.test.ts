/** Scam families added on 28 Dec 2026: fake KYC, borrowed broker names, paid tasks, and offline link checks. */
import { explain } from '../explain';
import type { ReasonKey } from '../rules/rules';
import { borrowedBrand, hasRiskyEnding, isKnownHost } from '../signals/links';
import { check } from '../verdict';

const keys = (m: string) => check(m).reasons.map((r) => r.key);

const RED: [string, ReasonKey][] = [
  ['Your demat account will be frozen today due to incomplete KYC. Update now: http://nsdl-kyc-update.xyz', 'kyc_threat'],
  ['आपका शेयर खाता ब्लॉक हो जाएगा, तुरंत इस लिंक पर KYC करें', 'kyc_threat'],
  ['Aapka demat account aaj band ho jayega, KYC pending hai. Turant is number pe call karo 90000 12345', 'kyc_threat'],
  ['Hello, I am Priya from Zerodha research team. We have added you to our VIP group, 5 free stock calls daily. Reply YES to join.', 'broker_impersonation'],
  ['Groww ki taraf se: intraday tips ke liye hamara Telegram group join karo t.me/growwvip', 'broker_impersonation'],
  ['Work from home! Like YouTube videos and earn Rs 5000 daily. Pay 2000 to unlock prepaid task.', 'task_scam'],
  ['Ghar baithe data entry job, salary 25000. Registration fee 999 jama karo.', 'task_scam'],
];
test.each(RED)('red for the right reason: %s', (m, key) => {
  expect([check(m).kind, keys(m)]).toEqual(['likely_scam', expect.arrayContaining([key])]);
  expect(keys(m)).not.toContain('fee_before_withdrawal');
});

test.each([
  'Your KYC is due for update. Visit your nearest branch or https://www.hdfc.bank.in to avoid your account being blocked.',
  'Dear investor, your folio is on hold as KYC is not validated. Complete it at https://www.camsonline.com',
  'आपका खाता ब्लॉक है। शाखा में केवाईसी दस्तावेज जमा करें।',
  'Zerodha: Your order to BUY 10 INFY at 1500 is executed. View contract note in Console.',
  'Zerodha pe account khol le, brokerage kam hai. Kisi tips group ke chakkar mein mat padna.',
  'Part time job at our cafe, salary Rs 12,000 per month. No registration fee. Walk in on Monday.',
  'Bhai mera naya YouTube channel hai, video like aur subscribe kar dena',
  'Please review your hotel stay on Google. Thank you for visiting!',
])('not red: %s', (m) => {
  expect([check(m).kind, keys(m)]).not.toEqual(['likely_scam', expect.anything()]);
});

describe('links', () => {
  test.each([
    ['nsdl-kyc-update.xyz', 'NSDL'],
    ['www.sharekhan-pro.top', 'Sharekhan'],
    ['zer0dha-login.com', 'Zerodha'],
    ['hdfcbank.com.verify-now.in', 'HDFC'],
    ['sebi-refund.org', 'SEBI'],
  ])('%s borrows the name %s', (host, brand) => expect(borrowedBrand(host)).toBe(brand));

  test.each(['kite.zerodha.com', 'www.sebi.gov.in', 'www.hdfc.bank.in', 'icicidirect.com'])('%s is known', (h) => {
    expect(isKnownHost(h)).toBe(true);
    expect(borrowedBrand(h)).toBeNull();
  });

  test.each(['example.com', 'sbistro.in', 'nseries.com', 'my-shop.in'])('%s borrows nothing', (h) =>
    expect(borrowedBrand(h)).toBeNull(),
  );

  test('a borrowed name is a strong warning but not red on its own, and no link is ever called safe', () => {
    const v = check('https://sharekhan-pro.in/login');
    expect([v.kind, v.reasons.map((r) => r.key)]).toEqual(['cant_tell', ['brand_link']]);
    expect(check('https://zerodha.com').kind).toBe('cant_tell');
    expect(hasRiskyEnding('sharekhan-pro.top')).toBe(true);
  });
});

test.each([
  [RED[0]![0], /fake notice/],
  [RED[5]![0], /job or task scam/],
])('the subtitle names the kind of scam', (m, re) => {
  for (const lang of ['en', 'hinglish', 'hi'] as const) expect(explain(check(m), lang).subtitle).not.toBe('');
  expect(explain(check(m), 'en').subtitle).toMatch(re);
});
