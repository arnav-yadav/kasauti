import * as Clipboard from 'expo-clipboard';
import * as Speech from 'expo-speech';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { checkWithJourney, explain, type Severity } from '@/core';
import { addHistory, loadHistory, toItem, type HistoryItem } from '@/state/history';
import { useLang } from '@/state/lang';
import { markSaved, peek } from '@/state/pending';
import { Button, HoldButton, Screen, Stone, Streak, VerdictBadge, text } from '@/ui/components';
import { STORY_NAME, storyFor } from '@/ui/stories';
import { LINKS, SPEECH_LANG, t } from '@/ui/strings';
import { color, font, radius, space, verdictColor } from '@/ui/theme';

type RegPrefix = keyof typeof LINKS.sebiList;

/** Well-formed SEBI numbers the verdict mentions, once each. */
function quotedNumbers(reasons: readonly { key: string; slots: Record<string, string> }[]): string[] {
  const out = reasons
    .filter((r) => r.key === 'registration_check' || r.key.startsWith('register_'))
    .map((r) => r.slots.number)
    .filter((n): n is string => !!n);
  return [...new Set(out)];
}

function RegNumber({ number }: { number: string }) {
  const { lang } = useLang();
  const [copied, setCopied] = useState(false);
  const list = LINKS.sebiList[number.slice(0, 3) as RegPrefix];
  return (
    <View style={{ gap: space.sm }}>
      <Text style={[text.money, { fontSize: 20 }]} selectable>
        {number}
      </Text>
      <View style={styles.row}>
        <Button
          label={copied ? t('copied', lang) : t('copy_number', lang)}
          variant="secondary"
          onPress={() => {
            Clipboard.setStringAsync(number).then(
              () => setCopied(true),
              () => {},
            );
          }}
          style={{ flex: 1 }}
        />
        <Button
          label={t('sebi_list', lang)}
          variant="secondary"
          onPress={() => Linking.openURL(list).catch(() => {})}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}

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

  // Earlier checks feed the journey. Judge only once History has been read, so the verdict doesn't change under you.
  const [past, setPast] = useState<HistoryItem[] | null>(null);
  useEffect(() => {
    let live = true;
    loadHistory()
      .then((h) => live && setPast(h))
      .catch(() => live && setPast([]));
    return () => {
      live = false;
    };
  }, []);
  const historyId = pending?.historyId;
  const verdict = useMemo(
    () => checkWithJourney(input, (past ?? []).filter((p) => p.id !== historyId)),
    [input, past, historyId],
  );
  const words = useMemo(() => explain(verdict, lang), [verdict, lang]);
  const [speaking, setSpeaking] = useState(false);
  const [payFailed, setPayFailed] = useState(false);

  // Save once per check, after the journey is known (guards against effects running twice, and reopening).
  const saved = useRef(false);
  useEffect(() => {
    if (!input || past === null || saved.current || historyId) return;
    saved.current = true;
    const item = toItem(verdict, source);
    markSaved(typeof id === 'string' ? id : undefined, item.id);
    addHistory(item).catch(() => {});
  }, [input, past, verdict, source, historyId, id]);

  useEffect(() => () => void Speech.stop(), []);

  const speak = () => {
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
      return;
    }
    const script = [words.title, words.subtitle, ...(words.next ? [words.next] : []), ...words.lines.map((l) => l.text)].join('. ');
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
  if (past === null) return <Screen>{null}</Screen>;

  const c = verdictColor[verdict.kind];
  const mustHold = verdict.kind === 'likely_scam' || verdict.doubt === 'warnings';
  const story = verdict.kind === 'likely_scam' ? storyFor(verdict.reasons) : undefined;
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.body}>
        <Stone>
          <Streak
            tint={verdict.kind === 'likely_scam' ? c.fg : color.gold}
            broken={verdict.kind === 'cant_tell'}
          />
          <VerdictBadge kind={verdict.kind} doubt={verdict.doubt} title={words.title} />
          <Text style={styles.verdictLine}>{words.subtitle}</Text>
          {p && (
            <View style={styles.payRow}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={text.label}>{t('payee', lang)}</Text>
                {p.payeeName ? <Text style={text.strong}>{p.payeeName}</Text> : null}
                <Text style={text.mono} selectable>
                  {p.payee.id}
                </Text>
              </View>
              {p.amount !== undefined && <Text style={text.money}>₹{p.amount.toLocaleString('en-IN')}</Text>}
            </View>
          )}
        </Stone>

        {words.next && (
          <View style={[styles.card, styles.next]} testID="next-step">
            <Text style={text.label}>{t('next_step', lang)}</Text>
            <Text style={text.strong}>{words.next}</Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={text.label}>{t('why', lang)}</Text>
          {words.lines.map((l, i) => (
            <View key={i} style={[styles.line, i > 0 && styles.lineRule]}>
              <Text style={[styles.mark, { color: MARK[l.severity].fg }]} accessibilityElementsHidden>
                {MARK[l.severity].glyph}
              </Text>
              <Text style={[text.body, { flex: 1 }]}>{l.text}</Text>
            </View>
          ))}
        </View>

        {quotedNumbers(verdict.reasons).length > 0 && (
          <View style={styles.card} testID="reg-numbers">
            <Text style={text.label}>{t('reg_label', lang)}</Text>
            {quotedNumbers(verdict.reasons).map((n) => (
              <RegNumber key={n} number={n} />
            ))}
            <Text style={text.muted}>{t('reg_hint', lang)}</Text>
          </View>
        )}

        {story && (
          <Pressable
            testID="story-link"
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/story', params: { kind: story } })}
            style={({ pressed }) => [styles.storyRow, pressed && { backgroundColor: color.raised }]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={text.strong}>{t('story_cta', lang)}</Text>
              <Text style={text.muted}>
                {STORY_NAME[story][lang]} · {t('story_cards', lang)}
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        )}

        <View style={styles.row}>
          <Button
            label={speaking ? t('stop', lang) : t('listen', lang)}
            variant="secondary"
            onPress={speak}
            style={{ flex: 1 }}
          />
          <Button
            label={t('sebi_check', lang)}
            variant="secondary"
            onPress={() => Linking.openURL(LINKS.sebiCheck)}
            style={{ flex: 1 }}
          />
        </View>

        {p &&
          (mustHold ? (
            <HoldButton
              label={t('pay_hold', lang)}
              tint={c.fg}
              onConfirm={() => router.push({ pathname: '/pause', params: { id } })}
            />
          ) : (
            <Button label={t('pay_open', lang)} onPress={pay} />
          ))}
        {payFailed && <Text style={text.muted}>{t('no_upi_app', lang)}</Text>}

        {verdict.kind === 'likely_scam' && (
          <Button label={t('got_scammed', lang)} variant="link" onPress={() => router.push('/help')} />
        )}
        <Text style={[text.muted, { fontSize: 13, lineHeight: 19 }]}>{t('disclaimer', lang)}</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.md, maxWidth: 640, width: '100%', alignSelf: 'center' },
  card: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 4,
    borderRadius: radius.md,
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.border,
    gap: space.sm,
  },
  next: { borderLeftWidth: 3, borderLeftColor: verdictColor.cant_tell.fg },
  payRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space.md,
    borderTopWidth: 1,
    borderTopColor: color.border,
    paddingTop: space.sm + 4,
  },
  row: { flexDirection: 'row', gap: space.sm },
  storyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 64,
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 4,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.border,
    borderLeftWidth: 3,
    borderLeftColor: color.gold,
    backgroundColor: color.surface,
  },
  chevron: { fontFamily: font.regular, fontSize: 28, color: color.goldLight },
  verdictLine: { fontFamily: font.semibold, fontSize: 20, lineHeight: 28, color: color.text },
  line: { flexDirection: 'row', gap: space.sm + 4, paddingTop: space.sm },
  lineRule: { borderTopWidth: 1, borderTopColor: color.hairline },
  mark: { width: 18, fontSize: 17, lineHeight: 26, fontFamily: font.semibold, textAlign: 'center' },
});
