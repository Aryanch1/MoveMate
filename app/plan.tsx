import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { StepperHeader } from '../components/StepperHeader';
import { Aurora, Badge, Chip, Entrance, Field, GlassCard, PrimaryButton, SectionTitle, Stepper, SwitchRow } from '../components/ui';
import { packingPercent } from '../lib/demoPlan';
import { defaultMoveInput, useApp } from '../lib/store';
import { font, palette, radii, spacing, type, useResponsive } from '../lib/theme';
import { DISCLAIMER, HOME_SIZES, isoIn, TOGGLE_LABELS, type HomeSize, type MoveInput, type MoveToggles, type PlanResult } from '../lib/types';

const TOGGLE_DETAILS: Record<keyof MoveToggles, string> = {
  fragile: 'Glass, frames and ceramics get their own wrap steps and boxes.',
  heavy: 'Sofas, wardrobes and appliances get a doorway and dolly plan.',
  pets: 'Vet checks, a quiet room and a settle last step on moving day.',
  plants: 'Repot early, travel in the car, unload first at the new home.',
  vehicle: 'Drivers, insurance and transporter planning for the vehicle.',
};

/**
 * Plan: describe the move (date, home size, distance, people, and the
 * five care toggles), then build the plan. The hosted service answers
 * when it can (LIVE); otherwise the on-device demo generator answers
 * and the result is labelled DEMO. Applying a plan replaces the task
 * timeline and box inventory with the plan's own, ready to pack.
 */
