import { renderRouter, waitFor } from 'expo-router/testing-library';

import { check } from '@/core';
import { addHistory, loadHistory, toItem } from '@/state/history';
import { stash } from '@/state/pending';

const ALL = { includeHiddenElements: true } as const;
const HOUR = 60 * 60 * 1000;

it('earlier investment pitches in History turn an ordinary-looking payment into "Likely scam"', async () => {
  const now = Date.now();
  await addHistory(toItem(check('Join our free stock tips group on Telegram. Members earning daily.'), 'share', now - 48 * HOUR));
  await addHistory(toItem(check('VIP members got guaranteed 40% returns this month. No loss.'), 'share', now - 20 * HOUR));

  const qr = 'upi://pay?pa=rahul.k1987@okicici&pn=Rahul&am=25000';
  const screen = await renderRouter('./src/app', { initialUrl: `/verdict?id=${stash({ input: qr, source: 'qr' })}` });

  expect(await screen.findByText("Don't pay yet", ALL)).toBeOnTheScreen();
  expect(screen.getByText(/In the last two weeks you checked an investment pitch/, ALL)).toBeOnTheScreen();
  await waitFor(async () => {
    const items = await loadHistory();
    expect(items).toHaveLength(3);
    expect(items[0]?.reasons).toContain('journey_pitch');
  });
});
