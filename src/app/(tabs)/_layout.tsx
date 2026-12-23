import { Tabs } from 'expo-router/js-tabs';

import { useLang } from '@/state/lang';
import { t } from '@/ui/strings';
import { color, type } from '@/ui/theme';

export default function TabsLayout() {
  const { lang } = useLang();
  return (
    <Tabs
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: color.bg },
        headerTitleStyle: { color: color.text },
        tabBarActiveTintColor: color.text,
        tabBarInactiveTintColor: color.muted,
        tabBarLabelStyle: { fontSize: type.small, fontWeight: '600' },
        tabBarIconStyle: { display: 'none' },
        tabBarIcon: () => null,
      }}>
      <Tabs.Screen name="index" options={{ title: t('tab_check', lang) }} />
      <Tabs.Screen name="scan" options={{ title: t('tab_scan', lang) }} />
      <Tabs.Screen name="history" options={{ title: t('tab_history', lang) }} />
    </Tabs>
  );
}
