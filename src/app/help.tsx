import { Linking, ScrollView, StyleSheet, Text } from 'react-native';

import { useLang } from '@/state/lang';
import { Button, Screen, text } from '@/ui/components';
import { LINKS, t, type StringKey } from '@/ui/strings';
import { space } from '@/ui/theme';

const STEPS: { key: StringKey; url: string }[] = [
  { key: 'help_1930', url: 'tel:1930' },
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
        {STEPS.map((s, i) => (
          <Button
            key={s.key}
            label={t(s.key, lang)}
            variant={i === 0 ? 'primary' : 'secondary'}
            onPress={() => Linking.openURL(s.url).catch(() => {})}
          />
        ))}
        <Text style={text.body}>{t('help_bank', lang)}</Text>
        <Text style={text.muted}>{t('disclaimer', lang)}</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.md, maxWidth: 640, width: '100%', alignSelf: 'center' },
});
