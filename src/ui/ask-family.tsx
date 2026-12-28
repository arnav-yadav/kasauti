import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Platform, Share, StyleSheet, Text, View } from 'react-native';

import { useLang } from '@/state/lang';

import { Button, text } from './components';
import { t } from './strings';
import { color, radius, space } from './theme';
import { card } from './verdict-view';

/** Some browsers (Firefox, Android web views) have no share menu; Copy still works there. */
const canShare = () => Platform.OS !== 'web' || (typeof navigator !== 'undefined' && 'share' in navigator);

/** Shows exactly what will be sent before anything leaves the app. */
export function AskFamily({ message }: { message: string }) {
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  // The text that was copied, so a language change shows Copy again.
  const [copied, setCopied] = useState('');

  if (!open) {
    return <Button testID="ask-family" label={t('ask_family', lang)} variant="secondary" onPress={() => setOpen(true)} />;
  }
  // Closing the share menu also rejects on the web, and Android can't tell sent from cancelled: say nothing either way.
  const share = () => void Share.share({ message }).catch(() => {});
  const copy = () => void Clipboard.setStringAsync(message).then(() => setCopied(message), () => {});
  return (
    <View style={card} testID="ask-panel">
      <Text style={text.label}>{t('ask_preview', lang)}</Text>
      <Text style={[text.body, styles.message]} selectable testID="ask-text">
        {message}
      </Text>
      <View style={styles.row}>
        {canShare() && <Button testID="ask-share" label={t('ask_share', lang)} onPress={share} style={{ flex: 1 }} />}
        <Button
          testID="ask-copy"
          label={copied === message ? t('copied', lang) : t('ask_copy', lang)}
          variant="secondary"
          onPress={copy}
          style={{ flex: 1 }}
        />
      </View>
      <Text style={text.muted}>{t('ask_hint', lang)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  message: { padding: space.md, borderRadius: radius.sm, backgroundColor: color.raised },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
