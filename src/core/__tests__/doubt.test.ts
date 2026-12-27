import { check, checkWithJourney, decide, explain, extract, LANGS, verdictTitle, type Verdict } from '..';

const of = (v: Verdict) => [v.kind, v.doubt];

it('names warning signs that fall short of a scam', () => {
  expect(of(check('Join our free stock tips group on Telegram'))).toEqual(['cant_tell', 'warnings']);
  // Warnings win over the ordinary UPI ID in the same message.
  expect(of(check('Urgent, pay 500 to rahul@ybl immediately'))).toEqual(['cant_tell', 'warnings']);
});

it('names an ordinary UPI ID with no warning signs', () => {
  expect(of(check('upi://pay?pa=rahul.k1987@okicici&pn=Rahul&am=250'))).toEqual(['cant_tell', 'ordinary_id']);
});

it('says so when it found nothing, without calling it safe', () => {
  const v = check('Can we meet at 6 tomorrow?');
  expect(of(v)).toEqual(['cant_tell', 'nothing']);
  expect(explain(v, 'en').title).toBe("Can't tell");
});

it('an @valid ID next to a link keeps its own reason, not "ordinary" or "nothing found"', () => {
  const v = check('Pay abc.brk@validhdfc and see https://example.com/x');
  expect(v.reasons.map((r) => r.key)).toContain('valid_format_only');
  expect(of(v)).toEqual(['cant_tell', undefined]);
  expect(explain(v, 'en').title).toBe('Not verified');
});

it('an earlier pitch moves an ordinary payment to warning signs', () => {
  const now = Date.UTC(2026, 11, 28);
  const past = [{ at: now - 3600_000, kind: 'cant_tell' as const, payees: [], reasons: ['tips_group' as const] }];
  const v = checkWithJourney('upi://pay?pa=rahul.k1987@okicici&pn=Rahul&am=250', past, now);
  expect(of(v)).toEqual(['cant_tell', 'warnings']);
});

it('red and green verdicts have no doubt and no extra step', () => {
  for (const m of ['Guaranteed 5% daily returns, invest now', 'abc.brk@validhdfc']) {
    const v = decide(extract(m));
    expect(v.kind).not.toBe('cant_tell');
    expect([v.doubt, explain(v, 'en').next]).toEqual([undefined, undefined]);
  }
});

it('every doubt has a title and next step in every language; old History entries keep the old title', () => {
  for (const lang of LANGS) {
    for (const m of ['Join our free stock tips group on Telegram', 'rahul@ybl', 'hello']) {
      expect(explain(check(m), lang).next).toBeTruthy();
    }
  }
  expect(verdictTitle({ kind: 'cant_tell' }, 'en')).toBe('Not verified');
});
