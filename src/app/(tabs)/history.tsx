import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { VERDICT_COPY, type Lang } from '@/core';
import { loadHistory, wipeHistory, type HistoryItem } from '@/state/history';
import { useLang } from '@/state/lang';
import { Button, Screen, VerdictBadge, text, useTwoTap } from '@/ui/components';
import { t } from '@/ui/strings';
import { color, radius, space } from '@/ui/theme';

const LOCALE: Record<Lang, string> = { en: 'en-IN', hinglish: 'en-IN', hi: 'hi-IN' };

export default function HistoryScreen() {
  const { lang } = useLang();
  const [items, setItems] = useState<HistoryItem[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadHistory().then(setItems);
    }, []),
  );

  const wipe = useTwoTap(() => {
    wipeHistory().then(() => setItems([]));
  });

  return (
    <Screen>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.body}
        ListHeaderComponent={
          <View style={{ gap: space.sm, marginBottom: space.sm }}>
            <Text style={text.title} accessibilityRole="header">
              {t('history_title', lang)}
            </Text>
            <Text style={text.muted}>{t('history_note', lang)}</Text>
          </View>
        }
        ListEmptyComponent={<Text style={text.body}>{t('history_empty', lang)}</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <VerdictBadge kind={item.kind} title={VERDICT_COPY[`${item.kind}_title`][lang]} size="small" />
            <Text style={text.body} numberOfLines={2}>
              {item.payees.length ? item.payees.join(', ') : t(item.source === 'qr' ? 'from_qr' : 'from_text', lang)}
              {item.amount !== undefined ? `  ₹${item.amount.toLocaleString('en-IN')}` : ''}
            </Text>
            <Text style={text.muted}>
              {t(item.source === 'qr' ? 'from_qr' : 'from_text', lang)} ·{' '}
              {new Date(item.at).toLocaleString(LOCALE[lang], { dateStyle: 'medium', timeStyle: 'short' })}
            </Text>
          </View>
        )}
        ListFooterComponent={
          items.length ? (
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
  row: { gap: space.xs, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: color.border },
});
