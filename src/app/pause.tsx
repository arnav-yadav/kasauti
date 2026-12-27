import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { check } from '@/core';
import { useLang } from '@/state/lang';
import { peek } from '@/state/pending';
import { Button, Screen, Stone, text } from '@/ui/components';
import { t } from '@/ui/strings';
import { color, font, radius, space, type, verdictColor } from '@/ui/theme';

type Answer = 'yes' | 'no' | null;

/**
 * The last step before paying past a "Likely scam" verdict or warning signs. Remote-guided payments are the
 * common pattern ("tap here, now enter your PIN"), so a "yes" ends the flow with 1930.
 */
export default function PauseScreen() {
  const { lang } = useLang();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const input = peek(typeof id === 'string' ? id : undefined)?.input ?? '';
  const payment = useMemo(() => (input ? check(input).payment : undefined), [input]);
  const [answer, setAnswer] = useState<Answer>(null);
  const [payFailed, setPayFailed] = useState(false);
  const red = verdictColor.likely_scam.fg;

  if (!payment) {
    return (
      <Screen>
        <View style={styles.body}>
          <Text style={text.body}>{t('nothing_to_check', lang)}</Text>
          <Button label={t('back_to_check', lang)} onPress={() => router.replace('/')} />
        </View>
      </Screen>
    );
  }

  const pay = () => Linking.openURL(payment.raw).catch(() => setPayFailed(true));
  const choices: { key: 'yes' | 'no'; label: string }[] = [
    { key: 'yes', label: t('pause_yes', lang) },
    { key: 'no', label: t('pause_no', lang) },
  ];

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[text.label, { color: red, letterSpacing: 1 }]}>{t('pause_label', lang)}</Text>
        <View style={{ gap: space.sm }}>
          <Text style={text.display} accessibilityRole="header">
            {t('pause_q', lang)}
          </Text>
          <Text style={text.muted}>{t('pause_hint', lang)}</Text>
        </View>

        <View accessibilityRole="radiogroup" style={{ gap: space.sm }}>
          {choices.map((c) => {
            const on = answer === c.key;
            return (
              <Pressable
                key={c.key}
                testID={`pause-${c.key}`}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => setAnswer(c.key)}
                style={[styles.choice, on && styles.choiceOn]}>
                <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.radioDot} />}</View>
                <Text style={[text.strong, { flex: 1 }]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {answer === 'yes' ? (
          <Stone style={{ borderColor: red }}>
            <Text style={[text.title, { color: red }]}>{t('pause_stop_title', lang)}</Text>
            <Text style={text.body}>{t('pause_stop_body', lang)}</Text>
            <Button label={t('pause_call', lang)} onPress={() => Linking.openURL('tel:1930').catch(() => {})} />
          </Stone>
        ) : (
          <>
            <View style={styles.payRow}>
              <Text style={[text.mono, { flex: 1 }]} numberOfLines={1}>
                {payment.payee.id}
              </Text>
              {payment.amount !== undefined && (
                <Text style={styles.amount}>₹{payment.amount.toLocaleString('en-IN')}</Text>
              )}
            </View>
            <Button
              testID="pause-continue"
              label={t('pause_continue', lang)}
              variant="secondary"
              disabled={answer !== 'no'}
              onPress={pay}
            />
            {payFailed && <Text style={text.muted}>{t('no_upi_app', lang)}</Text>}
          </>
        )}

        <Button label={t('pause_cancel', lang)} variant="link" onPress={() => router.dismissTo('/')} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, paddingTop: space.lg, gap: space.md + 4, maxWidth: 640, width: '100%', alignSelf: 'center' },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 64,
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.border,
    backgroundColor: color.surface,
  },
  choiceOn: { borderColor: color.gold, backgroundColor: color.raised },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 2,
    borderWidth: 2,
    borderColor: color.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: color.gold },
  radioDot: { width: 10, height: 10, backgroundColor: color.gold },
  payRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space.md,
    paddingVertical: space.sm + 4,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: color.border,
  },
  amount: { fontFamily: font.monoSemibold, fontSize: type.body, color: color.text, fontVariant: ['tabular-nums'] },
});
