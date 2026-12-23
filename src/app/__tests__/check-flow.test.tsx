import { fireEvent, renderRouter, waitFor } from 'expo-router/testing-library';

import { loadHistory } from '@/state/history';

// The test renderer marks pushed native-stack screens aria-hidden, so queries include hidden nodes.
const ALL = { includeHiddenElements: true } as const;
const SCAM = 'Join our VIP stock tips group. Guaranteed returns of 5% daily. Pay to tips.guru@ybl';

// One render per file: the router keeps global state between renders in one file.
it('Check sends the message to the Verdict screen, which flags it and saves only the UPI ID', async () => {
  const screen = await renderRouter('./src/app', { initialUrl: '/' });
  await fireEvent.changeText(await screen.findByTestId('check-input'), SCAM);
  await fireEvent.press(screen.getByTestId('check-button'));
  expect(await screen.findByText("Don't pay yet", ALL)).toBeOnTheScreen();
  await waitFor(async () => {
    const [item] = await loadHistory();
    expect(item?.kind).toBe('likely_scam');
    expect(item?.payees).toEqual(['tips.guru@ybl']);
    expect(JSON.stringify(item)).not.toContain('Guaranteed');
  });
});
