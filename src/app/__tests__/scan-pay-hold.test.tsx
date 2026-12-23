import { renderRouter } from 'expo-router/testing-library';

import { stash } from '@/state/pending';

// The test renderer marks pushed native-stack screens aria-hidden, so queries include hidden nodes.
const ALL = { includeHiddenElements: true } as const;

// One render per file: the router keeps global state between renders in one file.
it('a scam QR payment needs a long press to continue', async () => {
  const qr = 'upi://pay?pa=goldcrest.capital@ybl&pn=Goldcrest%20Capital%20Securities&am=50000&cu=INR';
  const screen = await renderRouter('./src/app', { initialUrl: `/verdict?id=${stash({ input: qr, source: 'qr' })}` });
  expect(await screen.findByText('Hold for 3 s to pay anyway', ALL)).toBeOnTheScreen();
  expect(screen.queryByText('Open UPI app', ALL)).toBeNull();
});
