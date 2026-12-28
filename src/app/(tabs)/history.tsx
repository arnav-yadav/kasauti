import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { verdictTitle } from '@/core';
import { loadHistory, wipeHistory, type HistoryItem } from '@/state/history';
import { useLang } from '@/state/lang';
import { Button, Screen, VerdictBadge, text, useTwoTap } from '@/ui/components';
import { checkedAt, SOURCE_LABEL, t } from '@/ui/strings';
import { color, font, radius, space } from '@/ui/theme';

export default function HistoryScreen() {
  const { lang } = useLang();
  // null until storage has been read, so "No checks yet" never flashes before the list.
  const [items, setItems] = useState<HistoryItem[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadHistory()
        .then(setItems)
        .catch(() => setItems((prev) => prev ?? []));
    }, []),
  );

  const wipe = useTwoTap(() => {
    wipeHistory().then(() => setItems([]));
  });

  return (
    <Screen>
      <FlatList
        data={items ?? []}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.body}
        style={{ backgroundColor: color.bg }}
        ListHeaderComponent={
          <View style={{ gap: space.sm, marginBottom: space.sm }}>
            <Text style={text.display} accessibilityRole="header">
              {t('history_title', lang)}
            </Text>
            <Text style={text.muted}>{t('history_note', lang)}</Text>
          </View>
        }
        ListEmptyComponent={items ? <Text style={text.body}>{t('history_empty', lang)}</Text> : undefined}
        renderItem={({ item }) => (
          <Pressable
            testID={`history-${item.id}`}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/past', params: { id: item.id } })}
            style={({ pressed }) => [styles.row, pressed && { backgroundColor: color.raised }]}>
            <View style={styles.rowTop}>
              <VerdictBadge kind={item.kind} doubt={item.doubt} title={verdictTitle(item, lang)} size="small" />
              <Text style={styles.chevron} accessibilityElementsHidden>
                ›
              </Text>
            </View>
            <View style={styles.rowMain}>
              <Text style={[text.mono, { flex: 1, color: color.text }]} numberOfLines={2}>
                {item.payees.length ? item.payees.join(', ') : t(SOURCE_LABEL[item.source] ?? 'from_text', lang)}
              </Text>
              {item.amount !== undefined && (
                <Text style={[text.mono, styles.amount]}>₹{item.amount.toLocaleString('en-IN')}</Text>
              )}
            </View>
            <Text style={text.muted}>
              {t(SOURCE_LABEL[item.source] ?? 'from_text', lang)} · {checkedAt(item.at, lang)}
            </Text>
          </Pressable>
        )}
        ListFooterComponent={
          items?.length ? (
            <Button
              label={wipe.armed ? t('wipe_confirm', lang) : t('wipe', lang)}
              variant="secondary"
              onPress={wipe.tap}
              style={{ marginTop: space.md }}
            />
          ) : undefined
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.sm, maxWidth: 640, width: '100%', alignSelf: 'center' },
  row: {
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.border,
    backgroundColor: color.surface,
  },
  rowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chevron: { fontFamily: font.regular, fontSize: 24, lineHeight: 28, color: color.goldLight },
  rowMain: { flexDirection: 'row', alignItems: 'baseline', gap: space.md },
  amount: { fontFamily: font.monoSemibold, color: color.text, fontVariant: ['tabular-nums'] },
});
