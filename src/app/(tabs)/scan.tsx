import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { parseUpiUri } from '@/core';
import { useLang } from '@/state/lang';
import { stash } from '@/state/pending';
import { Button, Screen, text } from '@/ui/components';
import { t } from '@/ui/strings';
import { radius, space, verdictColor } from '@/ui/theme';

export default function ScanScreen() {
  const { lang } = useLang();
  const [permission, requestPermission] = useCameraPermissions();
  const [focused, setFocused] = useState(false);
  const [notUpi, setNotUpi] = useState(false);
  const locked = useRef(false);

  // Run the camera only while this tab is on screen, and re-arm the scanner each visit.
  useFocusEffect(
    useCallback(() => {
      locked.current = false;
      setNotUpi(false);
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  const onScanned = ({ data }: BarcodeScanningResult) => {
    if (locked.current) return;
    locked.current = true;
    if (!parseUpiUri(data).ok) {
      setNotUpi(true);
      return;
    }
    router.push({ pathname: '/verdict', params: { id: stash({ input: data, source: 'qr' }) } });
  };

  return (
    <Screen>
      <View style={styles.body}>
        <View style={{ gap: space.sm }}>
          <Text style={text.title} accessibilityRole="header">
            {t('scan_title', lang)}
          </Text>
          <Text style={text.muted}>{t('scan_hint', lang)}</Text>
        </View>

        {!permission ? null : !permission.granted ? (
          <View style={{ gap: space.md }}>
            <Text style={text.body}>{t('camera_needed', lang)}</Text>
            <Button label={t('allow_camera', lang)} onPress={requestPermission} />
          </View>
        ) : (
          <View style={styles.cameraBox}>
            {focused && (
              <CameraView
                style={StyleSheet.absoluteFill}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={notUpi ? undefined : onScanned}
              />
            )}
          </View>
        )}

        {notUpi && (
          <View style={{ gap: space.md }}>
            <Text style={[text.body, { color: verdictColor.cant_tell.fg }]}>{t('not_upi_qr', lang)}</Text>
            <Button
              label={t('scan_again', lang)}
              variant="secondary"
              onPress={() => {
                locked.current = false;
                setNotUpi(false);
              }}
            />
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, padding: space.md, gap: space.md, maxWidth: 640, width: '100%', alignSelf: 'center' },
  cameraBox: { width: '100%', aspectRatio: 1, borderRadius: radius.md, overflow: 'hidden', backgroundColor: '#000' },
});
