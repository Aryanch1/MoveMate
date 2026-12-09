import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BoxCard } from '../components/BoxCard';
import { CountdownHero } from '../components/CountdownHero';
import { StepperHeader } from '../components/StepperHeader';
import { Aurora, Entrance, GhostButton, PrimaryButton, SectionTitle } from '../components/ui';
import { packingPercent } from '../lib/demoPlan';
import { BoxMark } from '../lib/icons';
import { useApp } from '../lib/store';
import { font, palette, radii, spacing, type, useResponsive } from '../lib/theme';
import { DISCLAIMER, ROOMS } from '../lib/types';

/**
 * Home: the countdown hero, the phase you are in right now with its
 * next tasks, a room by room packing strip, and the most recently
 * touched boxes. Pull to refresh re-runs the plan while the box in the
 * header seals itself with tape.
 */
export default function Home() {
  const router = useRouter();
  const r = useResponsive();
  const { move, plan, boxes, tasks, demoActive, refreshPlan, updateBox } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [sealFill, setSealFill] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const pct = packingPercent(boxes);
  const packedCount = boxes.filter((b) => b.packed).length;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setSealFill(0);
    const started = Date.now();
    timer.current = setInterval(() => {
      setSealFill((f) => Math.min(1, f + 0.08));
    }, 60);
    await refreshPlan();
    const wait = Math.max(0, 900 - (Date.now() - started));
    setTimeout(() => {
      if (timer.current) clearInterval(timer.current);
      setSealFill(1);
      setRefreshing(false);
      setTimeout(() => setSealFill(0), 500);
    }, wait);
  }, [refreshPlan]);

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    [],
  );

  // The current phase: the first phase (in plan order) with open tasks.
  const phaseOrder: string[] = [];
  tasks.forEach((t) => {
    if (!phaseOrder.includes(t.phase)) phaseOrder.push(t.phase);
  });
  const currentPhase = phaseOrder.find((p) => tasks.some((t) => t.phase === p && !t.done)) ?? phaseOrder[phaseOrder.length - 1];
  const phaseTasks = currentPhase ? tasks.filter((t) => t.phase === currentPhase) : [];
  const nextTasks = phaseTasks.filter((t) => !t.done).slice(0, 3);
  const phaseWhen = phaseTasks[0]?.when ?? '';

  const roomSummary = ROOMS.map((room) => {
    const inRoom = boxes.filter((b) => b.room === room);
    return { room, total: inRoom.length, packed: inRoom.filter((b) => b.packed).length };
  }).filter((s) => s.total > 0);

  const openBoxes = boxes.filter((b) => !b.packed).slice(0, 2);

  return (
    <Aurora>
      <StepperHeader active="home" packedPercent={pct} />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingHorizontal: r.pad }]}
        refreshControl={<RefreshControl refreshing={false} onRefresh={onRefresh} tintColor={palette.amber} colors={[palette.amber]} />}
      >
        <View style={[styles.inner, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}>
          {refreshing ? (
            <View style={styles.sealRow}>
              <BoxMark size={30} fill={sealFill} />
              <Text style={styles.sealText}>Sealing the plan with fresh tape…</Text>
            </View>
          ) : null}

          {!move ? (
            <Entrance index={0}>
              <View style={styles.emptyWrap}>
                <BoxMark size={96} fill={0.25} />
                <Text style={[type.display, styles.emptyTitle]}>No move on the{'\n'}board yet.</Text>
                <Text style={[type.body, styles.emptyBody]}>
                  Tell MoveMate your move date, home size and distance, and it builds the whole plan: week by week
                  tasks, room by room boxes, labels included.
                </Text>
                <PrimaryButton label="Plan my move" icon="map" onPress={() => router.push('/plan')} />
              </View>
            </Entrance>
          ) : (
            <>
              <Entrance index={0}>
                <CountdownHero move={move} packedPercent={pct} totalBoxes={boxes.length} packedBoxes={packedCount} demoActive={demoActive} />
              </Entrance>

              {plan ? (
                <Entrance index={1}>
                  <Text style={styles.planNote}>{plan.note}</Text>
                </Entrance>
              ) : null}

              {currentPhase ? (
                <>
                  <SectionTitle
                    right={
                      <GhostButton label="All tasks" onPress={() => router.push('/tasks')} />
                    }
                  >
                    Up next
                  </SectionTitle>
                  <Entrance index={2}>
                    <View style={styles.phaseCard}>
                      <View style={styles.phaseHead}>
                        <Text style={styles.phaseTitle}>{currentPhase}</Text>
                        <Text style={styles.phaseWhen}>{phaseWhen}</Text>
                      </View>
                      {nextTasks.length === 0 ? (
                        <Text style={[type.body, styles.allDone]}>Every task in this phase is done. Nicely sealed.</Text>
                      ) : (
                        nextTasks.map((t) => (
                          <View key={t.id} style={styles.taskRow}>
                            <Ionicons name="ellipse-outline" size={13} color={palette.amber} style={styles.taskDot} />
                            <View style={styles.flex}>
                              <Text style={type.bodyStrong}>{t.title}</Text>
                              <Text style={styles.taskDetail}>{t.detail}</Text>
                            </View>
                          </View>
                        ))
                      )}
                    </View>
                  </Entrance>
                </>
              ) : null}

              {roomSummary.length > 0 ? (
                <>
                  <SectionTitle right={<GhostButton label="All boxes" onPress={() => router.push('/boxes')} />}>
                    Room by room
                  </SectionTitle>
                  <View style={styles.roomGrid}>
                    {roomSummary.map((s, i) => (
                      <Entrance key={s.room} index={3 + i} style={styles.roomCell}>
                        <View style={styles.roomCard}>
                          <Text style={styles.roomName}>{s.room}</Text>
                          <Text style={styles.roomCount}>
                            {s.packed} of {s.total} packed
                          </Text>
                          <View style={styles.roomTrack}>
                            <View style={[styles.roomFill, { width: `${s.total ? (s.packed / s.total) * 100 : 0}%` }]} />
                          </View>
                        </View>
                      </Entrance>
                    ))}
                  </View>
                </>
              ) : null}

              {openBoxes.length > 0 ? (
                <>
                  <SectionTitle>Still open</SectionTitle>
                  {openBoxes.map((box, i) => (
                    <Entrance key={box.id} index={6 + i}>
                      <BoxCard box={box} onPress={() => router.push(`/box/${box.id}`)} onTogglePacked={() => updateBox(box.id, { packed: !box.packed })} />
                    </Entrance>
                  ))}
                </>
              ) : null}

              <Entrance index={9}>
                <View style={styles.ctaRow}>
                  <View style={styles.flex}>
                    <PrimaryButton label="Build or rebuild my plan" icon="sparkles" onPress={() => router.push('/plan')} />
                  </View>
                </View>
              </Entrance>
            </>
          )}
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
  sealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    alignSelf: 'center',
    backgroundColor: palette.glassStrong,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.md,
  },
  sealText: { fontSize: 13, fontWeight: '700', color: palette.amberDeep },
  planNote: { fontSize: 14, lineHeight: 20, color: palette.inkSoft, marginTop: spacing.md, textAlign: 'center' },
  phaseCard: {
    backgroundColor: palette.sandCard,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: palette.line,
    padding: spacing.md,
  },
  phaseHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: spacing.sm, flexWrap: 'wrap', gap: spacing.sm },
  phaseTitle: { fontFamily: font.display, fontSize: 19, color: palette.espresso },
  phaseWhen: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, color: palette.amberDeep, textTransform: 'uppercase' },
  taskRow: { flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.sm },
  taskDot: { marginTop: 5 },
  taskDetail: { fontSize: 13.5, lineHeight: 19, color: palette.inkSoft, marginTop: 1 },
  allDone: { color: palette.ok },
  roomGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  roomCell: { flexGrow: 1, flexBasis: 150 },
  roomCard: {
    backgroundColor: palette.glassStrong,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: palette.line,
    padding: spacing.md,
  },
  roomName: { fontFamily: font.display, fontSize: 15, color: palette.espresso },
  roomCount: { fontSize: 12.5, color: palette.inkSoft, marginTop: 2, fontWeight: '600' },
  roomTrack: { height: 6, borderRadius: 3, backgroundColor: palette.tape, marginTop: spacing.sm, overflow: 'hidden' },
  roomFill: { height: 6, borderRadius: 3, backgroundColor: palette.amber },
  ctaRow: { flexDirection: 'row', marginTop: spacing.lg },
  emptyWrap: { alignItems: 'center', paddingVertical: spacing.xxl, gap: spacing.md },
  emptyTitle: { color: palette.espresso, textAlign: 'center' },
  emptyBody: { color: palette.inkSoft, textAlign: 'center', maxWidth: 420 },
  disclaimer: { fontSize: 12, lineHeight: 17, color: palette.inkLight, marginTop: spacing.xl, textAlign: 'center' },
});
