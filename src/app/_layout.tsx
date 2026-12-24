import { IBMPlexMono_400Regular, IBMPlexMono_600SemiBold } from '@expo-google-fonts/ibm-plex-mono';
import {
  IBMPlexSansDevanagari_400Regular,
  IBMPlexSansDevanagari_600SemiBold,
} from '@expo-google-fonts/ibm-plex-sans-devanagari';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { LangProvider, useLang } from '@/state/lang';
import { t } from '@/ui/strings';
import { color, font } from '@/ui/theme';

// Deep links to /verdict or /help still get the tabs underneath, so Back works.
export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync().catch(() => {});

function RootStack() {
  const { lang } = useLang();
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: color.bg },
        headerTintColor: color.text,
        headerTitleStyle: { fontFamily: font.semibold, color: color.text },
        contentStyle: { backgroundColor: color.bg },
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="verdict" options={{ title: t('result', lang) }} />
      <Stack.Screen name="pause" options={{ title: '' }} />
      <Stack.Screen name="story" options={{ presentation: 'modal', title: t('story_cta', lang) }} />
      <Stack.Screen name="help" options={{ presentation: 'modal', title: t('got_scammed', lang) }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    IBMPlexSansDevanagari_400Regular,
    IBMPlexSansDevanagari_600SemiBold,
    IBMPlexMono_400Regular,
    IBMPlexMono_600SemiBold,
  });
  const ready = loaded || !!error; // if fonts fail, fall back to system fonts rather than a blank app

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;
  return (
    <LangProvider>
      <StatusBar style="light" />
      <RootStack />
    </LangProvider>
  );
}
