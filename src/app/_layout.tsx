import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { LangProvider, useLang } from '@/state/lang';
import { t } from '@/ui/strings';
import { color } from '@/ui/theme';

// Deep links to /verdict or /help still get the tabs underneath, so Back works.
export const unstable_settings = { anchor: '(tabs)' };

function RootStack() {
  const { lang } = useLang();
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: color.bg },
        headerTintColor: color.text,
        contentStyle: { backgroundColor: color.bg },
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="verdict" options={{ title: 'Kasauti' }} />
      <Stack.Screen name="help" options={{ presentation: 'modal', title: t('got_scammed', lang) }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <LangProvider>
      <StatusBar style="dark" />
      <RootStack />
    </LangProvider>
  );
}
