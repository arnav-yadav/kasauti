import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLang } from '@/state/lang';
import { useOnboard } from '@/state/onboard';
import { Button, LangSwitch, Screen, Stone, Streak, text } from '@/ui/components';
import { t, type StringKey } from '@/ui/strings';
import { color, font, space } from '@/ui/theme';

const POINTS: StringKey[] = ['welcome_1', 'welcome_2', 'welcome_3'];

/** Shown once, on first launch. */
export default function WelcomeScreen() {
  const { lang } = useLang();
  const { finish } = useOnboard();
  const insets = useSafeAreaInsets();

  const start = () => {
    finish();
    router.replace('/');
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[styles.body, { paddingTop: insets.top + space.lg, paddingBottom: insets.bottom + space.lg }]}>
        <LangSwitch />
        <Stone style={{ gap: space.md }}>
          <Streak />
          <View style={{ gap: 4 }}>
            <Text style={styles.brand} accessibilityRole="header">
              Kasauti
            </Text>
            <Text style={[text.muted, { color: color.goldLight }]}>कसौटी · {t('welcome_sub', lang)}</Text>
          </View>
        </Stone>

        <View style={styles.points}>
          {POINTS.map((k, i) => (
            <View key={k} style={[styles.point, i > 0 && styles.rule]}>
              <Text style={styles.num}>{i + 1}</Text>
              <Text style={[text.body, { flex: 1 }]}>{t(k, lang)}</Text>
            </View>
          ))}
        </View>

        <View style={{ flex: 1 }} />
        <Button testID="welcome-start" label={t('welcome_start', lang)} onPress={start} />
        <Text style={[text.muted, { fontSize: 13, lineHeight: 19 }]}>{t('disclaimer', lang)}</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, paddingHorizontal: space.md, gap: space.lg, maxWidth: 640, width: '100%', alignSelf: 'center' },
  brand: { fontFamily: font.semibold, fontSize: 44, lineHeight: 50, color: color.text, letterSpacing: -1 },
  points: { gap: 0 },
  point: { flexDirection: 'row', gap: space.md, paddingVertical: space.md },
  rule: { borderTopWidth: 1, borderTopColor: color.hairline },
  num: { fontFamily: font.monoSemibold, fontSize: 17, lineHeight: 26, color: color.gold, width: 16 },
});
