// Owner-only test screen for the logging stage of payment alerts (docs/PLAN.md, M2 step 3).
// It exists only in builds made with the `logging` EAS profile, so its copy is English only.
import * as Sharing from 'expo-sharing';
import { Redirect, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppState, FlatList, StyleSheet, Text, View } from 'react-native';

import {
  clearLog,
  exportLog,
  getLog,
  getStatus,
  notifLogEnabled,
  openAccessSettings,
  requestRebind,
  setLogging,
  type LogEntry,
  type NotifyStatus,
} from '../../modules/kasauti-notify';
import { Button, Screen, Stone, text, useTwoTap } from '@/ui/components';
import { color, space } from '@/ui/theme';

function ago(ms: number) {
  if (!ms) return 'never';
  const min = Math.round((Date.now() - ms) / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  return h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago`;
}

export default function NotifLogScreen() {
  const [status, setStatus] = useState<NotifyStatus | null>(null);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [problem, setProblem] = useState('');

  const refresh = useCallback(async () => {
    try {
      setStatus(getStatus());
      setEntries(await getLog());
      setProblem('');
    } catch (e) {
      setProblem(String(e));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!notifLogEnabled) return;
      try {
        requestRebind();
      } catch {}
      refresh();
      // Coming back from Android's settings page should show the new access state.
      const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
      return () => sub.remove();
    }, [refresh]),
  );

  const clear = useTwoTap(() => {
    clearLog().then(refresh, (e) => setProblem(String(e)));
  });

  if (!notifLogEnabled) return <Redirect href="/" />;

  const other = (() => {
    try {
      return Object.entries(JSON.parse(status?.otherApps ?? '{}') as Record<string, number>)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8);
    } catch {
      return [];
    }
  })();

  const header = (
    <View style={styles.head}>
      <Text style={text.title} accessibilityRole="header">
        Payment notification log
      </Text>
      <Text style={text.body}>
        Test build only. While logging is on, Kasauti saves the full text of notifications from Google Pay, PhonePe,
        Paytm, BHIM, CRED, Amazon Pay, and bank senders in Messages. It stays on this phone until you export or clear
        it.
      </Text>
      <Stone style={styles.card}>
        <Row label="Notification access" value={status?.granted ? 'Granted' : 'Not granted'} />
        <Row label="Logging" value={status?.logging ? 'On' : 'Off'} />
        <Row label="Last payment notification" value={ago(status?.lastSeenAt ?? 0)} />
        <Row label="Listener connected" value={ago(status?.connectedAt ?? 0)} />
        <Row label="Saved" value={String(status?.entries ?? 0)} />
        <Row label="SMS dropped (not a bank sender)" value={String(status?.droppedSms ?? 0)} />
      </Stone>
      {!status?.granted && (
        <Text style={text.muted}>
          On the Realme: also turn on Allow auto-launch and Allow background activity, and turn off Optimise battery
          use, in Settings › Battery › App battery management › Kasauti.
        </Text>
      )}
      <Button
        label={status?.granted ? 'Notification access settings' : 'Grant notification access'}
        variant={status?.granted ? 'secondary' : 'primary'}
        onPress={() => openAccessSettings()}
      />
      <Button
        label={status?.logging ? 'Stop logging' : 'Start logging'}
        variant={status?.granted && !status?.logging ? 'primary' : 'secondary'}
        disabled={!status?.granted && !status?.logging}
        onPress={() => {
          setLogging(!status?.logging);
          refresh();
        }}
      />
      <Button
        label="Export log"
        variant="secondary"
        disabled={!entries.length}
        onPress={async () => {
          try {
            const uri = await exportLog();
            await Sharing.shareAsync(uri, { mimeType: 'application/json', dialogTitle: 'Export notification log' });
          } catch (e) {
            setProblem(String(e));
          }
        }}
      />
      <Button
        label={clear.armed ? 'Tap again to delete the log' : 'Clear log'}
        variant="secondary"
        disabled={!entries.length && !status?.droppedSms}
        onPress={clear.tap}
      />
      <Button label="Refresh" variant="link" onPress={refresh} />
      {!!problem && <Text style={[text.muted, { color: color.goldLight }]}>{problem}</Text>}
      {!!other.length && (
        <Text style={text.muted}>
          Other apps that posted (names only, not read):{'\n'}
          {other.map(([p, n]) => `${p} ×${n}`).join('\n')}
        </Text>
      )}
      <Text style={text.label}>{entries.length ? 'Newest first' : 'Nothing saved yet'}</Text>
    </View>
  );

  return (
    <Screen>
      <FlatList
        data={entries}
        keyExtractor={(e, i) => `${e.at}-${i}`}
        ListHeaderComponent={header}
        contentContainerStyle={styles.body}
        renderItem={({ item }) => (
          <Stone style={styles.entry}>
            <Text style={text.label}>
              {new Date(item.at).toLocaleString()} · {item.app ?? item.pkg}
              {item.category ? ` · ${item.category}` : ''}
            </Text>
            {!!item.title && <Text style={text.strong}>{item.title}</Text>}
            {[item.text, item.bigText !== item.text ? item.bigText : null, item.lines, item.subText]
              .filter(Boolean)
              .map((s, i) => (
                <Text key={i} style={text.mono} selectable>
                  {s}
                </Text>
              ))}
          </Stone>
        )}
      />
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={[text.muted, { flex: 1 }]}>{label}</Text>
      <Text style={text.strong}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.sm, maxWidth: 640, width: '100%', alignSelf: 'center' },
  head: { gap: space.md, marginBottom: space.sm },
  card: { padding: space.md, gap: space.sm },
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  entry: { padding: space.md, gap: space.xs },
});
