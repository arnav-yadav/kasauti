import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { LANGS, type Doubt, type VerdictKind } from '@/core';
import { useLang } from '@/state/lang';

import { LANG_LABEL, t } from './strings';
import { color, font, minTap, pressDepth, radius, space, type, verdictColor } from './theme';

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then((r) => live && setReduced(r))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', setReduced);
    return () => {
      live = false;
      sub?.remove();
    };
  }, []);
  return reduced;
}

/**
 * primary: gold face on a hard gold edge; it sinks onto the edge when pressed.
 * Used only where the thumb commits (Check, Open UPI app, call 1930).
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  style,
  testID,
}: {
  testID?: string;
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'link';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  if (variant === 'primary') {
    return (
      <View style={[styles.pressWrap, style]}>
        {!disabled && <View style={styles.pressEdge} />}
        <Pressable
          testID={testID}
          accessibilityRole="button"
          accessibilityState={{ disabled: !!disabled }}
          disabled={disabled}
          onPress={onPress}
          style={({ pressed }) => [
            styles.button,
            styles.primary,
            disabled && styles.primaryOff,
            pressed && { transform: [{ translateX: pressDepth }, { translateY: pressDepth }] },
          ]}>
          <Text style={[styles.buttonText, { color: disabled ? color.muted : color.onGold }]}>{label}</Text>
        </Pressable>
      </View>
    );
  }
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        disabled && styles.disabled,
        pressed && (variant === 'link' ? { opacity: 0.6 } : { backgroundColor: color.border }),
        style,
      ]}>
      <Text style={[styles.buttonText, variant === 'link' ? styles.linkText : { color: color.text }]}>{label}</Text>
    </Pressable>
  );
}

/**
 * Press and hold to confirm. Used to continue past a "Likely scam" verdict (red) or warning signs (amber).
 * The bar fills over `ms`; letting go early drains it.
 */
export function HoldButton({
  label,
  onConfirm,
  tint = verdictColor.likely_scam.fg,
  ms = 3000,
}: {
  label: string;
  onConfirm: () => void;
  tint?: string;
  ms?: number;
}) {
  const [progress] = useState(() => new Animated.Value(0));
  const anim = useRef<Animated.CompositeAnimation | null>(null);

  const start = () => {
    anim.current = Animated.timing(progress, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: false });
    anim.current.start(({ finished }) => {
      if (finished) {
        progress.setValue(0);
        onConfirm();
      }
    });
  };
  const cancel = () => {
    anim.current?.stop();
    Animated.timing(progress, { toValue: 0, duration: 150, useNativeDriver: false }).start();
  };

  const width = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={label}
      onPressIn={start}
      onPressOut={cancel}
      style={[styles.button, styles.hold, { borderColor: tint }]}>
      <Animated.View style={[styles.holdFill, { width, backgroundColor: tint }]} />
      <Text style={[styles.buttonText, { color: tint }]}>{label}</Text>
    </Pressable>
  );
}

export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <View style={styles.segment} accessibilityRole="radiogroup" accessibilityLabel={t('language', lang)}>
      {LANGS.map((l) => (
        <Pressable
          key={l}
          accessibilityRole="radio"
          accessibilityState={{ selected: l === lang }}
          onPress={() => setLang(l)}
          style={[styles.segmentItem, l === lang && styles.segmentOn]}>
          <Text style={[styles.segmentText, l === lang && { color: color.goldLight }]}>{LANG_LABEL[l]}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** The hallmark stamp: colour + icon + words, always together. Lands with a small press on first show. */
export function VerdictBadge({
  kind,
  doubt,
  title,
  size = 'large',
}: {
  kind: VerdictKind;
  doubt?: Doubt;
  title: string;
  size?: 'large' | 'small';
}) {
  const c = verdictColor[kind];
  const small = size === 'small';
  const reduced = useReducedMotion();
  const [land] = useState(() => new Animated.Value(small ? 1 : 0));

  useEffect(() => {
    if (small) return;
    if (reduced) {
      land.setValue(1);
      return;
    }
    Animated.spring(land, { toValue: 1, friction: 5, tension: 120, delay: 250, useNativeDriver: true }).start();
  }, [land, small, reduced]);

  const scale = land.interpolate({ inputRange: [0, 1], outputRange: [1.35, 1] });
  return (
    <Animated.View
      style={[
        styles.stamp,
        { borderColor: c.fg },
        small && styles.stampSmall,
        !small && { opacity: land, transform: [{ scale }] },
      ]}>
      <View style={[styles.stampCell, small && styles.stampCellSmall]}>
        <View style={[styles.stampIcon, { backgroundColor: c.fg }, small && styles.stampIconSmall]}>
          <Text style={[styles.stampGlyph, { color: c.onFg }, small && { fontSize: 11 }]} accessibilityElementsHidden>
            {doubt && doubt !== 'warnings' ? '?' : c.icon}
          </Text>
        </View>
      </View>
      <Text
        style={[
          styles.stampText,
          { color: c.fg, borderLeftColor: c.fg },
          small && styles.stampTextSmall,
        ]}>
        {title}
      </Text>
    </Animated.View>
  );
}

/** The gold streak a touchstone leaves. Draws once from left to right. */
export function Streak({ tint = color.gold, broken = false }: { tint?: string; broken?: boolean }) {
  const reduced = useReducedMotion();
  const [draw] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) {
      draw.setValue(1);
      return;
    }
    Animated.timing(draw, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [draw, reduced]);
  const width = draw.interpolate({ inputRange: [0, 1], outputRange: ['0%', broken ? '62%' : '88%'] });
  return (
    <View style={styles.streakTrack} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[styles.streak, { width, backgroundColor: tint }]} />
      {broken && <View style={[styles.streakTail, { backgroundColor: tint }]} />}
    </View>
  );
}

/** The stone: where the app passes judgement. */
export function Stone({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.stone, style]}>{children}</View>;
}

