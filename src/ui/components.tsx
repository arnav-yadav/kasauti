import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { LANGS, type VerdictKind } from '@/core';
import { useLang } from '@/state/lang';

import { LANG_LABEL, t } from './strings';
import { color, minTap, radius, space, type, verdictColor } from './theme';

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
  style?: ViewStyle;
}) {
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
        pressed && styles.pressed,
        style,
      ]}>
      <Text style={[styles.buttonText, variant === 'primary' ? styles.onAccent : styles.onSurface]}>{label}</Text>
    </Pressable>
  );
}

/**
 * Press and hold to confirm. Used to continue past a "Likely scam" verdict.
 * The bar fills over `ms`; letting go early resets it.
 */
export function HoldButton({ label, onConfirm, ms = 3000 }: { label: string; onConfirm: () => void; ms?: number }) {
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
      style={[styles.button, styles.secondary, styles.hold]}>
      <Animated.View style={[styles.holdFill, { width }]} />
      <Text style={[styles.buttonText, styles.onSurface]}>{label}</Text>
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
          <Text style={[styles.segmentText, l === lang && styles.onAccent]}>{LANG_LABEL[l]}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Colour + icon + words, always together. */
export function VerdictBadge({ kind, title, size = 'large' }: { kind: VerdictKind; title: string; size?: 'large' | 'small' }) {
  const c = verdictColor[kind];
  const small = size === 'small';
  return (
    <View style={[styles.badge, { backgroundColor: c.bg, borderColor: c.fg }, small && styles.badgeSmall]}>
      <View style={[styles.badgeIcon, { backgroundColor: c.fg }, small && styles.badgeIconSmall]}>
        <Text style={[styles.badgeIconText, small && { fontSize: type.small }]} accessibilityElementsHidden>
          {c.icon}
        </Text>
      </View>
      <Text style={[small ? styles.badgeTextSmall : styles.badgeText, { color: c.fg }]}>{title}</Text>
    </View>
  );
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
  display: { fontSize: type.display, fontWeight: '700', color: color.text },
  title: { fontSize: type.title, fontWeight: '700', color: color.text },
  body: { fontSize: type.body, lineHeight: 24, color: color.text },
  muted: { fontSize: type.small, lineHeight: 21, color: color.muted },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  button: {
    minHeight: minTap,
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: color.accent },
  secondary: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border },
  link: { backgroundColor: 'transparent', paddingHorizontal: 0, alignItems: 'flex-start' },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
  buttonText: { fontSize: type.body, fontWeight: '600' },
  onAccent: { color: color.onAccent },
  onSurface: { color: color.text },
  hold: { overflow: 'hidden' },
  holdFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: verdictColor.likely_scam.bg },
  segment: { flexDirection: 'row', backgroundColor: color.surface, borderRadius: radius.md, padding: space.xs },
  segmentItem: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm },
  segmentOn: { backgroundColor: color.accent },
  segmentText: { fontSize: type.small, fontWeight: '600', color: color.text },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  badgeSmall: { padding: space.sm, gap: space.sm, borderWidth: 1, alignSelf: 'flex-start' },
  badgeIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  badgeIconSmall: { width: 24, height: 24, borderRadius: 12 },
  badgeIconText: { color: '#FFFFFF', fontSize: type.title, fontWeight: '700' },
  badgeText: { fontSize: type.title, fontWeight: '700', flexShrink: 1 },
  badgeTextSmall: { fontSize: type.small, fontWeight: '700' },
});
