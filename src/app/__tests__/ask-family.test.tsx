import { fireEvent, renderRouter } from 'expo-router/testing-library';
import { Share } from 'react-native';

import { stash } from '@/state/pending';

const ALL = { includeHiddenElements: true } as const;

// One render per file: the router keeps global state between renders in one file.
it('Ask family shows the exact text first, then shares only that', async () => {
  const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction', activityType: undefined });
  const input = 'Guaranteed 40% returns this month, no loss. Pay demo.desk@ybl';
  const screen = await renderRouter('./src/app', { initialUrl: `/verdict?id=${stash({ input, source: 'text' })}` });

  await fireEvent.press(await screen.findByTestId('ask-family', ALL));
  expect(share).not.toHaveBeenCalled();
  const shown = screen.getByTestId('ask-text', ALL).props.children as string;
  expect(shown).toMatch(/^I got a message that may be a scam\./);
  expect(shown).not.toMatch(/demo\.desk|40%/);

  await fireEvent.press(screen.getByTestId('ask-share', ALL));
  expect(share).toHaveBeenCalledWith({ message: shown });
});
