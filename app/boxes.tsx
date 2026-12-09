import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { BoxCard } from '../components/BoxCard';
import { StepperHeader } from '../components/StepperHeader';
import { Aurora, Chip, Entrance, Field, GlassCard, PrimaryButton, SectionTitle, SpringPress, SwitchRow } from '../components/ui';
import { packingPercent } from '../lib/demoPlan';
import { useApp } from '../lib/store';
import { palette, spacing, type, useResponsive } from '../lib/theme';
import { DISCLAIMER, ROOMS } from '../lib/types';

/**
 * Boxes: the room by room inventory. Every box is a packing box card
 * with a tape stripe, a room label, contents and a packed check. Add
 * your own boxes room by room; labels renumber themselves so they
 * always read "ROOM i of n".
 */
export default function Boxes() {
  const router = useRouter();
  const r = useResponsive();
  const { boxes, updateBox, addBox } = useApp();
  const [adding, setAdding] = useState(false);
  const [room, setRoom] = useState<string>('Kitchen');
  const [contents, setContents] = useState('');
  const [fragile, setFragile] = useState(false);

  const pct = packingPercent(boxes);
  const packedCount = boxes.filter((b) => b.packed).length;

  const onAdd = () => {
    addBox(room, contents, fragile);
    setContents('');
    setFragile(false);
    setAdding(false);
  };

  return (
    <Aurora>
      <StepperHeader active="boxes" packedPercent={pct} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingHorizontal: r.pad }]}>
        <View style={[styles.inner, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}>
          <Entrance index={0}>
            <View style={styles.headRow}>
              <View style={styles.flex}>
                <Text style={[type.display, styles.title]}>The box wall.</Text>
                <Text style={[type.body, styles.sub]}>
                  {boxes.length === 0
                    ? 'No boxes yet. Build a plan or add the first box yourself.'
                    : `${packedCount} of ${boxes.length} sealed · ${pct}% packed`}
                </Text>
              </View>
              <SpringPress onPress={() => setAdding((a) => !a)} accessibilityLabel={adding ? 'Close add box' : 'Add a box'}>
                <View style={styles.addBtn}>
                  <Ionicons name={adding ? 'close' : 'add'} size={24} color="#FFF8EA" />
                </View>
              </SpringPress>
            </View>
          </Entrance>

          {adding ? (
            <Entrance index={1}>
              <GlassCard>
                <Text style={[type.label, styles.groupLabel]}>ROOM</Text>
                <View style={styles.chipRow}>
                  {ROOMS.map((rm) => (
                    <Chip key={rm} label={rm} selected={room === rm} onPress={() => setRoom(rm)} />
                  ))}
                </View>
                <Field label="CONTENTS" value={contents} onChangeText={setContents} placeholder="Plates and bowls, wrapped" />
                <SwitchRow label="Fragile" detail="Stamps the box FRAGILE and keeps it upright in the plan." value={fragile} onChange={setFragile} />
                <PrimaryButton label="Add this box" icon="cube" onPress={onAdd} />
              </GlassCard>
            </Entrance>
          ) : null}

          {boxes.length === 0 ? (
            <Entrance index={2}>
              <View style={styles.empty}>
                <Ionicons name="cube-outline" size={44} color={palette.tapeDeep} />
                <Text style={[type.body, styles.emptyText]}>
                  Nothing on the wall yet. Build a plan and MoveMate estimates the boxes for every room for you, or add boxes
                  one at a time with the plus button.
                </Text>
                <PrimaryButton label="Build my plan" icon="map" onPress={() => router.push('/plan')} />
              </View>
            </Entrance>
          ) : (
            ROOMS.map((rm) => {
              const inRoom = boxes.filter((b) => b.room === rm);
              if (inRoom.length === 0) return null;
              const roomPacked = inRoom.filter((b) => b.packed).length;
              return (
                <View key={rm}>
                  <SectionTitle
                    right={
                      <Text style={styles.roomMeta}>
                        {roomPacked}/{inRoom.length} sealed
                      </Text>
                    }
                  >
                    {rm}
                  </SectionTitle>
                  {inRoom.map((box, i) => (
                    <Entrance key={box.id} index={Math.min(i + 1, 10)}>
                      <BoxCard
                        box={box}
                        onPress={() => router.push(`/box/${box.id}`)}
                        onTogglePacked={() => updateBox(box.id, { packed: !box.packed })}
                      />
                    </Entrance>
                  ))}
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
  addBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: palette.amber,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupLabel: { color: palette.amberDeep, marginBottom: spacing.sm },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  roomMeta: { fontSize: 12.5, fontWeight: '700', color: palette.amberDeep },
  empty: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl },
  emptyText: { color: palette.inkSoft, textAlign: 'center', maxWidth: 420 },
  disclaimer: { fontSize: 12, lineHeight: 17, color: palette.inkLight, marginTop: spacing.xl, textAlign: 'center' },
});
