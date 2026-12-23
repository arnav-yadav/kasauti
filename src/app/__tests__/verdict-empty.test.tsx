import { renderRouter } from 'expo-router/testing-library';


// The test renderer marks pushed native-stack screens aria-hidden, so queries include hidden nodes.
const ALL = { includeHiddenElements: true } as const;

// One render per file: the router keeps global state between renders in one file.
it('a verdict opened with no message says so instead of judging', async () => {
  const screen = await renderRouter('./src/app', { initialUrl: '/verdict?id=missing' });
  expect(await screen.findByText('Go to Check', ALL)).toBeOnTheScreen();
});
