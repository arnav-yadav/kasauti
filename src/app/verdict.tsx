import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { askFamilyText, checkWithJourney, explain } from '@/core';
import { addHistory, loadHistory, toItem, type HistoryItem } from '@/state/history';
import { useLang } from '@/state/lang';
import { markSaved, peek } from '@/state/pending';
import { AskFamily } from '@/ui/ask-family';
import { Button, HoldButton, Screen, text } from '@/ui/components';
import { storyFor } from '@/ui/stories';
import { LINKS, t } from '@/ui/strings';
import { space, verdictColor } from '@/ui/theme';
import { card, Payee, ReadAloud, StoryLink, VerdictView } from '@/ui/verdict-view';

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
  const ask = askFamilyText(verdict, lang);
  const mustHold = verdict.kind === 'likely_scam' || verdict.doubt === 'warnings';
  const story = verdict.kind === 'likely_scam' ? storyFor(verdict.reasons) : undefined;
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.body}>
        <VerdictView kind={verdict.kind} doubt={verdict.doubt} words={words}>
          {p && <Payee name={p.payeeName} ids={[p.payee.id]} amount={p.amount} />}
        </VerdictView>

        {ask && <AskFamily message={ask} />}
        {verdict.doubt === 'nothing' && <Text style={text.strong}>{t('not_sure_call', lang)}</Text>}

        {quotedNumbers(verdict.reasons).length > 0 && (
          <View style={card} testID="reg-numbers">
            <Text style={text.label}>{t('reg_label', lang)}</Text>
            {quotedNumbers(verdict.reasons).map((n) => (
              <RegNumber key={n} number={n} />
            ))}
            <Text style={text.muted}>{t('reg_hint', lang)}</Text>
          </View>
        )}

        {story && <StoryLink story={story} />}

        <View style={styles.row}>
          <ReadAloud words={words} />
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
  row: { flexDirection: 'row', gap: space.sm },
});