export default function Plan() {
  const router = useRouter();
  const r = useResponsive();
  const { move, boxes, generatePlan, applyPlan } = useApp();
  const [input, setInput] = useState<MoveInput>(() => move ?? defaultMoveInput());
  const [result, setResult] = useState<PlanResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applied, setApplied] = useState(false);

  const pct = packingPercent(boxes);
  const dateValid = useMemo(() => /^\d{4}-\d{2}-\d{2}$/.test(input.moveDate) && !Number.isNaN(new Date(input.moveDate + 'T12:00:00').getTime()), [input.moveDate]);

  const setToggle = (key: keyof MoveToggles, v: boolean) => {
    setInput((prev) => ({ ...prev, toggles: { ...prev.toggles, [key]: v } }));
    setApplied(false);
  };

  const onBuild = async () => {
    if (!dateValid) {
      setError('Move date needs the format YYYY-MM-DD.');
      return;
    }
    setError(null);
    setBusy(true);
    const res = await generatePlan(input);
    setResult(res);
    setApplied(false);
    setBusy(false);
  };

  const onApply = () => {
    if (!result) return;
    applyPlan(input, result);
    setApplied(true);
  };

  return (
    <Aurora>
      <StepperHeader active="plan" packedPercent={pct} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingHorizontal: r.pad }]} keyboardShouldPersistTaps="handled">
        <View style={[styles.inner, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}>
          <Entrance index={0}>
            <Text style={[type.display, styles.title]}>Describe the move.</Text>
            <Text style={[type.body, styles.sub]}>
              Four facts and five switches. MoveMate does the week by week thinking, the box maths and the labels.
            </Text>
          </Entrance>

          <Entrance index={1}>
            <GlassCard>
              <Field
                label="MOVE DATE (YYYY-MM-DD)"
                value={input.moveDate}
                onChangeText={(v) => {
                  setInput((p) => ({ ...p, moveDate: v }));
                  setApplied(false);
                }}
                placeholder="2026-08-14"
                autoCapitalize="none"
              />
              <View style={styles.chipRow}>
                {[
                  { label: 'In 2 weeks', days: 14 },
                  { label: 'In a month', days: 30 },
                  { label: 'In 6 weeks', days: 42 },
                  { label: 'In 2 months', days: 60 },
                ].map((c) => (
                  <Chip
                    key={c.days}
                    label={c.label}
                    selected={input.moveDate === isoIn(c.days)}
                    onPress={() => {
                      setInput((p) => ({ ...p, moveDate: isoIn(c.days) }));
                      setApplied(false);
                    }}
                  />
                ))}
              </View>

              <Text style={[type.label, styles.groupLabel]}>HOME SIZE</Text>
              <View style={styles.chipRow}>
                {HOME_SIZES.map((s: HomeSize) => (
                  <Chip
                    key={s}
                    label={s}
                    selected={input.homeSize === s}
                    onPress={() => {
                      setInput((p) => ({ ...p, homeSize: s }));
                      setApplied(false);
                    }}
                  />
                ))}
              </View>

              <Stepper label="Distance" value={input.distanceMiles} min={1} max={3000} step={5} suffix="miles" onChange={(v) => setInput((p) => ({ ...p, distanceMiles: v }))} />
              <Stepper label="People moving" value={input.people} min={1} max={10} onChange={(v) => setInput((p) => ({ ...p, people: v }))} />

              <Text style={[type.label, styles.groupLabel]}>NEEDS EXTRA CARE</Text>
              {(Object.keys(TOGGLE_LABELS) as (keyof MoveToggles)[]).map((key) => (
                <SwitchRow
                  key={key}
                  label={TOGGLE_LABELS[key]}
                  detail={TOGGLE_DETAILS[key]}
                  value={input.toggles[key]}
                  onChange={(v) => setToggle(key, v)}
                />
              ))}

              {error ? <Text style={styles.error}>{error}</Text> : null}
              <View style={styles.buildBtn}>
                <PrimaryButton label={busy ? 'Building your plan' : 'Build my plan'} icon="sparkles" busy={busy} onPress={() => void onBuild()} />
              </View>
            </GlassCard>
          </Entrance>

          {result ? (
            <Entrance index={2}>
              <View style={styles.resultHead}>
                <SectionTitle>Your plan</SectionTitle>
                <Badge label={result.source === 'live' ? 'LIVE AI' : 'DEMO'} tone={result.source === 'live' ? 'live' : 'demo'} />
              </View>
              <Text style={[type.body, styles.note]}>{result.note}</Text>

              <View style={styles.totalRow}>
                <Text style={styles.totalNumber}>{result.totalBoxes}</Text>
                <Text style={styles.totalWord}>boxes across {result.rooms.length} rooms</Text>
              </View>

              <View style={styles.roomGrid}>
                {result.rooms.map((room) => (
                  <View key={room.room} style={styles.roomEstimate}>
                    <View style={styles.tapeMini} />
                    <Text style={styles.roomEstName}>{room.room}</Text>
                    <Text style={styles.roomEstBoxes}>{room.boxes} boxes</Text>
                    <Text style={styles.roomEstLabel}>first label: {room.label}</Text>
                  </View>
                ))}
              </View>

              {result.phases.map((phase) => (
                <View key={phase.title} style={styles.phaseBlock}>
                  <View style={styles.phaseHead}>
                    <Text style={styles.phaseTitle}>{phase.title}</Text>
                    <Text style={styles.phaseWhen}>{phase.when}</Text>
                  </View>
                  {phase.tasks.map((t) => (
                    <View key={t.title} style={styles.taskRow}>
                      <Ionicons name="checkmark-circle-outline" size={16} color={palette.amber} style={styles.taskIcon} />
                      <View style={styles.flex}>
                        <Text style={type.bodyStrong}>{t.title}</Text>
                        <Text style={styles.taskDetail}>{t.detail}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ))}

              {applied ? (
                <View style={styles.appliedBox}>
                  <Ionicons name="checkmark-circle" size={19} color={palette.ok} />
                  <Text style={styles.appliedText}>Plan applied. Your timeline and boxes are ready.</Text>
                </View>
              ) : (
                <PrimaryButton
                  label={boxes.length > 0 ? 'Use this plan (replaces current boxes and tasks)' : 'Use this plan'}
                  icon="cube"
                  onPress={onApply}
                />
              )}
              {applied ? (
                <View style={styles.appliedLinks}>
                  <PrimaryButton label="See my boxes" icon="cube" onPress={() => router.push('/boxes')} />
                </View>
              ) : null}
            </Entrance>
          ) : null}

          <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
        </View>
      </ScrollView>
    </Aurora>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingVertical: spacing.md, paddingBottom: spacing.xxl },
  inner: { width: '100%' },
  title: { color: palette.espresso },
  sub: { color: palette.inkSoft, marginTop: spacing.xs, marginBottom: spacing.md },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  groupLabel: { color: palette.amberDeep, marginTop: spacing.sm, marginBottom: spacing.sm },
  buildBtn: { marginTop: spacing.md },
  error: { color: palette.error, fontWeight: '700', fontSize: 14, marginTop: spacing.sm },
  resultHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  note: { color: palette.inkSoft, marginBottom: spacing.md },
  totalRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm, marginBottom: spacing.md },
  totalNumber: { fontFamily: font.displayHeavy, fontSize: 54, color: palette.amberDeep },
  totalWord: { fontFamily: font.display, fontSize: 17, color: palette.espresso },
  roomGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginBottom: spacing.sm },
  roomEstimate: {
    flexGrow: 1,
    flexBasis: 150,
    backgroundColor: '#F5E3BC',
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: 'rgba(43, 33, 24, 0.10)',
    padding: spacing.md,
    overflow: 'hidden',
  },
  tapeMini: { position: 'absolute', top: 0, left: '50%', marginLeft: -22, width: 44, height: 9, backgroundColor: palette.tape },
  roomEstName: { fontFamily: font.display, fontSize: 15, color: palette.espresso, marginTop: spacing.xs },
  roomEstBoxes: { fontSize: 13, fontWeight: '700', color: palette.amberDeep, marginTop: 2 },
  roomEstLabel: { fontSize: 11.5, color: palette.inkSoft, marginTop: 2 },
  phaseBlock: {
    backgroundColor: palette.sandCard,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: palette.line,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  phaseHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xs },
  phaseTitle: { fontFamily: font.display, fontSize: 18, color: palette.espresso },
  phaseWhen: { fontSize: 11.5, fontWeight: '700', letterSpacing: 0.8, color: palette.amberDeep, textTransform: 'uppercase' },
  taskRow: { flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.sm },
  taskIcon: { marginTop: 3 },
  taskDetail: { fontSize: 13.5, lineHeight: 19, color: palette.inkSoft, marginTop: 1 },
  appliedBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    backgroundColor: palette.okSoft,
    borderRadius: radii.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  appliedText: { flex: 1, fontSize: 14.5, fontWeight: '700', color: palette.ok },
  appliedLinks: { marginTop: spacing.md },
  disclaimer: { fontSize: 12, lineHeight: 17, color: palette.inkLight, marginTop: spacing.xl, textAlign: 'center' },
});
