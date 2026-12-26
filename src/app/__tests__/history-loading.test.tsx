import { act, renderRouter } from 'expo-router/testing-library';

const ALL = { includeHiddenElements: true } as const;

let mockFinish: (items: never[]) => void = () => {};
jest.mock('@/state/history', () => ({
  ...jest.requireActual('@/state/history'),
  loadHistory: () => new Promise((resolve) => (mockFinish = resolve)),
}));

it('History says "No checks yet" only once storage has been read', async () => {
  const screen = await renderRouter('./src/app', { initialUrl: '/history' });
  expect(await screen.findByText('Recent checks', ALL)).toBeOnTheScreen();
  expect(screen.queryByText(/No checks yet/, ALL)).toBeNull();
  await act(async () => mockFinish([]));
  expect(screen.getByText(/No checks yet/, ALL)).toBeOnTheScreen();
});
