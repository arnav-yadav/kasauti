/** The result itself, shared by a fresh check (Verdict) and one reopened from History (Past). */
import { router } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Doubt, Explanation, Severity, VerdictKind } from '@/core';
import { useLang } from '@/state/lang';

import { Button, Stone, Streak, VerdictBadge, text } from './components';
import { STORY_NAME, type StoryKind } from './stories';
import { SPEECH_LANG, t } from './strings';
import { color, font, radius, space, verdictColor } from './theme';

const MARK: Record<Severity, { glyph: string; fg: string }> = {
  hard: { glyph: '✕', fg: verdictColor.likely_scam.fg },
  warn: { glyph: '!', fg: verdictColor.cant_tell.fg },
  good: { glyph: '✓', fg: verdictColor.matches_sebi_format.fg },
  info: { glyph: 'i', fg: color.muted },
};

/** Stamp, what to do now, and why. `children` (who gets the money) sit on the stone. */
export function VerdictView({
  kind,
  doubt,
  words,
  children,
}: {
  kind: VerdictKind;
  doubt?: Doubt;
  words: Explanation;
  children?: ReactNode;
}) {
  const { lang } = useLang();
  return (
    <>
      <Stone>
        <Streak tint={kind === 'likely_scam' ? verdictColor[kind].fg : color.gold} broken={kind === 'cant_tell'} />
        <VerdictBadge kind={kind} doubt={doubt} title={words.title} />
        <Text style={styles.verdictLine}>{words.subtitle}</Text>
        {children}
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
    </>
  );
}

export function Payee({ name, ids, amount }: { name?: string; ids: readonly string[]; amount?: number }) {
  const { lang } = useLang();
  return (
    <View style={styles.payRow}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={text.label}>{t('payee', lang)}</Text>
        {name ? <Text style={text.strong}>{name}</Text> : null}
        {ids.map((id) => (
          <Text key={id} style={text.mono} selectable>
            {id}
          </Text>
        ))}
      </View>
      {amount !== undefined && <Text style={text.money}>₹{amount.toLocaleString('en-IN')}</Text>}
    </View>
  );
}

export function StoryLink({ story }: { story: StoryKind }) {
  const { lang } = useLang();
  return (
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
  );
}

export function ReadAloud({ words }: { words: Explanation }) {
  const { lang } = useLang();
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => void Speech.stop(), []);

  const speak = () => {
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
      return;
    }
    const next = words.next ? [words.next] : [];
    const script = [words.title, words.subtitle, ...next, ...words.lines.map((l) => l.text)].join('. ');
    const end = () => setSpeaking(false);
    setSpeaking(true);
    Speech.speak(script, { language: SPEECH_LANG[lang], onDone: end, onStopped: end, onError: end });
  };
  return (
    <Button
      label={speaking ? t('stop', lang) : t('listen', lang)}
      variant="secondary"
      onPress={speak}
      style={{ flex: 1 }}
    />
  );
}

const styles = StyleSheet.create({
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

export const card = styles.card;
