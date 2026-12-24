import { fireEvent, renderRouter } from 'expo-router/testing-library';

import { stash } from '@/state/pending';

const ALL = { includeHiddenElements: true } as const;

// One render per file: the router keeps global state between renders in one file.
it('pause: continue unlocks only for "doing it myself"; "someone is guiding me" offers 1930 instead', async () => {
  const qr = 'upi://pay?pa=goldcrest.capital@ybl&pn=Goldcrest%20Capital%20Securities&am=50000&cu=INR';
  const screen = await renderRouter('./src/app', { initialUrl: `/pause?id=${stash({ input: qr, source: 'qr' })}` });

  expect(await screen.findByText('Is someone telling you what to tap right now?', ALL)).toBeOnTheScreen();
  const cont = screen.getByTestId('pause-continue', ALL);
  expect(cont).toBeDisabled();

  await fireEvent.press(screen.getByTestId('pause-no', ALL));
  expect(screen.getByTestId('pause-continue', ALL)).toBeEnabled();

  await fireEvent.press(screen.getByTestId('pause-yes', ALL));
  expect(screen.getByText('Stop here', ALL)).toBeOnTheScreen();
  expect(screen.getByText('Call 1930', ALL)).toBeOnTheScreen();
  expect(screen.queryByTestId('pause-continue', ALL)).toBeNull();
});
