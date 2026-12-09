import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { firebaseStatusMessage } from '../lib/firebase';
import { firebaseConfigured } from '../lib/config';
import { BoxMark } from '../lib/icons';
import { useApp } from '../lib/store';
import { DISCLAIMER } from '../lib/types';
import { font, palette, radii, spacing, type, useResponsive } from '../lib/theme';
import { Aurora, Entrance, Field, GhostButton, PrimaryButton, SpringPress } from '../components/ui';

type Mode = 'options' | 'signup' | 'login';

/**
 * The Welcome gate. Four standard options: Continue with Google,
 * Create account (name, email, password, confirm password), Log in
 * (with Forgot password), or Continue without an account — guest mode
 * is per visit only, so the gate returns on the next open.
 */
export default function Welcome() {
  const router = useRouter();
  const r = useResponsive();
  const { enterGuest, signUp, logIn, logInGoogle, resetPassword } = useApp();
  const [mode, setMode] = useState<Mode>('options');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const goHome = () => router.replace('/home');

  const run = async (fn: () => Promise<string | null>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    const err = await fn();
    setBusy(false);
    if (err) setError(err);
    else goHome();
  };

  const onGoogle = () => void run(logInGoogle);

  const onSignUp = () => {
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    void run(() => signUp(name, email, password));
  };

  const onLogIn = () => void run(() => logIn(email, password));

  const onForgot = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    const err = await resetPassword(email);
    setBusy(false);
    if (err) setError(err);
    else setNotice('Password reset email sent. Check your inbox.');
  };

  return (
    <Aurora>
      <SafeAreaView style={styles.flex}>
        <ScrollView contentContainerStyle={[styles.scroll, { paddingHorizontal: r.pad }]} keyboardShouldPersistTaps="handled">
          <View style={[styles.inner, { maxWidth: 520, alignSelf: 'center', width: '100%' }]}>
            <Entrance index={0}>
              <View style={styles.markWrap}>
                <BoxMark size={92} fill={0.7} />
              </View>
              <Text style={[r.display, styles.headline]}>Moving house,{'\n'}minus the chaos.</Text>
              <Text style={[type.body, styles.intro]}>
                MoveMate turns your move date, home size and distance into a week by week packing plan, a room by room
                box list with proper labels, and a task timeline that ends with everyone sleeping in the new home on
                night one.
              </Text>
            </Entrance>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={17} color={palette.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}
            {notice ? (
              <View style={styles.noticeBox}>
                <Ionicons name="checkmark-circle" size={17} color={palette.ok} />
                <Text style={styles.noticeText}>{notice}</Text>
              </View>
            ) : null}

            {mode === 'options' ? (
              <Entrance index={1}>
                <View style={styles.options}>
                  <PrimaryButton label="Continue with Google" icon="logo-google" busy={busy} onPress={onGoogle} />
                  <GhostButton
                    label="Create account"
                    icon="person-add-outline"
                    onPress={() => {
                      setError(null);
                      setMode('signup');
                    }}
                  />
                  <GhostButton
                    label="Log in"
                    icon="log-in-outline"
                    onPress={() => {
                      setError(null);
                      setMode('login');
                    }}
                  />
                  <SpringPress
                    onPress={() => {
                      enterGuest();
                      goHome();
                    }}
                    accessibilityLabel="Continue without an account"
                  >
                    <Text style={styles.guestText}>Continue without an account</Text>
                  </SpringPress>
                  {!firebaseConfigured ? <Text style={styles.statusNote}>{firebaseStatusMessage()}</Text> : null}
                </View>
              </Entrance>
            ) : null}

            {mode === 'signup' ? (
              <Entrance index={1}>
                <View>
                  <Field label="YOUR NAME" value={name} onChangeText={setName} placeholder="Full name" autoComplete="name" />
                  <Field
                    label="EMAIL"
                    value={email}
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoComplete="email"
                  />
                  <Field
                    label="PASSWORD"
                    value={password}
                    onChangeText={setPassword}
                    placeholder="At least 6 characters"
                    secureTextEntry
                    autoComplete="new-password"
                  />
                  <Field
                    label="CONFIRM PASSWORD"
                    value={confirm}
                    onChangeText={setConfirm}
                    placeholder="Same password again"
                    secureTextEntry
                    autoComplete="new-password"
                  />
                  <PrimaryButton label="Create account" busy={busy} onPress={onSignUp} />
                  <BackLink onPress={() => setMode('options')} />
                </View>
              </Entrance>
            ) : null}

            {mode === 'login' ? (
              <Entrance index={1}>
                <View>
                  <Field
                    label="EMAIL"
                    value={email}
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoComplete="email"
                  />
                  <Field
                    label="PASSWORD"
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Your password"
                    secureTextEntry
                    autoComplete="current-password"
                  />
                  <PrimaryButton label="Log in" busy={busy} onPress={onLogIn} />
                  <SpringPress onPress={() => void onForgot()} accessibilityLabel="Forgot password">
                    <Text style={styles.forgotText}>Forgot password</Text>
                  </SpringPress>
                  <BackLink onPress={() => setMode('options')} />
                </View>
              </Entrance>
            ) : null}

            <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Aurora>
  );
}

function BackLink({ onPress }: { onPress: () => void }) {
  return (
    <SpringPress onPress={onPress} accessibilityLabel="Back to all options">
      <Text style={styles.backText}>← All sign in options</Text>
    </SpringPress>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingVertical: spacing.xl },
  inner: { width: '100%' },
  markWrap: { alignItems: 'flex-start', marginBottom: spacing.md },
  headline: { color: palette.espresso, marginBottom: spacing.md },
  intro: { color: palette.inkSoft, marginBottom: spacing.lg },
  options: { gap: spacing.md },
  guestText: {
    textAlign: 'center',
    fontFamily: font.display,
    fontSize: 15,
    color: palette.espresso,
    textDecorationLine: 'underline',
    paddingVertical: spacing.sm,
  },
  statusNote: { fontSize: 13, lineHeight: 18, color: palette.inkSoft, textAlign: 'center' },
  errorBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    backgroundColor: palette.errorSoft,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorText: { flex: 1, fontSize: 14, color: palette.error, fontWeight: '600' },
  noticeBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    backgroundColor: palette.okSoft,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  noticeText: { flex: 1, fontSize: 14, color: palette.ok, fontWeight: '600' },
  forgotText: {
    textAlign: 'center',
    fontFamily: font.display,
    fontSize: 14,
    color: palette.amberDeep,
    paddingVertical: spacing.md,
  },
  backText: { textAlign: 'center', fontSize: 14, fontWeight: '700', color: palette.inkSoft, paddingVertical: spacing.sm },
  disclaimer: { fontSize: 12, lineHeight: 17, color: palette.inkLight, marginTop: spacing.lg, textAlign: 'center' },
});
