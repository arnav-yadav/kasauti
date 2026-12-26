import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter } from 'expo-router/testing-library';

const ALL = { includeHiddenElements: true } as const;

it('first launch shows the welcome screen once; Start saves that and opens Check', async () => {
  await AsyncStorage.removeItem('kasauti.onboarded.v1');
  const screen = await renderRouter('./src/app', { initialUrl: '/' });

  expect(await screen.findByText('Kasauti', ALL)).toBeOnTheScreen();
  expect(screen.getByText(/never says "verified"/, ALL)).toBeOnTheScreen();

  await fireEvent.press(screen.getByTestId('welcome-start', ALL));
  expect(await screen.findByText('Check before you pay', ALL)).toBeOnTheScreen();
  expect(await AsyncStorage.getItem('kasauti.onboarded.v1')).toBe('1');
});
