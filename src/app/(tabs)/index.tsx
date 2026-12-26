import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { notifLogEnabled } from '../../../modules/kasauti-notify';
import { useLang } from '@/state/lang';
import { stash } from '@/state/pending';
import { Button, LangSwitch, Screen, Stone, text } from '@/ui/components';
import { t } from '@/ui/strings';
import { color, font, radius, space, type } from '@/ui/theme';

export default function CheckScreen() {
  const { lang } = useLang();
  const [input, setInput] = useState('');

  const paste = async () => {
    const s = await Clipboard.getStringAsync().catch(() => '');
    if (s) setInput(s);
  };
  const go = () => {
    const value = input.trim();
    if (value) router.push({ pathname: '/verdict', params: { id: stash({ input: value, source: 'text' }) } });
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <LangSwitch />
          <View style={{ gap: space.sm }}>
            <Text style={text.display} accessibilityRole="header">
              {t('check_title', lang)}
            </Text>
            <Text style={text.muted}>{t('check_hint', lang)}</Text>
          </View>
          <Stone>
            <TextInput
              testID="check-input"
              value={input}
              onChangeText={setInput}
              placeholder={t('placeholder', lang)}
              placeholderTextColor={color.muted}
              selectionColor={color.gold}
              multiline
              autoCorrect={false}
              autoCapitalize="none"
              style={styles.input}
              textAlignVertical="top"
            />
            <View style={styles.row}>
              <Button label={t('paste', lang)} variant="secondary" onPress={paste} style={{ flex: 1 }} />
              <Button
                label={t('clear', lang)}
                variant="secondary"
                onPress={() => setInput('')}
                disabled={!input}
                style={{ flex: 1 }}
              />
            </View>
          </Stone>
          <Button testID="check-button" label={t('check', lang)} onPress={go} disabled={!input.trim()} />
          <Button label={t('got_scammed', lang)} variant="link" onPress={() => router.push('/help')} />
          {notifLogEnabled && (
            <Button label="Payment notification log (test build)" variant="link" onPress={() => router.push('/notif-log')} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, paddingTop: space.lg, gap: space.md + 4, maxWidth: 640, width: '100%', alignSelf: 'center' },
  input: {
    minHeight: 160,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.md,
    padding: space.md,
    fontFamily: font.regular,
    fontSize: type.body,
    lineHeight: 26,
    color: color.text,
    backgroundColor: color.raised,
  },
  row: { flexDirection: 'row', gap: space.sm },
});
