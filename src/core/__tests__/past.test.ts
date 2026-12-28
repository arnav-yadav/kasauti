import { check, explain, explainPast, LANGS, REASON_COPY, type ReasonKey, type Verdict } from '..';

const past = (v: Verdict) => ({
  kind: v.kind,
  doubt: v.doubt,
  payees: v.payees.map((p) => p.upi.id),
  reasons: v.reasons.map((r) => r.key),
  severities: v.reasons.map((r) => r.severity),
});

it('every reason reads as a full sentence without the details History leaves out', () => {
  for (const key of Object.keys(REASON_COPY) as ReasonKey[]) {
    for (const lang of LANGS) {
      for (const payees of [[], ['a@ybl'], ['a@ybl', 'b@ybl']]) {
        const text = explainPast({ kind: 'cant_tell', payees, reasons: [key] }, lang).lines[0]!.text;
        expect([key, lang, text]).toEqual([key, lang, expect.not.stringMatching(/[{}]|""|\(\s*\)|\s[.,;।]|\s{2}/)]);
      }
    }
  }
});

it('keeps the result, the next step and how serious each reason was', () => {
  const v = check('Join our VIP group, guaranteed 5% daily returns. Pay to rahul@ybl');
  const now = explain(v, 'en');
  const then = explainPast(past(v), 'en');
  expect([then.title, then.subtitle, then.next]).toEqual([now.title, now.subtitle, now.next]);
  expect(then.lines.map((l) => l.severity)).toEqual(now.lines.map((l) => l.severity));
  expect(JSON.stringify(then)).not.toMatch(/5% daily|VIP group/);
});

it('names the UPI ID when there was one, and says "at least one" when there were several', () => {
  const one = explainPast(past(check('upi://pay?pa=rahul@ybl&am=250')), 'en');
  expect(one.lines[0]!.text).toMatch(/^rahul@ybl is an ordinary UPI ID/);
  const two = explainPast(past(check('rahul@ybl or meena@oksbi')), 'en');
  expect(two.lines).toHaveLength(1);
  expect(two.lines[0]!.text).toMatch(/^At least one of these UPI IDs is an ordinary/);
});

it('still opens checks saved before severities were kept', () => {
  const old = explainPast({ kind: 'likely_scam', payees: [], reasons: ['guaranteed_returns'] }, 'en');
  expect([old.title, old.lines.length]).toEqual(["Don't pay yet", 1]);
});
