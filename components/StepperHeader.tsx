import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoxMark } from '../lib/icons';
import { font, palette, radii, spacing } from '../lib/theme';
import { SpringPress } from './ui';

export type StepKey = 'home' | 'plan' | 'boxes' | 'tasks';

const STEPS: { key: StepKey; label: string; icon: keyof typeof Ionicons.glyphMap; href: '/home' | '/plan' | '/boxes' | '/tasks' }[] = [
  { key: 'home', label: 'Move', icon: 'home', href: '/home' },
  { key: 'plan', label: 'Plan', icon: 'map', href: '/plan' },
  { key: 'boxes', label: 'Boxes', icon: 'cube', href: '/boxes' },
  { key: 'tasks', label: 'Tasks', icon: 'list', href: '/tasks' },
];

/**
 * MoveMate's navigation signature: a frosted top bar with the box mark
 * and a PHASE STEPPER — four stops joined by a packing tape line, the
 * active stop sealed in amber. Under it, a thin tape progress bar shows
 * how much of the move is packed, sealing left to right.
 */
export function StepperHeader({ active, packedPercent }: { active: StepKey; packedPercent: number }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const activeIndex = STEPS.findIndex((s) => s.key === active);
  return (
    <View style={[styles.outer, { paddingTop: insets.top }]}>
      <BlurView intensity={55} tint="light" style={StyleSheet.absoluteFill} />
      <View style={styles.topRow}>
        <SpringPress onPress={() => router.replace('/home')} accessibilityLabel="MoveMate home">
          <View style={styles.brandRow}>
            <BoxMark size={34} fill={packedPercent / 100} />
            <Text style={styles.wordmark}>MoveMate</Text>
          </View>
        </SpringPress>
        <SpringPress onPress={() => router.push('/settings')} accessibilityLabel="Settings">
          <View style={styles.gearBtn}>
            <Ionicons name="settings-outline" size={21} color={palette.espresso} />
          </View>
        </SpringPress>
      </View>
      <View style={styles.stepper}>
        <View style={styles.tapeLine} />
        <View style={[styles.tapeFill, { width: `${(activeIndex / (STEPS.length - 1)) * 100}%` }]} />
        {STEPS.map((step, i) => {
          const isActive = step.key === active;
          const isDone = i < activeIndex;
          return (
            <SpringPress key={step.key} onPress={() => router.replace(step.href)} accessibilityLabel={step.label}>
              <View style={styles.step}>
                <View style={[styles.stepDot, isActive ? styles.stepDotActive : isDone ? styles.stepDotDone : styles.stepDotIdle]}>
                  <Ionicons name={isDone ? 'checkmark' : step.icon} size={15} color={isActive || isDone ? '#FFF8EA' : palette.inkSoft} />
                </View>
                <Text style={[styles.stepLabel, isActive ? styles.stepLabelActive : null]}>{step.label}</Text>
              </View>
            </SpringPress>
          );
        })}
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.max(0, Math.min(100, packedPercent))}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    backgroundColor: palette.glass,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    zIndex: 10,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: spacing.xs },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  wordmark: { fontFamily: font.displayHeavy, fontSize: 21, color: palette.espresso, letterSpacing: 0.3 },
  gearBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: palette.glassStrong,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    position: 'relative',
  },
  tapeLine: {
    position: 'absolute',
    left: 34,
    right: 34,
    top: 15,
    height: 5,
    borderRadius: 3,
    backgroundColor: palette.tape,
  },
  tapeFill: {
    position: 'absolute',
    left: 34,
    top: 15,
    height: 5,
    borderRadius: 3,
    backgroundColor: palette.amber,
  },
  step: { alignItems: 'center', gap: 3, width: 58 },
  stepDot: {
    width: 31,
    height: 31,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  stepDotActive: { backgroundColor: palette.amber, borderColor: palette.amberDeep },
  stepDotDone: { backgroundColor: palette.tapeDeep, borderColor: palette.tapeDeep },
  stepDotIdle: { backgroundColor: palette.ground, borderColor: palette.tape },
  stepLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, color: palette.inkSoft },
  stepLabelActive: { color: palette.amberDeep },
  progressTrack: { height: 4, borderRadius: 2, backgroundColor: palette.tape, marginTop: spacing.sm, overflow: 'hidden' },
  progressFill: { height: 4, borderRadius: 2, backgroundColor: palette.amber },
});
