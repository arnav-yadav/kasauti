import * as Speech from 'expo-speech';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { check, explain, type Severity } from '@/core';
import { addHistory, toItem } from '@/state/history';
import { useLang } from '@/state/lang';
import { peek } from '@/state/pending';
import { Button, HoldButton, Screen, VerdictBadge, text } from '@/ui/components';
import { LINKS, SPEECH_LANG, t } from '@/ui/strings';
import { color, radius, space, verdictColor } from '@/ui/theme';

const MARK: Record<Severity, { glyph: string; fg: string }> = {
  hard: { glyph: '✕', fg: verdictColor.likely_scam.fg },
  warn: { glyph: '!', fg: verdictColor.cant_tell.fg },
  good: { glyph: '✓', fg: verdictColor.matches_sebi_format.fg },
  info: { glyph: 'i', fg: color.muted },
};

export default function VerdictScreen() {
  const { lang } = useLang();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const pending = peek(typeof id === 'string' ? id : undefined);
  const input = pending?.input ?? '';
  const source = pending?.source ?? 'text';

  const verdict = useMemo(() => check(input), [input]);
  const words = useMemo(() => explain(verdict, lang), [verdict, lang]);
  const [speaking, setSpeaking] = useState(false);
  const [payFailed, setPayFailed] = useState(false);

  // Save once per check (guards against effects running twice in development).
  const saved = useRef('');
  useEffect(() => {
    if (!input || saved.current === input) return;
    saved.current = input;
    addHistory(toItem(verdict, source)).catch(() => {});
  }, [input, verdict, source]);

  useEffect(() => () => void Speech.stop(), []);

  const speak = () => {
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
      return;
    }
    const script = [words.title, words.subtitle, ...words.lines.map((l) => l.text)].join('. ');
    setSpeaking(true);
    Speech.speak(script, {
      language: SPEECH_LANG[lang],
      onDone: () => setSpeaking(false),
      onStopped: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  const pay = async () => {
    if (!verdict.payment) return;
    try {
      await Linking.openURL(verdict.payment.raw);
    } catch {
      setPayFailed(true);
    }
  };

  const p = verdict.payment;
  // Opened without a message (e.g. a page refresh on web): nothing to judge.
  if (!input) {
    return (
      <Screen>
        <View style={styles.body}>
          <Text style={text.body}>{t('nothing_to_check', lang)}</Text>
          <Button label={t('back_to_check', lang)} onPress={() => router.replace('/')} />
        </View>
      </Screen>
    );
  }
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.body}>
        <VerdictBadge kind={verdict.kind} title={words.title} />
        <Text style={text.body}>{words.subtitle}</Text>

        <View style={styles.card}>
          <Text style={[text.muted, styles.label]}>{t('why', lang)}</Text>
          {words.lines.map((l, i) => (
            <View key={i} style={styles.line}>
              <Text style={[styles.mark, { color: MARK[l.severity].fg }]} accessibilityElementsHidden>
                {MARK[l.severity].glyph}
              </Text>
              <Text style={[text.body, { flex: 1 }]}>{l.text}</Text>
            </View>
          ))}
        </View>

        <Button label={speaking ? t('stop', lang) : t('listen', lang)} variant="secondary" onPress={speak} />
        <Button label={t('sebi_check', lang)} variant="secondary" onPress={() => Linking.openURL(LINKS.sebiCheck)} />

        {p && (
          <View style={[styles.card, { gap: space.md }]}>
            <Text style={text.body}>
              {t('pay_to', lang)}: {p.payeeName ? `${p.payeeName} · ` : ''}
              {p.payee.id}
              {p.amount !== undefined ? `  ₹${p.amount.toLocaleString('en-IN')}` : ''}
            </Text>
            {verdict.kind === 'likely_scam' ? (
              <HoldButton label={t('pay_hold', lang)} onConfirm={pay} />
            ) : (
              <Button label={t('pay_open', lang)} onPress={pay} />
            )}
            {payFailed && <Text style={text.muted}>{t('no_upi_app', lang)}</Text>}
          </View>
        )}

        {verdict.kind === 'likely_scam' && (
          <Button label={t('got_scammed', lang)} variant="link" onPress={() => router.push('/help')} />
        )}
        <Text style={text.muted}>{t('disclaimer', lang)}</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.md, maxWidth: 640, width: '100%', alignSelf: 'center' },
  card: { padding: space.md, borderRadius: radius.md, backgroundColor: color.surface, gap: space.sm },
  label: { fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  line: { flexDirection: 'row', gap: space.sm },
  mark: { width: 18, fontSize: 17, lineHeight: 24, fontWeight: '700', textAlign: 'center' },
});
