import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { StepperHeader } from '../components/StepperHeader';
import { Aurora, Badge, CheckCircle, Chip, Entrance, Field, GlassCard, PrimaryButton, SectionTitle, SpringPress } from '../components/ui';
import { packingPercent } from '../lib/demoPlan';
import { useApp } from '../lib/store';
import { font, palette, radii, spacing, type, useResponsive } from '../lib/theme';
import { DISCLAIMER } from '../lib/types';

/**
 * Tasks: the moving timeline. Tasks hang off a vertical tape line,
 * grouped by plan phase, each phase with its own progress. Check them
 * off as the weeks pass; add your own anywhere.
 */
export default function Tasks() {
  const router = useRouter();
  const r = useResponsive();
  const { tasks, boxes, toggleTask, addTask, plan } = useApp();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [phase, setPhase] = useState('My tasks');

  const pct = packingPercent(boxes);
  const phases: string[] = [];
  tasks.forEach((t) => {
    if (!phases.includes(t.phase)) phases.push(t.phase);
  });
  const phaseOptions = [...new Set([...(plan ? plan.phases.map((p) => p.title) : []), ...phases, 'My tasks'])];
  const doneCount = tasks.filter((t) => t.done).length;

  const onAdd = () => {
    if (!title.trim()) return;
    const when = plan?.phases.find((p) => p.title === phase)?.when ?? 'Any time';
    addTask(phase, when, title, detail);
    setTitle('');
    setDetail('');
    setAdding(false);
  };

  return (
    <Aurora>
      <StepperHeader active="tasks" packedPercent={pct} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingHorizontal: r.pad }]}>
        <View style={[styles.inner, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}>
          <Entrance index={0}>
            <View style={styles.headRow}>
              <View style={styles.flex}>
                <Text style={[type.display, styles.title]}>The timeline.</Text>
                <Text style={[type.body, styles.sub]}>
                  {tasks.length === 0 ? 'No tasks yet. A built plan brings its own timeline.' : `${doneCount} of ${tasks.length} done`}
                </Text>
              </View>
              <SpringPress onPress={() => setAdding((a) => !a)} accessibilityLabel={adding ? 'Close add task' : 'Add a task'}>
                <View style={styles.addBtn}>
                  <Ionicons name={adding ? 'close' : 'add'} size={24} color="#FFF8EA" />
                </View>
              </SpringPress>
            </View>
          </Entrance>

          {adding ? (
            <Entrance index={1}>
              <GlassCard>
                <Text style={[type.label, styles.groupLabel]}>PHASE</Text>
                <View style={styles.chipRow}>
                  {phaseOptions.map((p) => (
                    <Chip key={p} label={p} selected={phase === p} onPress={() => setPhase(p)} />
                  ))}
                </View>
                <Field label="TASK" value={title} onChangeText={setTitle} placeholder="Book the van" />
                <Field label="DETAIL (OPTIONAL)" value={detail} onChangeText={setDetail} placeholder="Two quotes, check the loading bay" multiline />
                <PrimaryButton label="Add this task" icon="list" onPress={onAdd} />
              </GlassCard>
            </Entrance>
          ) : null}

          {tasks.length === 0 ? (
            <Entrance index={2}>
              <View style={styles.empty}>
                <Ionicons name="list-outline" size={44} color={palette.tapeDeep} />
                <Text style={[type.body, styles.emptyText]}>
                  The timeline is empty. Build a plan and the week by week tasks arrive with it, or add your own with
                  the plus button.
                </Text>
                <PrimaryButton label="Build my plan" icon="map" onPress={() => router.push('/plan')} />
              </View>
            </Entrance>
          ) : (
            phases.map((p, pi) => {
              const inPhase = tasks.filter((t) => t.phase === p);
              const done = inPhase.filter((t) => t.done).length;
              return (
                <View key={p}>
                  <SectionTitle
                    right={
                      <Text style={styles.phaseMeta}>
                        {done}/{inPhase.length} done
                      </Text>
                    }
                  >
                    {p}
                  </SectionTitle>
                  <Text style={styles.phaseWhen}>{inPhase[0]?.when}</Text>
                  <View style={styles.timeline}>
                    <View style={styles.tapeLine} />
                    {inPhase.map((t, i) => (
                      <Entrance key={t.id} index={Math.min(i + pi, 10)}>
                        <View style={styles.taskCard}>
                          <CheckCircle done={t.done} onPress={() => toggleTask(t.id)} />
                          <View style={styles.flex}>
                            <View style={styles.taskTitleRow}>
                              <Text style={[styles.taskTitle, t.done ? styles.taskTitleDone : null]}>{t.title}</Text>
                              {t.isDemo ? <Badge label="DEMO" tone="demo" /> : null}
                            </View>
                            <Text style={styles.taskDetail}>{t.detail}</Text>
                          </View>
                        </View>
                      </Entrance>
                    ))}
                  </View>
                </View>
              );
            })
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
  headRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  title: { color: palette.espresso },
  sub: { color: palette.inkSoft, marginTop: spacing.xs },
  addBtn: { width: 52, height: 52, borderRadius: 26, backgroundColor: palette.amber, alignItems: 'center', justifyContent: 'center' },
  groupLabel: { color: palette.amberDeep, marginBottom: spacing.sm },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  phaseMeta: { fontSize: 12.5, fontWeight: '700', color: palette.amberDeep },
  phaseWhen: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, color: palette.inkSoft, textTransform: 'uppercase', marginTop: -spacing.sm, marginBottom: spacing.md },
  timeline: { position: 'relative', paddingLeft: spacing.sm },
  tapeLine: { position: 'absolute', left: 22, top: 8, bottom: 8, width: 5, borderRadius: 3, backgroundColor: palette.tape },
  taskCard: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: palette.sandCard,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: palette.line,
    padding: spacing.md,
    marginBottom: spacing.md,
    marginLeft: spacing.sm,
  },
  taskTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  taskTitle: { fontFamily: font.display, fontSize: 16, color: palette.espresso },
  taskTitleDone: { color: palette.inkLight, textDecorationLine: 'line-through' },
  taskDetail: { fontSize: 13.5, lineHeight: 19, color: palette.inkSoft, marginTop: 2 },
  empty: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl },
  emptyText: { color: palette.inkSoft, textAlign: 'center', maxWidth: 420 },
  disclaimer: { fontSize: 12, lineHeight: 17, color: palette.inkLight, marginTop: spacing.xl, textAlign: 'center' },
});
