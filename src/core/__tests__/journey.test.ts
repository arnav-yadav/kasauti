import { check, checkWithJourney, JOURNEY_WINDOW_MS, type PastCheck } from '..';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 26, 12);

/** What History would have stored for an earlier check. */
function past(input: string, daysAgo: number): PastCheck {
  const v = check(input);
  return { at: NOW - daysAgo * DAY, reasons: v.reasons.map((r) => r.key), payees: v.payees.map((p) => p.upi.id) };
}

const TIPS = 'Join our free stock tips group on Telegram. 1,000+ members already earning daily.';
const RETURNS = 'Our VIP members got guaranteed 40% returns this month. No loss, sure profit.';
const PAY_FRIEND_QR = 'upi://pay?pa=rahul.k1987@okicici&pn=Rahul&am=25000';
const VALID_QR = 'upi://pay?pa=zenith.brk@validhdfc&pn=Zenith%20Securities&am=25000';

describe('journey', () => {
  it('on its own, a payment to an ordinary UPI ID is "Can\'t tell"', () => {
    expect(checkWithJourney(PAY_FRIEND_QR, [], NOW).kind).toBe('cant_tell');
  });

  it('a 3-step scripted sequence (tips group, then big returns, then a payment) ends in "Likely scam"', () => {
    const steps = [past(TIPS, 3), past(RETURNS, 1)];
    const before = checkWithJourney(PAY_FRIEND_QR, [], NOW);
    const after = checkWithJourney(PAY_FRIEND_QR, steps, NOW);
    expect(after.score).toBeGreaterThan(before.score);
    expect(after.kind).toBe('likely_scam');
    expect(after.reasons.map((r) => r.key)).toContain('journey_pitch');
  });

  it('one earlier pitch raises the risk and shows a warning, but does not flip the verdict', () => {
    const v = checkWithJourney(PAY_FRIEND_QR, [past(TIPS, 2)], NOW);
    expect(v.reasons.find((r) => r.key === 'journey_pitch')?.weight).toBe(2);
    expect(v.kind).toBe('cant_tell');
  });

  it('paying the same UPI ID that was in an earlier scam message is "Likely scam"', () => {
    const earlier = past('Guaranteed 5% daily returns. Pay ₹10,000 to growth.desk@ybl to join.', 5);
    const v = checkWithJourney('upi://pay?pa=growth.desk@ybl&am=50000', [earlier], NOW);
    expect(v.kind).toBe('likely_scam');
    expect(v.reasons[0]).toMatchObject({ key: 'journey_same_payee', slots: { payee: 'growth.desk@ybl' } });
  });

  it('ignores checks older than two weeks', () => {
    const old = [past(TIPS, 20), past(RETURNS, 15)];
    expect(old.every((p) => NOW - p.at > JOURNEY_WINDOW_MS)).toBe(true);
    expect(checkWithJourney(PAY_FRIEND_QR, old, NOW).reasons.map((r) => r.key)).not.toContain('journey_pitch');
  });

  it('ignores earlier checks that showed no pitch', () => {
    const plain = past('upi://pay?pa=ankit.sharma@okaxis&am=500', 1);
    expect(checkWithJourney(PAY_FRIEND_QR, [plain], NOW).kind).toBe('cant_tell');
  });

  it('never penalises a well-formed @valid payee', () => {
    const v = checkWithJourney(VALID_QR, [past(TIPS, 1), past(RETURNS, 1)], NOW);
    expect(v.kind).toBe('matches_sebi_format');
  });

  it('does not double-count when the current message is itself the pitch', () => {
    const v = checkWithJourney(`${RETURNS} Pay to rahul.k1987@okicici`, [past(TIPS, 1)], NOW);
    expect(v.reasons.map((r) => r.key)).not.toContain('journey_pitch');
  });
});
