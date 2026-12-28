import { renderRouter } from 'expo-router/testing-library';

// One render per file: the router keeps global state between renders in one file.
it('the help sheet puts 1930 first, then your bank, then the reports', async () => {
  const screen = await renderRouter('./src/app', { initialUrl: '/help' });
  expect(await screen.findByText('Call 1930 (cyber fraud helpline)')).toBeOnTheScreen();
  const tree = JSON.stringify(screen.toJSON());
  const at = ['Call 1930 (cyber', 'Also call your bank', 'Report at cybercrime'].map((s) => tree.indexOf(s));
  expect(at.every((i) => i >= 0)).toBe(true);
  expect(at).toEqual([...at].sort((a, b) => a - b));
});
