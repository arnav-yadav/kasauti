import { renderRouter } from 'expo-router/testing-library';

import { stash } from '@/state/pending';

const ALL = { includeHiddenElements: true } as const;

// One render per file: the router keeps global state between renders in one file.
it('an ordinary payment with no warning signs stays one tap', async () => {
  const qr = 'upi://pay?pa=rahul.k1987@okicici&pn=Rahul&am=250';
  const screen = await renderRouter('./src/app', { initialUrl: `/verdict?id=${stash({ input: qr, source: 'qr' })}` });
  expect(await screen.findByText('Unknown UPI ID', ALL)).toBeOnTheScreen();
  expect(screen.getByText(/check the name your UPI app shows/, ALL)).toBeOnTheScreen();
  expect(screen.getByText('Open UPI app', ALL)).toBeOnTheScreen();
  expect(screen.queryByTestId('ask-family', ALL)).toBeNull();
  expect(screen.queryByText('Hold for 3 s to pay anyway', ALL)).toBeNull();
});
