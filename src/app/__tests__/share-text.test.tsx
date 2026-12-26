import { renderRouter, waitFor } from 'expo-router/testing-library';

import { loadHistory } from '@/state/history';

const ALL = { includeHiddenElements: true } as const;
const mockClear = jest.fn();

jest.mock('expo-sharing', () => ({
  getSharedPayloads: () => [
    { value: 'Guaranteed 5% daily returns! Pay ₹49,999 to growthx.desk@ybl', shareType: 'text', mimeType: 'text/plain' },
  ],
  clearSharedPayloads: () => mockClear(),
}));

// One render per file: the router keeps global state between renders in one file.
it('a message shared from WhatsApp goes straight to the verdict and is cleared', async () => {
  const screen = await renderRouter('./src/app', { initialUrl: '/expo-sharing' });
  expect(await screen.findByText("Don't pay yet", ALL)).toBeOnTheScreen();
  expect(mockClear).toHaveBeenCalled();
  await waitFor(async () => {
    const [item] = await loadHistory();
    expect(item?.source).toBe('share');
  });
});
