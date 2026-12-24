import { fireEvent, renderRouter } from 'expo-router/testing-library';

const ALL = { includeHiddenElements: true } as const;

it('story cards step through with Next and end on Done', async () => {
  const screen = await renderRouter('./src/app', { initialUrl: '/story?kind=fake_profits' });
  // The pager renders after layout; give it a width.
  const pagerHost = await screen.findByText('Fake profits', ALL);
  expect(pagerHost).toBeOnTheScreen();
  expect(screen.getByLabelText('1 / 3', ALL)).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('story-next', ALL));
  expect(screen.getByLabelText('2 / 3', ALL)).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('story-next', ALL));
  expect(screen.getByLabelText('3 / 3', ALL)).toBeOnTheScreen();
  expect(screen.getByText('Done', ALL)).toBeOnTheScreen();
});
