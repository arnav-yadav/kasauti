import { ASK_REASONS, askFamilyText, check, LANGS } from '..';
import { PROBE4 } from '../__fixtures__/probe4';

it('asks for a call on red, with one reason and 1930', () => {
  expect(askFamilyText(check('Invest now, guaranteed returns every month, no loss'), 'en')).toBe(
    [
      'I got a message that may be a scam.',
      "Kasauti, a scam-checking app, says: Don't pay yet.",
      'Why: It promises fixed or guaranteed returns.',
      'Please call me before I pay or reply.',
      'If money has already gone, call 1930 now.',
    ].join('\n'),
  );
});

it('stays unsure on warning signs, and calls a UPI link a payment request', () => {
  const text = askFamilyText(check('upi://pay?pa=rahul@ybl&pn=Rahul&am=250&tn=urgent'), 'en');
  expect(text).toMatch(/^I got a payment request and I'm not sure/);
  expect(text).toContain("can't say if it's a scam");
  expect(text).not.toMatch(/rahul|250|1930/i);
});

it('gives no text for results that could be read as safe', () => {
  for (const m of ['abc.brk@validhdfc', 'rahul@ybl', 'Can we meet at 6?', 'Pay abc.brk@validhdfc, see https://example.com/x']) {
    expect([m, askFamilyText(check(m), 'en')]).toEqual([m, undefined]);
  }
});

it('never carries a UPI ID, link or number, whatever was checked', () => {
  let n = 0;
  for (const c of PROBE4) {
    for (const lang of LANGS) {
      const text = askFamilyText(check(c.input), lang);
      if (!text) continue;
      n++;
      expect(text.replace('"@valid"', '').replace('1930', '')).not.toMatch(/[@{}\d]|https?:|www\./);
    }
  }
  expect(n).toBeGreaterThan(30);
  for (const l of Object.values(ASK_REASONS)) for (const lang of LANGS) expect(l[lang]).not.toMatch(/[{}\d]/);
});
