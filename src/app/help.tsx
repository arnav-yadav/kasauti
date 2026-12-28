import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useLang } from '@/state/lang';
import { Button, Screen, text } from '@/ui/components';
import { LINKS, t, type StringKey } from '@/ui/strings';
import { color, radius, space } from '@/ui/theme';

/** After 1930 and the bank, which come first because they can still stop the money. */
const REPORTS: { key: StringKey; url: string }[] = [
  { key: 'help_portal', url: LINKS.cybercrime },
  { key: 'help_chakshu', url: LINKS.chakshu },
  { key: 'help_scores', url: LINKS.scores },
  { key: 'help_sachet', url: LINKS.sachet },
];

export default function HelpScreen() {
  const { lang } = useLang();
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={text.title} accessibilityRole="header">
          {t('help_title', lang)}
        </Text>
        <Text style={text.body}>{t('help_intro', lang)}</Text>
        <Button label={t('help_1930', lang)} onPress={() => Linking.openURL('tel:1930').catch(() => {})} />
        <View style={styles.bank} testID="help-bank">
          <Text style={text.strong}>{t('help_bank', lang)}</Text>
          <Text style={text.muted}>{t('help_bank_number', lang)}</Text>
        </View>
        {REPORTS.map((s) => (
          <Button
            key={s.key}
            label={t(s.key, lang)}
            variant="secondary"
            onPress={() => Linking.openURL(s.url).catch(() => {})}
          />
        ))}
        <Text style={text.muted}>{t('disclaimer', lang)}</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.md, maxWidth: 640, width: '100%', alignSelf: 'center' },
  bank: {
    gap: space.xs,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.border,
    borderLeftWidth: 3,
    borderLeftColor: color.gold,
    backgroundColor: color.surface,
  },
});
