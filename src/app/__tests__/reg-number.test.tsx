import { fireEvent, renderRouter } from 'expo-router/testing-library';
import { Linking } from 'react-native';

import { stash } from '@/state/pending';

const ALL = { includeHiddenElements: true } as const;

const mockSetString = jest.fn(async (_s: string) => true);
jest.mock('expo-clipboard', () => ({ setStringAsync: (s: string) => mockSetString(s), getStringAsync: async () => '' }));

it('a quoted SEBI number can be copied and looked up on SEBI\'s list', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const input = 'SEBI registered RA, reg no INH 0000 12345. Join for daily tips.';
  const screen = await renderRouter('./src/app', { initialUrl: `/verdict?id=${stash({ input, source: 'text' })}` });

  expect(await screen.findByText('INH000012345', ALL)).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Copy number', ALL));
  expect(mockSetString).toHaveBeenCalledWith('INH000012345');
  expect(await screen.findByText('Copied', ALL)).toBeOnTheScreen();

  await fireEvent.press(screen.getByText("SEBI's list ↗", ALL));
  expect(open).toHaveBeenCalledWith(expect.stringContaining('intmId=14'));
});
