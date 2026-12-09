import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { font, palette, radii, shadows, spacing, type } from '../lib/theme';

/** Warm aurora ground used behind every screen. */
export function Aurora({ children }: { children: React.ReactNode }) {
  return (
    <LinearGradient colors={[...palette.aurora]} style={styles.flex}>
      {children}
    </LinearGradient>
  );
}

/** Staggered entrance: cards rise in with a spring, one after another. */
export function Entrance({ index = 0, children, style }: { index?: number; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 10) * 70).springify().damping(18)} style={style}>
      {children}
    </Animated.View>
  );
}

/** Pressable with a spring squash and a light haptic, the house button feel. */
export function SpringPress({
  onPress,
  children,
  style,
  disabled,
  accessibilityLabel,
}: {
  onPress?: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
        onPress?.();
      }}
      onPressIn={() => {
        scale.value = withSpring(0.96, { damping: 16, stiffness: 320 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 14, stiffness: 260 });
      }}
    >
      <Animated.View style={[aStyle, style, disabled ? styles.disabled : null]}>{children}</Animated.View>
    </Pressable>
  );
}

export function PrimaryButton({
  label,
  onPress,
  busy,
  disabled,
  icon,
}: {
  label: string;
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <SpringPress onPress={onPress} disabled={disabled || busy} accessibilityLabel={label}>
      <LinearGradient
        colors={[palette.amberBright, palette.amber]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.primaryBtn, shadows.glow]}
      >
        {busy ? (
          <Dots />
        ) : (
          <>
            {icon ? <Ionicons name={icon} size={19} color="#FFF8EA" /> : null}
            <Text style={styles.primaryBtnText}>{label}</Text>
          </>
        )}
      </LinearGradient>
    </SpringPress>
  );
}

export function GhostButton({ label, onPress, icon }: { label: string; onPress: () => void; icon?: keyof typeof Ionicons.glyphMap }) {
  return (
    <SpringPress onPress={onPress} accessibilityLabel={label}>
      <View style={styles.ghostBtn}>
        {icon ? <Ionicons name={icon} size={17} color={palette.amberDeep} /> : null}
        <Text style={styles.ghostBtnText}>{label}</Text>
      </View>
    </SpringPress>
  );
}

/** Three bouncing dots, the loading voice of the app. */
export function Dots({ color = '#FFF8EA' }: { color?: string }) {
  return (
    <View style={styles.dotsRow}>
      {[0, 1, 2].map((i) => (
        <Dot key={i} index={i} color={color} />
      ))}
    </View>
  );
}

function Dot({ index, color }: { index: number; color: string }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 260 + index * 40 }),
        withTiming(0, { duration: 260 + index * 40 }),
      ),
      -1,
      true,
    );
  }, [index, y]);
  const aStyle = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={[styles.dot, { backgroundColor: color }, aStyle]} />;
}

/** Frosted glass card: outer layer carries shadow, inner clips the blur. */
export function GlassCard({ children, style, pad = spacing.md }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; pad?: number }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={42} tint="light" style={StyleSheet.absoluteFill} />
        <View style={{ padding: pad }}>{children}</View>
      </View>
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      accessibilityLabel={label}
      onPress={() => {
        scale.value = withSequence(withSpring(1.12, { damping: 10, stiffness: 300 }), withSpring(1, { damping: 12 }));
        void Haptics.selectionAsync().catch(() => undefined);
        onPress();
      }}
    >
      <Animated.View style={[styles.chip, selected ? styles.chipOn : styles.chipOff, aStyle]}>
        <Text style={[styles.chipText, selected ? styles.chipTextOn : styles.chipTextOff]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

export function SwitchRow({
  label,
  detail,
  value,
  onChange,
}: {
  label: string;
  detail?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.switchRow}>
      <View style={styles.flex}>
        <Text style={type.bodyStrong}>{label}</Text>
        {detail ? <Text style={styles.switchDetail}>{detail}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: palette.muted, true: palette.amber }}
        thumbColor="#FFFCF6"
      />
    </View>
  );
}

export function Stepper({
  label,
  value,
  min,
  max,
  step = 1,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)));
  return (
    <View style={styles.switchRow}>
      <Text style={[type.bodyStrong, styles.flex]}>{label}</Text>
      <View style={styles.stepperControls}>
        <SpringPress onPress={() => set(value - step)} accessibilityLabel={`Decrease ${label}`}>
          <View style={styles.stepBtn}>
            <Ionicons name="remove" size={17} color={palette.amberDeep} />
          </View>
        </SpringPress>
        <Text style={styles.stepValue}>
          {value}
          {suffix ? <Text style={styles.stepSuffix}> {suffix}</Text> : null}
        </Text>
        <SpringPress onPress={() => set(value + step)} accessibilityLabel={`Increase ${label}`}>
          <View style={styles.stepBtn}>
            <Ionicons name="add" size={17} color={palette.amberDeep} />
          </View>
        </SpringPress>
      </View>
    </View>
  );
}

