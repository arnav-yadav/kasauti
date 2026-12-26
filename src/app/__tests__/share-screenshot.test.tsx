import { renderRouter, waitFor } from 'expo-router/testing-library';

import { loadHistory } from '@/state/history';

const ALL = { includeHiddenElements: true } as const;
const mockRecognize = jest.fn(async (_uri: string) => 'SEBI refund approved. Pay fee to sebi.refund@validhdfcc');

jest.mock('expo-sharing', () => ({
  getSharedPayloads: () => [{ value: 'content://media/shot.png', shareType: 'image', mimeType: 'image/png' }],
  clearSharedPayloads: () => {},
}));
jest.mock('../../../modules/kasauti-ocr', () => ({
  ocrAvailable: true,
  recognizeText: (uri: string) => mockRecognize(uri),
}));

it('a shared screenshot is read on the phone, then checked', async () => {
  const screen = await renderRouter('./src/app', { initialUrl: '/expo-sharing' });
  expect(await screen.findByText("Don't pay yet", ALL)).toBeOnTheScreen();
  expect(mockRecognize).toHaveBeenCalledWith('content://media/shot.png');
  await waitFor(async () => {
    const [item] = await loadHistory();
    expect(item?.source).toBe('screenshot');
    expect(item?.payees).toEqual(['sebi.refund@validhdfcc']);
  });
});
