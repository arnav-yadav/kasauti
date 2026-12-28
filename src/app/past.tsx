import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { explainPast } from '@/core';
import { loadHistory, type HistoryItem } from '@/state/history';
import { useLang } from '@/state/lang';
import { Button, Screen, text } from '@/ui/components';
import { storyFor } from '@/ui/stories';
import { checkedAt, LINKS, SOURCE_LABEL, t } from '@/ui/strings';
import { space } from '@/ui/theme';
import { Payee, ReadAloud, StoryLink, VerdictView } from '@/ui/verdict-view';

/**
 * A check reopened from History, shown as it was judged then. The message and payment link were
 * never saved, so it can't be quoted, judged again or paid from here.
 */
export default function PastScreen() {
  const { lang } = useLang();
  const { id } = useLocalSearchParams<{ id?: string }>();
  // undefined until storage has been read; null when the check has expired or been deleted.
  const [item, setItem] = useState<HistoryItem | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    loadHistory()
      .then((h) => live && setItem(h.find((i) => i.id === id) ?? null))
      .catch(() => live && setItem(null));
    return () => {
      live = false;
    };
  }, [id]);

  if (item === undefined) return <Screen>{null}</Screen>;
  if (item === null) {
    return (
      <Screen>
        <View style={styles.body}>
          <Text style={text.body}>{t('past_gone', lang)}</Text>
          <Button label={t('back_to_history', lang)} onPress={() => router.dismissTo('/history')} />
        </View>
      </Screen>
    );
  }

  const words = explainPast(item, lang);
  const story = item.kind === 'likely_scam' ? storyFor(item.reasons.map((key) => ({ key }))) : undefined;
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={text.muted}>
          {t(SOURCE_LABEL[item.source] ?? 'from_text', lang)} · {checkedAt(item.at, lang)}
        </Text>
        <VerdictView kind={item.kind} doubt={item.doubt} words={words}>
          {item.payees.length > 0 && <Payee ids={item.payees} amount={item.amount} />}
        </VerdictView>
        {story && <StoryLink story={story} />}
        <View style={styles.row}>
          <ReadAloud words={words} />
          <Button
            label={t('sebi_check', lang)}
            variant="secondary"
            onPress={() => Linking.openURL(LINKS.sebiCheck).catch(() => {})}
            style={{ flex: 1 }}
          />
        </View>
        {item.kind === 'likely_scam' && (
          <Button label={t('got_scammed', lang)} variant="link" onPress={() => router.push('/help')} />
        )}
        <Text style={text.muted}>{t('past_note', lang)}</Text>
        <Text style={[text.muted, { fontSize: 13, lineHeight: 19 }]}>{t('disclaimer', lang)}</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.md, maxWidth: 640, width: '100%', alignSelf: 'center' },
  row: { flexDirection: 'row', gap: space.sm },
});
