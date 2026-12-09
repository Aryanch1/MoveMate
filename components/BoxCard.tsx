import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { BoxItem } from '../lib/types';
import { font, palette, radii, shadows, spacing } from '../lib/theme';
import { Badge, CheckCircle, SpringPress } from './ui';

/**
 * A card shaped like a labelled packing box: cardboard body, a tape
 * stripe sealing the top, the room label in display type, a contents
 * line, a FRAGILE stamp when needed, and a packed check on the right.
 */
export function BoxCard({
  box,
  onPress,
  onTogglePacked,
}: {
  box: BoxItem;
  onPress: () => void;
  onTogglePacked: () => void;
}) {
  return (
    <SpringPress onPress={onPress} accessibilityLabel={box.label}>
      <View style={[styles.card, shadows.card, box.packed ? styles.cardPacked : null]}>
        <View style={styles.tapeWrap}>
          <LinearGradient colors={[palette.tape, palette.tapeDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.tapeStripe} />
        </View>
        <View style={styles.body}>
          <View style={styles.main}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>{box.label}</Text>
              {box.isDemo ? <Badge label="DEMO" tone="demo" /> : null}
            </View>
            <Text style={styles.room}>{box.room}</Text>
            <Text style={styles.contents} numberOfLines={2}>
              {box.contents || 'Nothing written yet — tap to add contents.'}
            </Text>
            {box.fragile ? (
              <View style={styles.fragileStamp}>
                <Ionicons name="wine-outline" size={13} color={palette.error} />
                <Text style={styles.fragileText}>FRAGILE</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.side}>
            <CheckCircle done={box.packed} onPress={onTogglePacked} size={34} />
            <Text style={styles.packedText}>{box.packed ? 'Packed' : 'Open'}</Text>
          </View>
        </View>
      </View>
    </SpringPress>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F5E3BC',
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: 'rgba(43, 33, 24, 0.10)',
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  cardPacked: { backgroundColor: '#EFD9AC' },
  tapeWrap: { alignItems: 'center', backgroundColor: 'rgba(255,252,246,0.25)' },
  tapeStripe: { width: 64, height: 13, opacity: 0.95 },
  body: { flexDirection: 'row', padding: spacing.md, gap: spacing.md },
  main: { flex: 1 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  label: { fontFamily: font.displayHeavy, fontSize: 17, color: palette.espresso, letterSpacing: 0.4 },
  room: { fontSize: 12, fontWeight: '700', letterSpacing: 1, color: palette.amberDeep, marginTop: 2, textTransform: 'uppercase' },
  contents: { fontSize: 14, lineHeight: 20, color: palette.inkSoft, marginTop: spacing.xs },
  fragileStamp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    borderWidth: 1.5,
    borderColor: palette.error,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    transform: [{ rotate: '-3deg' }],
  },
  fragileText: { fontSize: 10, fontWeight: '800', letterSpacing: 1.4, color: palette.error },
  side: { alignItems: 'center', justifyContent: 'center', gap: 4 },
  packedText: { fontSize: 11, fontWeight: '700', color: palette.inkSoft },
});
