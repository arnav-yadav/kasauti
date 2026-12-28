import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLang } from '@/state/lang';
import { useOnboard } from '@/state/onboard';
import { t } from '@/ui/strings';
import { TabIcon, type TabIconName } from '@/ui/tab-icons';
import { color, font, type } from '@/ui/theme';

/** Room for an icon and a Devanagari label; the default 49 cuts the label off. */
const BAR = 62;

const icon = (name: TabIconName) =>
  function Icon({ color: tint }: { color: ColorValue }) {
    return <TabIcon name={name} tint={tint} />;
  };

const ICONS = { check: icon('check'), scan: icon('scan'), history: icon('history') };

export default function TabsLayout() {
  const { lang } = useLang();
  const insets = useSafeAreaInsets();
  const { onboarded } = useOnboard();
  if (!onboarded) return <Redirect href="/welcome" />;
  return (
    <Tabs
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: color.bg },
        headerTitleStyle: { fontFamily: font.semibold, color: color.text },
        sceneStyle: { backgroundColor: color.bg },
        tabBarStyle: {
          backgroundColor: color.surface,
          borderTopColor: color.border,
          height: BAR + insets.bottom,
        },
        tabBarActiveTintColor: color.goldLight,
        tabBarInactiveTintColor: color.muted,
        tabBarLabelStyle: { fontFamily: font.semibold, fontSize: type.caption, lineHeight: 20 },
      }}>
      <Tabs.Screen name="index" options={{ title: t('tab_check', lang), tabBarIcon: ICONS.check }} />
      <Tabs.Screen name="scan" options={{ title: t('tab_scan', lang), tabBarIcon: ICONS.scan }} />
      <Tabs.Screen name="history" options={{ title: t('tab_history', lang), tabBarIcon: ICONS.history }} />
    </Tabs>
  );
}
