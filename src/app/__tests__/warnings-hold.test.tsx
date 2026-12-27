import { renderRouter, waitFor } from 'expo-router/testing-library';

import { check } from '@/core';
import { addHistory, loadHistory, toItem } from '@/state/history';
import { stash } from '@/state/pending';

const ALL = { includeHiddenElements: true } as const;

// One render per file: the router keeps global state between renders in one file.
it('an amber payment with warning signs needs the hold too, and says what to do', async () => {
  await addHistory(toItem(check('Join our free stock tips group on Telegram'), 'share', Date.now() - 3600_000));
  const qr = 'upi://pay?pa=rahul.k1987@okicici&pn=Rahul&am=250';
  const screen = await renderRouter('./src/app', { initialUrl: `/verdict?id=${stash({ input: qr, source: 'qr' })}` });

  expect(await screen.findByText('Warning signs', ALL)).toBeOnTheScreen();
  expect(screen.getByText(/Don't pay or reply yet/, ALL)).toBeOnTheScreen();
  expect(screen.getByText('Hold for 3 s to pay anyway', ALL)).toBeOnTheScreen();
  expect(screen.queryByText('Open UPI app', ALL)).toBeNull();
  await waitFor(async () => expect((await loadHistory())[0]?.doubt).toBe('warnings'));
});
