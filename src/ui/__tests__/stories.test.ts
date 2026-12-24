import { check } from '@/core';
import { STORIES, storyFor } from '@/ui/stories';

describe('storyFor', () => {
  it.each([
    ['Pay ₹9,500 recovery fee and we will recover your lost money from the scam broker. Pay to agent.help@ybl', 'recovery'],
    ['upi://pay?pa=sebi.refund@validhdfcc&pn=SEBI%20Refund&am=4500', 'fake_id'],
    ['Guaranteed 5% daily returns! Pay to growthx.desk@ybl', 'fake_profits'],
  ])('%s -> %s', (msg, kind) => {
    expect(storyFor(check(msg).reasons)).toBe(kind);
  });

  it('returns nothing for a plain payment', () => {
    expect(storyFor(check('upi://pay?pa=ankit.sharma@okaxis&am=500').reasons)).toBeUndefined();
  });

  it('every card has copy in all three languages', () => {
    for (const cards of Object.values(STORIES))
      for (const c of cards)
        for (const l of ['en', 'hinglish', 'hi'] as const) {
          expect(c.title[l].length).toBeGreaterThan(0);
          expect(c.body[l].length).toBeGreaterThan(0);
        }
  });
});
