import * as Sharing from 'expo-sharing';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ocrAvailable, recognizeText } from '../../modules/kasauti-ocr';
import { useLang } from '@/state/lang';
import { stash, type CheckSource } from '@/state/pending';
import { Button, Screen, Stone, Streak, text } from '@/ui/components';
import { t, type StringKey } from '@/ui/strings';
import { space } from '@/ui/theme';

type Status = { kind: 'reading' } | { kind: 'problem'; message: StringKey };

/** Raw payloads only: resolving them would fetch shared links over the network. */
function readPayloads(): Sharing.SharePayload[] {
  try {
    return Sharing.getSharedPayloads();
  } catch {
    return []; // web, or a build without share support
  }
}

function clearPayloads() {
  try {
    Sharing.clearSharedPayloads();
  } catch {
    // nothing to clear
  }
}

/**
 * Android opens kasauti://expo-sharing when a message or screenshot is shared to Kasauti.
 * Text goes straight to the verdict; a screenshot is read on the phone first.
 */
export default function ShareScreen() {
  const { lang } = useLang();
  const [status, setStatus] = useState<Status>({ kind: 'reading' });

  useFocusEffect(
    useCallback(() => {
      let live = true;
      (async () => {
        const payloads = readPayloads();
        const words = payloads
          .filter((p) => p.shareType === 'text' || p.shareType === 'url')
          .map((p) => p.value.trim())
          .filter(Boolean);
        const image = payloads.find((p) => p.shareType === 'image');

        let source: CheckSource = 'share';
        if (image) {
          if (!ocrAvailable) {
            if (!words.length) return live && setStatus({ kind: 'problem', message: 'share_no_ocr' });
          } else {
            setStatus({ kind: 'reading' });
            const read = await recognizeText(image.value).catch(() => '');
            if (!live) return;
            if (read.trim()) {
              words.push(read.trim());
              source = 'screenshot';
            } else if (!words.length) {
              clearPayloads();
              return setStatus({ kind: 'problem', message: 'share_no_text' });
            }
          }
        }

        if (!words.length) return live && setStatus({ kind: 'problem', message: 'share_nothing' });
        clearPayloads(); // the message now lives only in memory, like a pasted one
        router.replace({ pathname: '/verdict', params: { id: stash({ input: words.join('\n'), source }) } });
      })();
      return () => {
        live = false;
      };
    }, []),
  );

  return (
    <Screen>
      <View style={styles.body}>
        {status.kind === 'reading' ? (
          <Stone style={{ gap: space.md }}>
            <Streak />
            <Text style={text.title} accessibilityRole="header" accessibilityLiveRegion="polite">
              {t('share_reading', lang)}
            </Text>
            <Text style={text.muted}>{t('share_reading_hint', lang)}</Text>
          </Stone>
        ) : (
          <>
            <Text style={text.body} accessibilityLiveRegion="polite">
              {t(status.message, lang)}
            </Text>
            <Button label={t('back_to_check', lang)} onPress={() => router.replace('/')} />
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, paddingTop: space.lg, gap: space.md, maxWidth: 640, width: '100%', alignSelf: 'center' },
});
