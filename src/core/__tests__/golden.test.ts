import { GOLDEN } from '../__fixtures__/golden';
import { PROBE } from '../__fixtures__/probe1';
import { PROBE2 } from '../__fixtures__/probe2';
import { PROBE3 } from '../__fixtures__/probe3';
import { check } from '../verdict';

describe('golden set', () => {
  it.each(GOLDEN.map((c) => [c.id, c] as const))('%s', (_id, c) => {
    const v = check(c.input);
    const why = `${v.kind} score=${v.score} reasons=${v.reasons.map((r) => r.key).join(',')}`;
    if (c.expect === 'not_scam') expect([v.kind, why]).not.toEqual(['likely_scam', why]);
    else expect([v.kind, why]).toEqual([c.expect, why]);
  });

  it('meets the M1 bar: >= 90% of scams flagged, no legit message flagged', () => {
    const scams = GOLDEN.filter((c) => c.label === 'scam');
    const legit = GOLDEN.filter((c) => c.label !== 'scam');
    const caught = scams.filter((c) => check(c.input).kind === 'likely_scam').length;
    const falseAlarms = legit.filter((c) => check(c.input).kind === 'likely_scam').map((c) => c.id);
    expect(caught / scams.length).toBeGreaterThanOrEqual(0.9);
    expect(falseAlarms).toEqual([]);
  });
});

describe.each([
  ['probe 1', PROBE],
  ['probe 2', PROBE2],
  ['probe 3', PROBE3],
])('%s (regression)', (_name, PROBE) => {
  it('keeps >= 90% of scams flagged and no legit or unsure message flagged', () => {
    const scams = PROBE.filter((c) => c.label === 'scam');
    const caught = scams.filter((c) => check(c.input).kind === 'likely_scam').length;
    const falseAlarms = PROBE.filter((c) => c.label !== 'scam' && check(c.input).kind === 'likely_scam').map((c) => c.id);
    expect(caught / scams.length).toBeGreaterThanOrEqual(0.9);
    expect(falseAlarms).toEqual([]);
  });
});
