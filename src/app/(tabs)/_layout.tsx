import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { useLang } from '@/state/lang';
import { useOnboard } from '@/state/onboard';
import { t } from '@/ui/strings';
import { color, font, type } from '@/ui/theme';

export default function TabsLayout() {
  const { lang } = useLang();
  const { onboarded } = useOnboard();
  if (!onboarded) return <Redirect href="/welcome" />;
  return (
    <Tabs
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: color.bg },
        headerTitleStyle: { fontFamily: font.semibold, color: color.text },
        sceneStyle: { backgroundColor: color.bg },
        tabBarStyle: { backgroundColor: color.surface, borderTopColor: color.border },
        tabBarActiveTintColor: color.goldLight,
        tabBarInactiveTintColor: color.muted,
        tabBarLabelStyle: { fontFamily: font.semibold, fontSize: type.small },
        tabBarIconStyle: { display: 'none' },
        tabBarIcon: () => null,
      }}>
      <Tabs.Screen name="index" options={{ title: t('tab_check', lang) }} />
      <Tabs.Screen name="scan" options={{ title: t('tab_scan', lang) }} />
      <Tabs.Screen name="history" options={{ title: t('tab_history', lang) }} />
    </Tabs>
  );
}
