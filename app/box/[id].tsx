import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Aurora, Badge, Entrance, Field, GhostButton, PrimaryButton, SpringPress, SwitchRow } from '../../components/ui';
import { useApp } from '../../lib/store';
import { font, palette, radii, spacing, type, useResponsive } from '../../lib/theme';
import { DISCLAIMER } from '../../lib/types';

/**
 * Box detail: a full-screen takeover. The box fills the screen like
 * the real thing in your hands — big label, room, an editable contents
 * list, the FRAGILE stamp, and one big seal/open action.
 */
export default function BoxDetail() {
  const router = useRouter();
  const r = useResponsive();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { boxes, updateBox, removeBox } = useApp();
  const box = boxes.find((b) => b.id === id);
  const [contents, setContents] = useState<string | null>(null);
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  if (!box) {
    return (
      <Aurora>
        <SafeAreaView style={styles.flex}>
          <View style={styles.missing}>
            <Ionicons name="cube-outline" size={48} color={palette.tapeDeep} />
            <Text style={[type.title, styles.missingTitle]}>That box is not on the wall.</Text>
            <Text style={[type.body, styles.missingBody]}>It may have been removed, or the plan was rebuilt.</Text>
            <PrimaryButton label="Back to boxes" icon="cube" onPress={() => router.replace('/boxes')} />
          </View>
        </SafeAreaView>
      </Aurora>
    );
  }

  const draft = contents ?? box.contents;

  return (
    <Aurora>
      <SafeAreaView style={styles.flex}>
        <ScrollView contentContainerStyle={[styles.scroll, { paddingHorizontal: r.pad }]}>
          <View style={[styles.inner, { maxWidth: 640, alignSelf: 'center', width: '100%' }]}>
            <View style={styles.topRow}>
              <SpringPress onPress={() => router.back()} accessibilityLabel="Back">
                <View style={styles.backBtn}>
                  <Ionicons name="arrow-back" size={20} color={palette.espresso} />
                </View>
              </SpringPress>
              {box.isDemo ? <Badge label="DEMO BOX" tone="demo" /> : null}
            </View>

            <Entrance index={0}>
              <View style={styles.bigBox}>
                <View style={styles.bigTape} />
                <Text style={styles.bigLabel}>{box.label}</Text>
                <Text style={styles.bigRoom}>{box.room}</Text>
                {box.fragile ? (
                  <View style={styles.fragileStamp}>
                    <Ionicons name="wine-outline" size={16} color={palette.error} />
                    <Text style={styles.fragileText}>FRAGILE — THIS WAY UP</Text>
                  </View>
                ) : null}
                <View style={styles.statusPill}>
                  <Ionicons name={box.packed ? 'checkmark-circle' : 'ellipse-outline'} size={17} color={box.packed ? palette.ok : palette.amberDeep} />
                  <Text style={[styles.statusText, { color: box.packed ? palette.ok : palette.amberDeep }]}>
                    {box.packed ? 'Sealed and packed' : 'Still open'}
                  </Text>
                </View>
              </View>
            </Entrance>

            <Entrance index={1}>
              <View style={styles.editor}>
                <Field
                  label="WHAT IS INSIDE"
                  value={draft}
                  onChangeText={setContents}
                  placeholder="Plates and bowls, wrapped in paper"
                  multiline
                />
                {contents !== null && contents !== box.contents ? (
                  <PrimaryButton label="Save contents" icon="save-outline" onPress={() => updateBox(box.id, { contents: draft })} />
                ) : null}
                <SwitchRow
                  label="Fragile"
                  detail="Stamps the box and keeps it upright in the moving day run order."
                  value={box.fragile}
                  onChange={(v) => updateBox(box.id, { fragile: v })}
                />
              </View>
            </Entrance>

            <Entrance index={2}>
              <View style={styles.actions}>
                <PrimaryButton
                  label={box.packed ? 'Open this box again' : 'Seal this box'}
                  icon={box.packed ? 'lock-open-outline' : 'lock-closed'}
                  onPress={() => updateBox(box.id, { packed: !box.packed })}
                />
                {confirmingRemove ? (
                  <PrimaryButton label="Tap again to remove for good" icon="trash" onPress={() => { removeBox(box.id); router.replace('/boxes'); }} />
                ) : (
                  <GhostButton label="Remove box" icon="trash-outline" onPress={() => setConfirmingRemove(true)} />
                )}
              </View>
            </Entrance>

            <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Aurora>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingVertical: spacing.md, paddingBottom: spacing.xxl },
  inner: { width: '100%' },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: palette.glassStrong,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigBox: {
    backgroundColor: '#F5E3BC',
    borderRadius: radii.sheet,
    borderWidth: 1,
    borderColor: 'rgba(43, 33, 24, 0.10)',
    padding: spacing.lg,
    alignItems: 'center',
    overflow: 'hidden',
  },
  bigTape: { position: 'absolute', top: 0, width: 92, height: 18, backgroundColor: palette.tape },
  bigLabel: { fontFamily: font.displayHeavy, fontSize: 40, color: palette.espresso, letterSpacing: 0.5, marginTop: spacing.md, textAlign: 'center' },
  bigRoom: { fontSize: 14, fontWeight: '800', letterSpacing: 2, color: palette.amberDeep, textTransform: 'uppercase', marginTop: spacing.xs },
  fragileStamp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: spacing.md,
    borderWidth: 2,
    borderColor: palette.error,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    transform: [{ rotate: '-3deg' }],
  },
  fragileText: { fontSize: 12, fontWeight: '800', letterSpacing: 1.6, color: palette.error },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.md },
  statusText: { fontSize: 14, fontWeight: '800' },
  editor: { marginTop: spacing.lg },
  actions: { gap: spacing.md, marginTop: spacing.md },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.lg },
  missingTitle: { color: palette.espresso, textAlign: 'center' },
  missingBody: { color: palette.inkSoft, textAlign: 'center' },
  disclaimer: { fontSize: 12, lineHeight: 17, color: palette.inkLight, marginTop: spacing.xl, textAlign: 'center' },
});
