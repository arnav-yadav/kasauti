import { renderRouter } from 'expo-router/testing-library';

const ALL = { includeHiddenElements: true } as const;

// One render per file: the router keeps global state between renders in one file.
it('an expired or deleted check says so', async () => {
  const screen = await renderRouter('./src/app', { initialUrl: '/past?id=gone' });
  expect(await screen.findByText('This check is no longer in History.', ALL)).toBeOnTheScreen();
  expect(screen.getByText('Go to History', ALL)).toBeOnTheScreen();
});
