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

import { notifLogEnabled, notifyAvailable, setLogging } from '../../modules/kasauti-notify';
import { LangProvider, useLang } from '@/state/lang';
import { OnboardProvider, useOnboard } from '@/state/onboard';
import { t } from '@/ui/strings';
import { color, font } from '@/ui/theme';

// The listener is in every Android build, but only the logging test build has a screen to stop it.
// A regular build installed over the test build must not keep logging.
if (notifyAvailable && !notifLogEnabled) {
  try {
    setLogging(false);
  } catch {}
}

// Deep links to /verdict or /help still get the tabs underneath, so Back works.
export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync().catch(() => {});

function RootStack() {
  const { lang } = useLang();
  const onboard = useOnboard();

  // Keep the splash screen up until fonts and the saved onboarding flag are both ready.
  useEffect(() => {
    if (onboard.ready) SplashScreen.hideAsync().catch(() => {});
  }, [onboard.ready]);
  if (!onboard.ready) return null;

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
      <Stack.Screen name="past" options={{ title: t('past_title', lang) }} />
      <Stack.Screen name="expo-sharing" options={{ title: 'Kasauti', headerBackVisible: false }} />
      <Stack.Screen name="welcome" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="pause" options={{ title: '' }} />
      <Stack.Screen name="story" options={{ presentation: 'modal', title: t('story_cta', lang) }} />
      <Stack.Screen name="notif-log" options={{ title: 'Notification log' }} />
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

  if (!ready) return null;
  return (
    <LangProvider>
      <OnboardProvider>
        <StatusBar style="light" />
        <RootStack />
      </OnboardProvider>
    </LangProvider>
  );
}
