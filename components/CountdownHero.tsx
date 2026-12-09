import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { daysUntil, type MoveInput } from '../lib/types';
import { font, palette, radii, shadows, spacing, useResponsive } from '../lib/theme';
import { Badge } from './ui';

/**
 * MoveMate's hero: a typographic countdown. A huge days-left number on
 * a warm amber gradient, the move facts as a strip underneath, and a
 * segmented sealing bar that fills as boxes get packed.
 */
export function CountdownHero({
  move,
  packedPercent,
  totalBoxes,
  packedBoxes,
  demoActive,
}: {
  move: MoveInput;
  packedPercent: number;
  totalBoxes: number;
  packedBoxes: number;
  demoActive: boolean;
}) {
  const r = useResponsive();
  const days = daysUntil(move.moveDate);
  const segments = 12;
  const filled = Math.round((packedPercent / 100) * segments);
  const big = r.breakpoint === 'compact' ? 92 : 120;
  return (
    <View style={[styles.outer, shadows.glow]}>
      <LinearGradient colors={[palette.amberBright, palette.amber, palette.amberDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.grad}>
        <View style={styles.topRow}>
          <Text style={styles.kicker}>{days > 0 ? 'MOVING DAY IN' : days === 0 ? 'MOVING DAY IS' : 'MOVING DAY WAS'}</Text>
          {demoActive ? <Badge label="DEMO MOVE" tone="warn" /> : null}
        </View>
        <View style={styles.numberRow}>
          <Text style={[styles.number, { fontSize: big, lineHeight: big * 1.02 }]}>
            {days > 0 ? days : days === 0 ? 'Today' : `${Math.abs(days)}d ago`}
          </Text>
          {days > 0 ? <Text style={styles.daysWord}>{days === 1 ? 'day' : 'days'}</Text> : null}
        </View>
        <Text style={styles.meta}>
          {move.homeSize} · {move.distanceMiles} miles · {move.people} {move.people === 1 ? 'person' : 'people'} · {move.moveDate}
        </Text>
        <View style={styles.segments}>
          {Array.from({ length: segments }).map((_, i) => (
            <View key={i} style={[styles.segment, i < filled ? styles.segmentOn : styles.segmentOff]} />
          ))}
        </View>
        <Text style={styles.packedLine}>
          {packedPercent}% packed · {packedBoxes} of {totalBoxes} boxes sealed
        </Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { borderRadius: radii.sheet, overflow: 'hidden' },
  grad: { padding: spacing.lg, borderRadius: radii.sheet },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: { fontSize: 12, fontWeight: '800', letterSpacing: 2, color: '#FFF3D6' },
  numberRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm, marginTop: spacing.xs },
  number: { fontFamily: font.displayHeavy, color: '#FFFCF6', letterSpacing: 0.5 },
  daysWord: { fontFamily: font.display, fontSize: 24, color: '#FFE9BC' },
  meta: { fontSize: 14, fontWeight: '600', color: '#FFF3D6', marginTop: spacing.xs },
  segments: { flexDirection: 'row', gap: 5, marginTop: spacing.md },
  segment: { flex: 1, height: 9, borderRadius: 5 },
  segmentOn: { backgroundColor: '#FFFCF6' },
  segmentOff: { backgroundColor: 'rgba(255, 252, 246, 0.35)' },
  packedLine: { fontSize: 13, fontWeight: '700', color: '#FFFCF6', marginTop: spacing.sm },
});