export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={[type.label, styles.fieldLabel]}>{label}</Text>
      <TextInput
        placeholderTextColor={palette.inkLight}
        {...props}
        style={[styles.field, props.style]}
      />
    </View>
  );
}

export function Badge({ label, tone }: { label: string; tone: 'demo' | 'live' | 'ok' | 'warn' }) {
  const bg = tone === 'live' ? palette.okSoft : tone === 'ok' ? palette.okSoft : tone === 'warn' ? palette.warnSoft : palette.amberSoft;
  const fg = tone === 'live' || tone === 'ok' ? palette.ok : tone === 'warn' ? palette.warn : palette.amberDeep;
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function SectionTitle({ children, right }: { children: string; right?: React.ReactNode }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={[type.title, styles.flex]}>{children}</Text>
      {right}
    </View>
  );
}

export function CheckCircle({ done, onPress, size = 30 }: { done: boolean; onPress: () => void; size?: number }) {
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      accessibilityLabel={done ? 'Mark not done' : 'Mark done'}
      onPress={() => {
        scale.value = withSequence(withSpring(1.25, { damping: 9, stiffness: 300 }), withSpring(1, { damping: 12 }));
        void Haptics.selectionAsync().catch(() => undefined);
        onPress();
      }}
    >
      <Animated.View
        style={[
          styles.check,
          { width: size, height: size, borderRadius: size / 2 },
          done ? styles.checkOn : styles.checkOff,
          aStyle,
        ]}
      >
        {done ? <Ionicons name="checkmark" size={size * 0.62} color="#FFFCF6" /> : null}
      </Animated.View>
    </Pressable>
  );
}

export function Spinner({ label }: { label: string }) {
  return (
    <View style={styles.spinnerWrap}>
      <ActivityIndicator color={palette.amber} size="large" />
      <Text style={[type.body, styles.spinnerLabel]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  disabled: { opacity: 0.55 },
  primaryBtn: {
    minHeight: 56,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  primaryBtnText: { color: '#FFF8EA', fontFamily: font.display, fontSize: 16, letterSpacing: 0.3 },
  ghostBtn: {
    minHeight: 48,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: palette.glass,
    borderWidth: 1,
    borderColor: palette.line,
  },
  ghostBtnText: { color: palette.amberDeep, fontFamily: font.display, fontSize: 14 },
  dotsRow: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', minHeight: 20 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  glassOuter: {
    borderRadius: radii.card,
    backgroundColor: palette.glass,
    ...shadows.card,
  },
  glassClip: { borderRadius: radii.card, overflow: 'hidden' },
  chip: {
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderWidth: 1.5,
  },
  chipOn: { backgroundColor: palette.amber, borderColor: palette.amberDeep },
  chipOff: { backgroundColor: palette.glassStrong, borderColor: palette.line },
  chipText: { fontSize: 14, fontWeight: '700' },
  chipTextOn: { color: '#FFF8EA' },
  chipTextOff: { color: palette.inkSoft },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  switchDetail: { fontSize: 13, lineHeight: 18, color: palette.inkSoft, marginTop: 2 },
  stepperControls: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: palette.amberSoft,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: { fontFamily: font.display, fontSize: 18, color: palette.ink, minWidth: 64, textAlign: 'center' },
  stepSuffix: { fontSize: 12, color: palette.inkSoft, fontFamily: font.display },
  fieldWrap: { marginBottom: spacing.md },
  fieldLabel: { color: palette.amberDeep, marginBottom: spacing.sm },
  field: {
    backgroundColor: palette.glassStrong,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: radii.input,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
    fontSize: 15,
    color: palette.ink,
  },
  badge: { borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.lg, marginBottom: spacing.md },
  check: { alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  checkOn: { backgroundColor: palette.ok, borderColor: palette.ok },
  checkOff: { backgroundColor: 'transparent', borderColor: palette.tapeDeep },
  spinnerWrap: { alignItems: 'center', justifyContent: 'center', padding: spacing.xxl, gap: spacing.md },
  spinnerLabel: { color: palette.inkSoft },
});
