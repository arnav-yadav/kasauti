import { fireEvent, renderRouter } from 'expo-router/testing-library';

import { check } from '@/core';
import { addHistory, toItem } from '@/state/history';

const ALL = { includeHiddenElements: true } as const;

// One render per file: the router keeps global state between renders in one file.
it('a History row opens that check, without the message and without a way to pay', async () => {
  const item = toItem(check('upi://pay?pa=rahul.k1987@okicici&pn=Rahul&am=250&tn=urgent'), 'qr');
  await addHistory(item);
  const screen = await renderRouter('./src/app', { initialUrl: '/history' });
  await fireEvent.press(await screen.findByTestId(`history-${item.id}`, ALL));

  expect(await screen.findByText(/The message wasn't saved/, ALL)).toBeOnTheScreen();
  expect(screen.getByTestId('next-step', ALL)).toBeOnTheScreen();
  expect(screen.getByText(/It pushes you to act fast\. Scammers/, ALL)).toBeOnTheScreen();
  expect(screen.queryByText('Hold for 3 s to pay anyway', ALL)).toBeNull();
  expect(screen.queryByText('Open UPI app', ALL)).toBeNull();
  expect(screen.queryByTestId('ask-family', ALL)).toBeNull();
});
