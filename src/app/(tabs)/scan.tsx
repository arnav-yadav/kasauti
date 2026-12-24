import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { parseUpiUri } from '@/core';
import { useLang } from '@/state/lang';
import { stash } from '@/state/pending';
import { Button, Screen, text } from '@/ui/components';
import { t } from '@/ui/strings';
import { color, radius, space, verdictColor } from '@/ui/theme';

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
          <Text style={text.display} accessibilityRole="header">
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
            <Viewfinder />
          </View>
        )}

        {permission?.granted && <Text style={text.muted}>{t('camera_local', lang)}</Text>}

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

/** Gold corner brackets and a streak that sweeps the frame. Static when reduce-motion is on. */
function Viewfinder() {
  const [sweep] = useState(() => new Animated.Value(0.5));
  const [box, setBox] = useState(0);
  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then((reduced) => {
        if (reduced) return;
        sweep.setValue(0);
        loop = Animated.loop(
          Animated.sequence([
            Animated.timing(sweep, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
            Animated.timing(sweep, { toValue: 0, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          ]),
        );
        loop.start();
      })
      .catch(() => {});
    return () => loop?.stop();
  }, [sweep]);
  const translateY = sweep.interpolate({ inputRange: [0, 1], outputRange: [0, Math.max(box - 2, 0)] });
  return (
    <View
      pointerEvents="none"
      style={styles.finder}
      onLayout={(e) => setBox(e.nativeEvent.layout.height)}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <View style={[styles.corner, { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3 }]} />
      <View style={[styles.corner, { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3 }]} />
      <View style={[styles.corner, { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3 }]} />
      <View style={[styles.corner, { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3 }]} />
      <Animated.View style={[styles.sweep, { transform: [{ translateY }] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, padding: space.md, gap: space.md, maxWidth: 640, width: '100%', alignSelf: 'center' },
  cameraBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.border,
  },
  finder: { position: 'absolute', top: '17%', left: '17%', right: '17%', bottom: '17%' },
  corner: { position: 'absolute', width: 32, height: 32, borderColor: color.gold },
  sweep: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    height: 2,
    backgroundColor: color.goldLight,
    shadowColor: color.gold,
    shadowOpacity: 0.8,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
});
