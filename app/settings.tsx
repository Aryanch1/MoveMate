import { Ionicons } from '@expo/vector-icons';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StepperHeader } from '../components/StepperHeader';
import { Aurora, Badge, Entrance, Field, GhostButton, PrimaryButton, SectionTitle, SpringPress } from '../components/ui';
import { appName, appVersion, aiMode } from '../lib/config';
import { packingPercent } from '../lib/demoPlan';
import { firebaseStatusMessage } from '../lib/firebase';
import { useApp } from '../lib/store';
import { font, palette, radii, spacing, type, useResponsive } from '../lib/theme';
import { DISCLAIMER } from '../lib/types';

/**
 * Settings: profile editor (picture, display name, password reset,
 * sign out), the demo data controls, saved history for one tap reuse,
 * and the honest about section.
 */
export default function Settings() {
  const router = useRouter();
  const r = useResponsive();
  const app = useApp();
  const { session, boxes, history, demoActive } = app;
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const pct = packingPercent(boxes);
  const name = nameDraft ?? session?.name ?? '';
  const initials = (session?.name ?? 'M')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setNotice('Photo access was not granted, so the picture stays as it is.');
      return;
    }
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (picked.canceled || !picked.assets[0]) return;
    const resized = await ImageManipulator.manipulateAsync(
      picked.assets[0].uri,
      [{ resize: { width: 256, height: 256 } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true },
    );
    if (resized.base64) {
      await app.updatePhoto(`data:image/jpeg;base64,${resized.base64}`);
      setNotice('Profile picture updated.');
    }
  };

  const onResetPassword = async () => {
    if (!session?.email) return;
    const err = await app.resetPassword(session.email);
    setNotice(err ?? 'Password reset email sent. Check your inbox.');
  };

  const onSignOut = async () => {
    await app.logOut();
    router.replace('/welcome');
  };

  return (
    <Aurora>
      <StepperHeader active="home" packedPercent={pct} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingHorizontal: r.pad }]}>
        <View style={[styles.inner, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}>
          <Entrance index={0}>
            <Text style={[type.display, styles.title]}>Settings.</Text>
          </Entrance>

          {notice ? (
            <View style={styles.noticeBox}>
              <Ionicons name="information-circle" size={17} color={palette.amberDeep} />
              <Text style={styles.noticeText}>{notice}</Text>
            </View>
          ) : null}

          <SectionTitle>Profile</SectionTitle>
          <Entrance index={1}>
            <View style={styles.profileCard}>
              <SpringPress onPress={() => void pickPhoto()} accessibilityLabel="Change profile picture">
                {session?.photo ? (
                  <Image source={{ uri: session.photo }} style={styles.avatar} />
                ) : (
                  <View style={styles.avatarFallback}>
                    <Text style={styles.avatarInitials}>{initials}</Text>
                  </View>
                )}
              </SpringPress>
              <View style={styles.flex}>
                <Text style={styles.profileName}>{session?.name ?? 'Guest'}</Text>
                <Text style={styles.profileMeta}>
                  {session?.mode === 'user' ? session.email : 'Guest — this visit only'}
                </Text>
                <Badge label={session?.mode === 'user' ? 'SIGNED IN' : 'GUEST'} tone={session?.mode === 'user' ? 'ok' : 'warn'} />
              </View>
            </View>
          </Entrance>

          {session?.mode === 'user' ? (
            <Entrance index={2}>
              <View>
                <Field label="DISPLAY NAME" value={name} onChangeText={setNameDraft} placeholder="Your name" />
                {nameDraft !== null && nameDraft.trim() && nameDraft !== session.name ? (
                  <PrimaryButton
                    label="Save name"
                    icon="save-outline"
                    onPress={() => {
                      void app.updateName(nameDraft);
                      setNameDraft(null);
                      setNotice('Display name updated.');
                    }}
                  />
                ) : null}
                <View style={styles.btnGap}>
                  <GhostButton label="Send password reset email" icon="mail-outline" onPress={() => void onResetPassword()} />
                </View>
              </View>
            </Entrance>
          ) : (
            <Entrance index={2}>
              <Text style={[type.body, styles.guestNote]}>
                You are moving as a guest for this visit. Your move, boxes and tasks are saved on this device; sign in
                from the Welcome gate on your next visit if you want a profile that stays.
              </Text>
            </Entrance>
          )}
          <View style={styles.btnGap}>
            <GhostButton label="Sign out" icon="log-out-outline" onPress={() => void onSignOut()} />
          </View>

          <SectionTitle>Demo data</SectionTitle>
          <Entrance index={3}>
            <View style={styles.card}>
              <Text style={[type.body, styles.cardBody]}>
                {demoActive
                  ? 'The seeded demo move is still on the board (2 bed, moving in 12 days, 18 boxes). Clearing it removes every DEMO box and task and the demo move itself.'
                  : 'Demo data is cleared. Everything on the board is yours.'}
              </Text>
              {demoActive ? (
                <View style={styles.btnGap}>
                  <GhostButton
                    label="Clear demo data"
                    icon="trash-outline"
                    onPress={() => {
                      app.clearDemo();
                      setNotice('Demo data cleared. The board is yours now.');
                    }}
                  />
                </View>
              ) : null}
            </View>
          </Entrance>

          <SectionTitle
            right={
              history.length > 0 ? <GhostButton label="Clear history" onPress={() => app.clearHistory()} /> : undefined
            }
          >
            History
          </SectionTitle>
          <Entrance index={4}>
            {history.length === 0 ? (
              <Text style={[type.body, styles.cardBody]}>Nothing saved yet. Built plans land here for one tap reuse.</Text>
            ) : (
              <View style={styles.card}>
                {history.map((h) => (
                  <SpringPress key={h.id} onPress={() => router.push('/plan')} accessibilityLabel={h.title}>
                    <View style={styles.historyRow}>
                      <Ionicons name="time-outline" size={17} color={palette.amberDeep} />
                      <View style={styles.flex}>
                        <Text style={type.bodyStrong}>{h.title}</Text>
                        <Text style={styles.historyDate}>{new Date(h.at).toLocaleDateString()} · tap to plan again</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={palette.inkLight} />
                    </View>
                  </SpringPress>
                ))}
              </View>
            )}
          </Entrance>

          <SectionTitle>Danger zone</SectionTitle>
          <Entrance index={5}>
            <View style={styles.card}>
              <Text style={[type.body, styles.cardBody]}>
                Reset removes your move, plan, boxes, tasks and history from this device. Your account stays as it is.
              </Text>
              <View style={styles.btnGap}>
                {confirmReset ? (
                  <PrimaryButton
                    label="Tap again to reset everything"
                    icon="trash"
                    onPress={() => {
                      void app.resetAll();
                      setConfirmReset(false);
                      setNotice('Everything was reset. The board is empty.');
                    }}
                  />
                ) : (
                  <GhostButton label="Reset all data" icon="refresh-outline" onPress={() => setConfirmReset(true)} />
                )}
              </View>
            </View>
          </Entrance>

          <SectionTitle>About</SectionTitle>
          <Entrance index={6}>
            <View style={styles.card}>
              <Text style={type.bodyStrong}>
                {appName} · version {appVersion}
              </Text>
              <Text style={[type.body, styles.cardBody]}>
                Plan mode: {aiMode === 'live' ? 'LIVE' : 'DEMO'} — plans come from the on-device demo generator unless
                the hosted service answers, and every result is labelled honestly.
              </Text>
              <Text style={[type.body, styles.cardBody]}>{firebaseStatusMessage()}</Text>
              <Text style={[type.body, styles.cardBody]}>{DISCLAIMER}</Text>
            </View>
          </Entrance>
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
  noticeBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    backgroundColor: palette.amberSoft,
    borderRadius: radii.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  noticeText: { flex: 1, fontSize: 14, color: palette.amberDeep, fontWeight: '600' },
  profileCard: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    backgroundColor: palette.sandCard,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: palette.line,
    padding: spacing.md,
  },
  avatar: { width: 64, height: 64, borderRadius: 32 },
  avatarFallback: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: palette.amber,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: { fontFamily: font.displayHeavy, fontSize: 22, color: '#FFFCF6' },
  profileName: { fontFamily: font.display, fontSize: 19, color: palette.espresso },
  profileMeta: { fontSize: 13, color: palette.inkSoft, marginVertical: 3 },
  guestNote: { color: palette.inkSoft },
  card: {
    backgroundColor: palette.sandCard,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: palette.line,
    padding: spacing.md,
  },
  cardBody: { color: palette.inkSoft, marginTop: spacing.xs },
  btnGap: { marginTop: spacing.md },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  historyDate: { fontSize: 12.5, color: palette.inkSoft, marginTop: 1 },
});
