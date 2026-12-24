import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

import type { Lang } from '@/core';
import { useLang } from '@/state/lang';
import { Button, Screen, Stone, text } from '@/ui/components';
import { STORIES, STORY_NAME, isStoryKind, type StoryCard } from '@/ui/stories';
import { t } from '@/ui/strings';
import { color, font, radius, space } from '@/ui/theme';

export default function StoryScreen() {
  const { lang } = useLang();
  const { kind } = useLocalSearchParams<{ kind?: string }>();
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const pager = useRef<ScrollViewInstance>(null);

  if (!isStoryKind(kind)) {
    return (
      <Screen>
        <View style={styles.pad}>
          <Button label={t('back_to_check', lang)} onPress={() => router.replace('/')} />
        </View>
      </Screen>
    );
  }
  const cards = STORIES[kind];
  const last = index === cards.length - 1;

  const go = (i: number) => {
    const next = Math.max(0, Math.min(cards.length - 1, i));
    setIndex(next);
    pager.current?.scrollTo({ x: next * width, animated: true });
  };
  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width) setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <Screen>
      <View style={styles.pad}>
        <View style={styles.bars} accessibilityLabel={`${index + 1} / ${cards.length}`}>
          {cards.map((_, i) => (
            <View key={i} style={[styles.bar, i <= index && { backgroundColor: color.gold }]} />
          ))}
        </View>
        <Text style={text.label}>{STORY_NAME[kind][lang]}</Text>
      </View>

      <View style={{ flex: 1 }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <ScrollView
            ref={pager}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onScrollEnd}>
            {cards.map((c, i) => (
              <View key={i} style={{ width, paddingHorizontal: space.md }}>
                <Card card={c} step={`${i + 1} / ${cards.length}`} lang={lang} />
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      <View style={[styles.pad, styles.nav]}>
        <Button
          label={t('story_back', lang)}
          variant="secondary"
          disabled={index === 0}
          onPress={() => go(index - 1)}
          style={{ flex: 1 }}
        />
        <Button
          testID="story-next"
          label={last ? t('story_done', lang) : t('story_next', lang)}
          variant="secondary"
          onPress={() => (last ? router.back() : go(index + 1))}
          style={{ flex: 1 }}
        />
      </View>
    </Screen>
  );
}

function Card({ card, step, lang }: { card: StoryCard; step: string; lang: Lang }) {
  const ex = card.exhibit;
  return (
    <Stone style={{ gap: space.md }}>
      <Text style={[text.mono, { color: color.muted, fontSize: 13 }]}>{step}</Text>
      {ex && (
        <View style={styles.exhibit} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={[text.muted, { fontSize: 13 }]}>{ex.label[lang]}</Text>
          <Text style={styles.exBig} numberOfLines={1} adjustsFontSizeToFit>
            {ex.big}
          </Text>
          {ex.sub && <Text style={styles.exSub}>{ex.sub}</Text>}
          <Text style={styles.exTag}>{ex.tag[lang]}</Text>
        </View>
      )}
      <Text style={text.display} accessibilityRole="header">
        {card.title[lang]}
      </Text>
      <Text style={text.body}>{card.body[lang]}</Text>
    </Stone>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: space.md, paddingVertical: space.md, gap: space.sm + 4 },
  bars: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: color.border },
  nav: { flexDirection: 'row', gap: space.sm, paddingBottom: space.lg },
  exhibit: {
    backgroundColor: color.raised,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.md,
    padding: space.md,
    gap: 4,
  },
  exBig: { fontFamily: font.monoSemibold, fontSize: 28, lineHeight: 36, color: color.text, fontVariant: ['tabular-nums'] },
  exSub: { fontFamily: font.mono, fontSize: 15, color: color.body },
  exTag: {
    alignSelf: 'flex-start',
    marginTop: 6,
    fontFamily: font.monoSemibold,
    fontSize: 12,
    color: color.onGold,
    backgroundColor: color.goldLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
    overflow: 'hidden',
  },
});
