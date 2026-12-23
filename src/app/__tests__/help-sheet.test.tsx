import { renderRouter } from 'expo-router/testing-library';

// One render per file: the router keeps global state between renders in one file.
it('the help sheet lists 1930', async () => {
  const screen = await renderRouter('./src/app', { initialUrl: '/help' });
  expect(await screen.findByText('Call 1930 (cyber fraud helpline)')).toBeOnTheScreen();
});
