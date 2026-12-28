/**
 * Tab icons drawn with plain views in Stone's square geometry. expo-symbols would add a 1 MB font
 * on Android and web, and the icons would appear only once it loads.
 */
import { StyleSheet, View, type ColorValue } from 'react-native';

export type TabIconName = 'check' | 'scan' | 'history';

const W = 2;

export function TabIcon({ name, tint }: { name: TabIconName; tint: ColorValue }) {
  const line = { borderColor: tint };
  const fill = { backgroundColor: tint };
  return (
    <View style={styles.box} testID={`tab-icon-${name}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {name === 'scan' ? (
        <>
          <View style={[styles.corner, line, { top: 0, left: 0, borderTopWidth: W, borderLeftWidth: W }]} />
          <View style={[styles.corner, line, { top: 0, right: 0, borderTopWidth: W, borderRightWidth: W }]} />
          <View style={[styles.corner, line, { bottom: 0, left: 0, borderBottomWidth: W, borderLeftWidth: W }]} />
          <View style={[styles.corner, line, { bottom: 0, right: 0, borderBottomWidth: W, borderRightWidth: W }]} />
          <View style={[styles.scanDot, fill]} />
        </>
      ) : (
        <View style={[styles.frame, line]} />
      )}
      {name === 'check' && <View style={[styles.tick, line]} />}
      {name === 'history' && (
        <>
          <View style={[styles.hand, fill, { left: 9, top: 5, width: W, height: 7 }]} />
          <View style={[styles.hand, fill, { left: 9, top: 10, width: 6, height: W }]} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 20, height: 20 },
  frame: { ...StyleSheet.absoluteFill, borderWidth: W, borderRadius: 3 },
  corner: { position: 'absolute', width: 7, height: 7 },
  scanDot: { position: 'absolute', left: 7, top: 7, width: 6, height: 6 },
  tick: {
    position: 'absolute',
    left: 7,
    top: 4,
    width: 6,
    height: 10,
    borderRightWidth: W,
    borderBottomWidth: W,
    transform: [{ rotate: '45deg' }],
  },
  hand: { position: 'absolute' },
});
