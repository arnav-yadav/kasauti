import { renderRouter } from 'expo-router/testing-library';

const ALL = { includeHiddenElements: true } as const;

jest.mock('expo-sharing', () => ({
  getSharedPayloads: () => [{ value: 'content://media/shot.png', shareType: 'image', mimeType: 'image/png' }],
  clearSharedPayloads: () => {},
}));

// In tests (like Expo Go) the OCR module is absent.
it('without OCR, a screenshot share explains what to do instead', async () => {
  const screen = await renderRouter('./src/app', { initialUrl: '/expo-sharing' });
  expect(await screen.findByText(/can't read screenshots/, ALL)).toBeOnTheScreen();
});