export function Screen({ children }: { children: ReactNode }) {
  return <View style={styles.screen}>{children}</View>;
}

/** Shows a confirm state for a few seconds; a second tap within that time runs the action. */
export function useTwoTap(action: () => void, ms = 4000) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), ms);
    return () => clearTimeout(id);
  }, [armed, ms]);
  return {
    armed,
    tap: () => {
      if (armed) {
        setArmed(false);
        action();
      } else setArmed(true);
    },
  };
}

export const text = StyleSheet.create({
  display: { fontFamily: font.semibold, fontSize: type.display, lineHeight: 36, color: color.text, letterSpacing: -0.4 },
  title: { fontFamily: font.semibold, fontSize: type.title, lineHeight: 30, color: color.text, letterSpacing: -0.2 },
  body: { fontFamily: font.regular, fontSize: type.body, lineHeight: 26, color: color.body },
  strong: { fontFamily: font.semibold, fontSize: type.body, lineHeight: 26, color: color.text },
  muted: { fontFamily: font.regular, fontSize: type.small, lineHeight: 22, color: color.muted },
  label: { fontFamily: font.semibold, fontSize: type.caption, lineHeight: 18, color: color.muted },
  mono: { fontFamily: font.mono, fontSize: type.small, lineHeight: 22, color: color.body },
  money: { fontFamily: font.monoSemibold, fontSize: type.title, lineHeight: 30, color: color.text, fontVariant: ['tabular-nums'] },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  button: {
    minHeight: minTap,
    paddingHorizontal: space.md,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressWrap: { marginRight: pressDepth, marginBottom: pressDepth },
  pressEdge: {
    position: 'absolute',
    top: pressDepth,
    left: pressDepth,
    right: -pressDepth,
    bottom: -pressDepth,
    borderRadius: radius.sm,
    backgroundColor: color.goldEdge,
  },
  primary: { backgroundColor: color.gold, minHeight: 54 },
  primaryOff: { backgroundColor: color.raised, borderWidth: 1, borderColor: color.border },
  secondary: { backgroundColor: color.raised, borderWidth: 1, borderColor: color.border },
  link: { backgroundColor: 'transparent', paddingHorizontal: 0, alignItems: 'flex-start' },
  disabled: { opacity: 0.35 },
  buttonText: { fontFamily: font.semibold, fontSize: type.body },
  linkText: { color: color.goldLight, textDecorationLine: 'underline' },
  hold: { overflow: 'hidden', borderWidth: 1.5, backgroundColor: 'transparent' },
  holdFill: { position: 'absolute', left: 0, top: 0, bottom: 0, opacity: 0.22 },
  segment: {
    flexDirection: 'row',
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.md,
    padding: space.xs,
  },
  segmentItem: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm },
  segmentOn: { backgroundColor: color.raised, borderBottomWidth: 2, borderBottomColor: color.gold },
  segmentText: { fontFamily: font.semibold, fontSize: type.small, color: color.muted },
  stamp: { flexDirection: 'row', alignSelf: 'flex-start', borderWidth: 1.5, borderRadius: 3 },
  stampSmall: { borderWidth: 1 },
  stampCell: { paddingHorizontal: 10, paddingVertical: 8, justifyContent: 'center' },
  stampCellSmall: { paddingHorizontal: 6, paddingVertical: 4 },
  stampIcon: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  stampIconSmall: { width: 14, height: 14 },
  stampGlyph: { fontFamily: font.semibold, fontSize: 14, lineHeight: 18 },
  stampText: {
    fontFamily: font.semibold,
    fontSize: type.body,
    lineHeight: 22,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderLeftWidth: 1.5,
    flexShrink: 1,
  },
  stampTextSmall: { fontSize: type.caption, lineHeight: 16, paddingHorizontal: 8, paddingVertical: 4, borderLeftWidth: 1 },
  streakTrack: { height: 10, flexDirection: 'row', alignItems: 'center', gap: 6, transform: [{ rotate: '-2deg' }] },
  streak: { height: 8, borderRadius: 4, opacity: 0.95 },
  streakTail: { width: 24, height: 8, borderRadius: 4, opacity: 0.3 },
  stone: {
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.md,
    padding: space.md + 2,
    gap: space.md - 4,
  },
});
